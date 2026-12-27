import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { OrderItemInput, OrderRequest } from '@xilvoraink/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { recheckSessionAfter } from '../account/session';
import { ApiError, apiSend, describeError, isOutcomeUnknown } from '../api/client';
import { useToast } from '../context/ToastContext';
import { usePublishingStore } from '../store/usePublishingStore';
import { findCheckoutOrder } from './orders';

const CHECK_AGAIN_MS = 4_000;

/** Refusals that mean the prices on screen are out of date. */
const QUOTE_CHANGED = new Set(['TOTAL_CHANGED', 'PROMO_NOT_VALID', 'ITEM_UNAVAILABLE']);

type Phase =
  | 'editing'
  | 'sending'
  /** An order may have been placed, and the server is being asked. */
  | 'checking';

export type CheckoutRequest = Omit<OrderRequest, 'idempotencyKey'>;

interface CheckoutOptions {
  /** The account checkout was opened with. The server refuses the order for any other. */
  accountId: string;
  /** `changesIgnored`: an earlier attempt was saved, so what was changed since is not in the order. */
  onPlaced: (orderNumber: string, changesIgnored: boolean) => void;
}

/**
 * Places an order exactly once. When the answer is lost, it looks the order up instead of guessing,
 * and the cart is kept until the server confirms.
 */
export function useCheckout({ accountId, onPlaced }: CheckoutOptions) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  // Kept here too: another page may get the answer first and clear the one in the store.
  const [checkedKey, setCheckedKey] = useState(() => usePublishingStore.getState().checkoutKey);
  const [phase, setPhase] = useState<Phase>(checkedKey ? 'checking' : 'editing');
  const [problem, setProblem] = useState<string>();
  // Whether something was sent from this page, or is only left over from an earlier visit.
  const [sentHere, setSentHere] = useState(false);
  const [changesIgnored, setChangesIgnored] = useState(false);
  const isOpen = useRef(false);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  const finish = useCallback(
    (key: string, orderNumber: string, ordered: readonly OrderItemInput[]) => {
      const isMine = usePublishingStore.getState().completeCheckout(key, ordered);
      void queryClient.invalidateQueries({ queryKey: ['me', accountId, 'orders'] });
      if (isOpen.current) {
        onPlaced(orderNumber, changesIgnored);
      } else if (isMine) {
        // Someone who has left checkout stays where they are, but should know why the cart is empty.
        showToast({
          title: 'Your order was saved',
          message: `${orderNumber} is in your account.`,
          variant: 'success',
        });
      }
    },
    [accountId, changesIgnored, onPlaced, queryClient, showToast],
  );

  const check = useQuery({
    queryKey: ['me', accountId, 'checkout', checkedKey] as const,
    queryFn: ({ signal }) => findCheckoutOrder(checkedKey ?? '', signal),
    enabled: phase === 'checking' && checkedKey !== null,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchInterval: ({ state }) => (state.data === undefined ? CHECK_AGAIN_MS : false),
  });

  useEffect(() => {
    if (phase !== 'checking' || check.isFetching || checkedKey === null) return;
    if (check.data) {
      finish(checkedKey, check.data.number, check.data.lines);
    } else if (check.data === null) {
      // The key stays the same, so sending again is safe even if the first request still arrives.
      setPhase('editing');
      if (sentHere) {
        setProblem(
          'We could not find your order. Your cart is unchanged. Please try again: it will not be ordered twice.',
        );
      }
    } else if (check.error) {
      recheckSessionAfter(queryClient, check.error);
    }
  }, [phase, checkedKey, check.isFetching, check.data, check.error, finish, queryClient, sentHere]);

  const place = async (request: CheckoutRequest): Promise<void> => {
    if (phase !== 'editing') return;
    const isFirstAttempt = usePublishingStore.getState().checkoutKey === null;
    const idempotencyKey = usePublishingStore.getState().beginCheckout();
    // An earlier "no such order" must not be taken for the answer about this attempt.
    queryClient.removeQueries({ queryKey: ['me', accountId, 'checkout'] });
    setProblem(undefined);
    setSentHere(true);
    setPhase('sending');
    try {
      const body: OrderRequest = { ...request, idempotencyKey };
      const { number } = await apiSend<{ number: string }>('POST', '/orders', body, { accountId });
      finish(idempotencyKey, number, request.items);
    } catch (error: unknown) {
      const alreadyPlaced = error instanceof ApiError && error.code === 'IDEMPOTENCY_KEY_REUSED';
      if (alreadyPlaced || isOutcomeUnknown(error)) {
        setChangesIgnored(alreadyPlaced);
        setCheckedKey(idempotencyKey);
        setPhase('checking');
        return;
      }
      // Nothing can have been saved under this key, unless an earlier attempt had no answer.
      if (isFirstAttempt) usePublishingStore.getState().abandonCheckout(idempotencyKey);
      setPhase('editing');
      setProblem(describeError(error));
      recheckSessionAfter(queryClient, error);
      if (error instanceof ApiError && QUOTE_CHANGED.has(error.code)) {
        void queryClient.invalidateQueries({ queryKey: ['cart-quote'] });
      }
    }
  };

  return { phase, problem, place };
}
