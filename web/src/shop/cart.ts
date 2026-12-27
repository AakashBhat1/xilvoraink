import {
  MAX_ORDER_LINES,
  MAX_ORDER_QUANTITY,
  type Book,
  type BookFormatOption,
  type OrderItemInput,
  type Quote,
} from '@xilvoraink/contracts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiSend } from '../api/client';
import { useToast } from '../context/ToastContext';
import { usePublishingStore } from '../store/usePublishingStore';
import type { CartItem } from '../types/search';

const QUOTE_STALE_MS = 30_000;

export function cartItemFor(book: Book, format: BookFormatOption): CartItem {
  return {
    bookSlug: book.slug,
    title: book.title,
    authorsLabel: book.authors.map((author) => author.name).join(', '),
    sampleIsbn: format.sampleIsbn,
    format: format.format,
    samplePriceUsd: format.samplePriceUsd,
    quantity: 1,
  };
}

interface CartChoice {
  book: Book;
  format: BookFormatOption;
}

/** Adds books to the cart and says whether that worked. */
export function useAddToCart(): (...choices: CartChoice[]) => void {
  const addToCart = usePublishingStore((s) => s.addToCart);
  const { showToast } = useToast();
  return (...choices) => {
    const refused = choices.filter(({ book, format }) => !addToCart(cartItemFor(book, format)));
    const describe = (list: readonly CartChoice[]) =>
      list.map(({ book, format }) => `${book.title} (${format.format})`).join(', ');
    if (refused.length > 0) {
      showToast({
        title: 'Your cart is full',
        message: `Not added: ${describe(refused)}. One order holds up to ${String(MAX_ORDER_QUANTITY)} copies of a book and ${String(MAX_ORDER_LINES)} different editions.`,
        variant: 'error',
      });
    } else {
      showToast({ title: 'Added to your cart', message: describe(choices), variant: 'success' });
    }
  };
}

const toOrderItems = (cart: readonly CartItem[]): OrderItemInput[] =>
  cart.map(({ bookSlug, format, quantity }) => ({ bookSlug, format, quantity }));

export const fetchQuote = (
  items: readonly OrderItemInput[],
  promoCode: string,
  signal?: AbortSignal,
): Promise<Quote> => apiSend<Quote>('POST', '/cart/quote', { items, promoCode }, { signal });

/** The cart with current prices and totals from the server. */
export function useCartQuote() {
  const cart = usePublishingStore((s) => s.cart);
  const promoCode = usePublishingStore((s) => s.promoCode);
  const items = toOrderItems(cart);
  const { data, error, isPlaceholderData, isFetching, refetch } = useQuery({
    queryKey: ['cart-quote', items, promoCode] as const,
    queryFn: ({ signal }) => fetchQuote(items, promoCode, signal),
    enabled: items.length > 0,
    staleTime: QUOTE_STALE_MS,
    refetchOnMount: 'always',
    // Totals stay on screen while a changed quantity is priced.
    placeholderData: keepPreviousData,
  });
  return {
    items,
    promoCode,
    quote: data,
    error,
    /** False while the totals on screen belong to an earlier cart. */
    isCurrent: data !== undefined && !isPlaceholderData,
    isFetching,
    refetch,
  };
}
