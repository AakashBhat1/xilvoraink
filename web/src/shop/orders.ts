import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Order, OrderStatus, OrderSummary, PaymentPreference } from '@xilvoraink/contracts';
import { useAccount } from '../account/session';
import { ApiError, apiGet } from '../api/client';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  awaiting_payment: 'Awaiting payment',
  no_payment_due: 'Nothing to pay',
  cancelled: 'Cancelled',
};

export const PAYMENT_PREFERENCE_LABELS: Record<PaymentPreference, string> = {
  purchase_order: 'Institutional purchase order',
  grant: 'Academic grant or voucher',
  card: 'Card',
};

const myOrders = (accountId: string | undefined) => ['me', accountId, 'orders'] as const;

export function useMyOrders(page: number) {
  const { account } = useAccount();
  return useQuery({
    queryKey: [...myOrders(account?.id), 'list', page] as const,
    queryFn: ({ signal }) =>
      apiGet<OrderSummary[]>('/orders', new URLSearchParams({ page: String(page) }), signal),
    enabled: account !== null,
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
}

/** One of the signed-in person's orders, or null when they have no such order. */
export function useMyOrder(number: string) {
  const { account } = useAccount();
  return useQuery({
    queryKey: [...myOrders(account?.id), 'one', number] as const,
    queryFn: ({ signal }) =>
      orNull(async () => (await apiGet<Order>(`/orders/${encodeURIComponent(number)}`, undefined, signal)).data),
    enabled: account !== null,
    refetchOnMount: 'always',
  });
}

/** The order that a checkout produced, or null when the server has none. */
export function findCheckoutOrder(checkoutKey: string, signal?: AbortSignal): Promise<Order | null> {
  return orNull(async () => {
    const { data } = await apiGet<{ number: string }>(`/orders/attempts/${checkoutKey}`, undefined, signal);
    return (await apiGet<Order>(`/orders/${data.number}`, undefined, signal)).data;
  });
}

async function orNull<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error: unknown) {
    if (error instanceof ApiError && error.code === 'ORDER_NOT_FOUND') return null;
    throw error;
  }
}
