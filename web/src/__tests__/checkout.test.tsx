import type { Account, Order, OrderRequest } from '@xilvoraink/contracts';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cartItemFor } from '../shop/cart';
import { usePublishingStore } from '../store/usePublishingStore';
import { DEMO_CATALOGUE } from '../test/catalogueFixtures';
import { json, mockAccount, mockReply, refusal } from '../test/mockCatalogueApi';
import { renderRoute } from '../test/renderRoute';

const LOAD = { timeout: 15_000 };
const NUMBER = 'XLV-ORD-2026-000042';
const ACCOUNT: Account = {
  id: 'user-a',
  email: 'a@example.com',
  name: 'Person A',
  institution: '',
  orcid: '',
  occupation: 'Researcher',
  roles: [],
  twoFactorEnabled: false,
  staffAccess: false,
};
const book = DEMO_CATALOGUE.books[0]!;
const format = book.formats[0]!;
const cents = Math.round(format.samplePriceUsd * 100);

const ORDER: Order = {
  number: NUMBER,
  status: 'awaiting_payment',
  placedAt: '2026-12-27T18:45:00.000Z',
  currency: 'USD',
  itemCount: 1,
  subtotalCents: cents,
  discountCents: 0,
  totalCents: cents,
  promoCode: null,
  paymentPreference: 'purchase_order',
  address: { name: 'Person A', email: 'a@example.com', institution: '', street: '1 Road', city: 'Pune', country: 'India', postalCode: '' },
  lines: [{ bookSlug: book.slug, format: format.format, title: book.title, isbn: 'x', quantity: 1, unitPriceCents: cents, lineTotalCents: cents }],
};

const sent: OrderRequest[] = [];
const headers = () =>
  vi.mocked(fetch).mock.calls
    .filter(([url, init]) => String(url).endsWith('/orders') && init?.method === 'POST')
    .map(([, init]) => new Headers(init?.headers).get('X-Account-Id'));
const cart = () => usePublishingStore.getState().cart;

/** The server's answers to placing an order, in turn. */
function answerOrders(...answers: (() => Response | Promise<Response>)[]): void {
  mockReply('POST /orders', (body) => {
    sent.push(JSON.parse(body) as OrderRequest);
    return (answers[sent.length - 1] ?? answers.at(-1)!)();
  });
}
const placed = () => json({ success: true, data: { number: NUMBER } }, 201);
const lost = () => Promise.reject(new TypeError('Failed to fetch'));
const lookup = (answer: () => Response | Promise<Response>) => {
  const calls = { count: 0 };
  mockReply(`GET /orders/attempts/${usePublishingStore.getState().checkoutKey ?? 'none'}`, () => {
    calls.count += 1;
    return answer();
  });
  return calls;
};
/** The key exists only once checkout has started, so the look-up is answered for any key. */
function answerLookups(answer: () => Response | Promise<Response>) {
  const original = usePublishingStore.getState().beginCheckout;
  const calls = { count: 0 };
  usePublishingStore.setState({
    beginCheckout: () => {
      const key = original();
      mockReply(`GET /orders/attempts/${key}`, () => {
        calls.count += 1;
        return answer();
      });
      return key;
    },
  });
  return calls;
}

async function fillIn(): Promise<void> {
  await userEvent.type(await screen.findByLabelText('Billing Address *', undefined, LOAD), '1 Library Road');
  await userEvent.type(screen.getByLabelText('City *'), 'Pune');
  await userEvent.type(screen.getByLabelText('Country *'), 'India');
  await userEvent.click(screen.getByRole('checkbox', { name: /I want to place this order/ }));
}
const placeOrder = async () => {
  const button = screen.getByRole('button', { name: 'Place Order' });
  await waitFor(() => expect(button).toBeEnabled(), LOAD);
  await userEvent.click(button);
};

const realBeginCheckout = usePublishingStore.getState().beginCheckout;
beforeEach(() => {
  sent.length = 0;
  usePublishingStore.setState({ beginCheckout: realBeginCheckout });
  usePublishingStore.getState().clearPersonalData();
  usePublishingStore.getState().setOwner(ACCOUNT.id);
  usePublishingStore.getState().addToCart(cartItemFor(book, format));
  mockAccount({ account: ACCOUNT });
  mockReply(`GET /orders/${NUMBER}`, () => json({ success: true, data: ORDER }));
});

describe('placing an order', () => {
  it('sends no prices of its own, then shows the saved order and empties the cart', async () => {
    answerOrders(placed);
    renderRoute('/checkout');
    await fillIn();
    await placeOrder();
    expect(await screen.findByRole('heading', { name: 'We Received Your Order' }, LOAD)).toBeInTheDocument();
    expect(screen.getByText('Awaiting payment')).toBeInTheDocument();
    expect(screen.getByText(/Nothing has been charged/)).toBeInTheDocument();
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      items: [{ bookSlug: book.slug, format: format.format, quantity: 1 }],
      expectedTotalCents: cents,
      address: { city: 'Pune', email: 'a@example.com' },
    });
    expect(Object.keys(sent[0]!.items[0]!)).toEqual(['bookSlug', 'format', 'quantity']);
    expect(headers()).toEqual([ACCOUNT.id]);
    expect(cart()).toEqual([]);
    expect(usePublishingStore.getState().checkoutKey).toBeNull();
  });

  it('checks the form before sending anything', async () => {
    answerOrders(placed);
    renderRoute('/checkout');
    await screen.findByLabelText('Billing Address *', undefined, LOAD);
    await placeOrder();
    expect(await screen.findByText('Enter the street address.')).toBeInTheDocument();
    expect(screen.getByText('Please accept the terms to place your order.')).toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  it('asks again when the total changed, and keeps the cart', async () => {
    answerOrders(() => refusal(409, 'TOTAL_CHANGED', 'The total has changed.'), placed);
    renderRoute('/checkout');
    await fillIn();
    const quotes = () => vi.mocked(fetch).mock.calls.filter(([url]) => String(url).endsWith('/cart/quote')).length;
    const before = quotes();
    await placeOrder();
    expect(await screen.findByText('The total has changed.')).toBeInTheDocument();
    expect(cart()).toHaveLength(1);
    await waitFor(() => expect(quotes()).toBe(before + 1));
    await placeOrder();
    await screen.findByRole('heading', { name: 'We Received Your Order' }, LOAD);
  });
});

describe('when the answer is lost', () => {
  it('says it is checking, keeps the cart, and finds the order', async () => {
    answerOrders(lost);
    let release: (response: Response) => void = () => undefined;
    answerLookups(() => new Promise((resolve) => (release = resolve)));
    renderRoute('/checkout');
    await fillIn();
    await placeOrder();
    expect(await screen.findByText('We are checking your order.')).toBeInTheDocument();
    expect(cart()).toHaveLength(1);
    expect(screen.getByLabelText('City *')).toBeDisabled();
    release(json({ success: true, data: { number: NUMBER } }));
    expect(await screen.findByRole('heading', { name: 'We Received Your Order' }, LOAD)).toBeInTheDocument();
    expect(sent).toHaveLength(1);
    expect(cart()).toEqual([]);
  });

  it('also treats a gateway error page as a lost answer', async () => {
    answerOrders(() => new Response('<html>502</html>', { status: 502, headers: { 'Content-Type': 'text/html' } }));
    answerLookups(() => json({ success: true, data: { number: NUMBER } }));
    renderRoute('/checkout');
    await fillIn();
    await placeOrder();
    expect(await screen.findByRole('heading', { name: 'We Received Your Order' }, LOAD)).toBeInTheDocument();
  });

  it('uses the same key again when nothing was saved, every time', async () => {
    answerOrders(lost, lost, placed);
    const lookups = answerLookups(() => refusal(404, 'ORDER_NOT_FOUND', 'No.'));
    renderRoute('/checkout');
    await fillIn();
    for (const attempt of [1, 2]) {
      await placeOrder();
      expect(await screen.findByText(/We could not find your order/)).toBeInTheDocument();
      await waitFor(() => expect(lookups.count).toBe(attempt));
      expect(cart()).toHaveLength(1);
    }
    expect(screen.getByLabelText('City *')).toHaveValue('Pune');
    await placeOrder();
    await screen.findByRole('heading', { name: 'We Received Your Order' }, LOAD);
    expect(sent).toHaveLength(3);
    expect(new Set(sent.map((order) => order.idempotencyKey)).size).toBe(1);
  });

  it('shows the first order when a changed one reuses its key', async () => {
    answerOrders(() => refusal(409, 'IDEMPOTENCY_KEY_REUSED', 'Already sent.'));
    answerLookups(() => json({ success: true, data: { number: NUMBER } }));
    renderRoute('/checkout');
    await fillIn();
    await placeOrder();
    expect(await screen.findByRole('heading', { name: 'We Received Your Order' }, LOAD)).toBeInTheDocument();
  });

  it('says so when the saved order does not have the later changes', async () => {
    answerOrders(() => refusal(409, 'IDEMPOTENCY_KEY_REUSED', 'Already sent.'));
    answerLookups(() => json({ success: true, data: { number: NUMBER } }));
    renderRoute('/checkout');
    await fillIn();
    await placeOrder();
    expect(await screen.findByText(/your later changes are not in it/, undefined, LOAD)).toBeInTheDocument();
  });

  it('forgets a refused order, so coming back does not claim that an answer is missing', async () => {
    answerOrders(() => refusal(409, 'ITEM_UNAVAILABLE', 'No longer available.'));
    const view = renderRoute('/checkout');
    await fillIn();
    await placeOrder();
    expect(await screen.findByText('No longer available.')).toBeInTheDocument();
    expect(usePublishingStore.getState().checkoutKey).toBeNull();
    view.unmount();
    renderRoute('/checkout');
    await waitFor(() => expect(screen.getByLabelText('City *')).toBeEnabled(), LOAD);
    expect(screen.queryByText('We are checking your order.')).not.toBeInTheDocument();
  });

  it('keeps the key of a lost answer when a later attempt is refused', async () => {
    answerOrders(lost, () => refusal(409, 'TOTAL_CHANGED', 'The total has changed.'));
    answerLookups(() => refusal(404, 'ORDER_NOT_FOUND', 'No.'));
    renderRoute('/checkout');
    await fillIn();
    await placeOrder();
    await screen.findByText(/We could not find your order/);
    await placeOrder();
    await screen.findByText('The total has changed.');
    expect(usePublishingStore.getState().checkoutKey).toBe(sent[0]!.idempotencyKey);
  });

  it('still confirms when the customer left and came back before the answer', async () => {
    let answer: (response: Response) => void = () => undefined;
    answerOrders(() => new Promise((resolve) => (answer = resolve)));
    let found: (response: Response) => void = () => undefined;
    answerLookups(() => new Promise((resolve) => (found = resolve)));
    const view = renderRoute('/checkout');
    await fillIn();
    await placeOrder();
    await waitFor(() => expect(sent).toHaveLength(1));
    view.unmount();
    renderRoute('/checkout');
    expect(await screen.findByText('We are checking your order.', undefined, LOAD)).toBeInTheDocument();
    answer(placed());
    await waitFor(() => expect(cart()).toEqual([]));
    found(json({ success: true, data: { number: NUMBER } }));
    expect(await screen.findByRole('heading', { name: 'We Received Your Order' }, LOAD)).toBeInTheDocument();
  });

  it('tells someone who went elsewhere that the order was saved', async () => {
    let answer: (response: Response) => void = () => undefined;
    answerOrders(() => new Promise((resolve) => (answer = resolve)));
    renderRoute('/checkout');
    await fillIn();
    await placeOrder();
    await waitFor(() => expect(sent).toHaveLength(1));
    await userEvent.click(screen.getByRole('link', { name: /^Shopping cart/ }));
    await screen.findByRole('heading', { name: 'Your Cart' }, LOAD);
    answer(placed());
    expect(await screen.findByText('Your order was saved')).toBeInTheDocument();
    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
  });

  it('leaves the next cart alone when the answer arrives late', async () => {
    let answer: (response: Response) => void = () => undefined;
    answerOrders(() => new Promise((resolve) => (answer = resolve)));
    const view = renderRoute('/checkout');
    await fillIn();
    await placeOrder();
    await waitFor(() => expect(sent).toHaveLength(1));
    view.unmount();
    usePublishingStore.getState().clearPersonalData();
    usePublishingStore.getState().addToCart(cartItemFor(book, format));
    const key = usePublishingStore.getState().beginCheckout();
    answer(placed());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(cart()).toHaveLength(1);
    expect(usePublishingStore.getState().checkoutKey).toBe(key);
  });

  it('finds the order after the page was closed and opened again', async () => {
    usePublishingStore.getState().beginCheckout();
    lookup(() => json({ success: true, data: { number: NUMBER } }));
    renderRoute('/checkout');
    expect(await screen.findByRole('heading', { name: 'We Received Your Order' }, LOAD)).toBeInTheDocument();
    expect(cart()).toEqual([]);
    expect(sent).toHaveLength(0);
  });

  it('opens a normal checkout when an earlier attempt saved nothing', async () => {
    usePublishingStore.getState().beginCheckout();
    lookup(() => refusal(404, 'ORDER_NOT_FOUND', 'No.'));
    renderRoute('/checkout');
    await waitFor(() => expect(screen.getByLabelText('City *')).toBeEnabled(), LOAD);
    expect(screen.queryByText(/could not find your order/)).not.toBeInTheDocument();
  });
});

describe('cart', () => {
  it('shows totals from the server and keeps the old code when a new one is wrong', async () => {
    renderRoute('/cart');
    const input = await screen.findByLabelText('Promo or institutional code', undefined, LOAD);
    await userEvent.type(input, 'scholar15');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText(/SCHOLAR15 applied/)).toBeInTheDocument();
    expect(await screen.findByText('Discount (SCHOLAR15)')).toBeInTheDocument();
    await userEvent.clear(input);
    await userEvent.type(input, 'BOGUS');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText(/do not know this code/)).toBeInTheDocument();
    expect(usePublishingStore.getState().promoCode).toBe('SCHOLAR15');
    await userEvent.clear(input);
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(usePublishingStore.getState().promoCode).toBe('');
  });

  it('says when a book did not fit, instead of claiming it was added', async () => {
    usePublishingStore.getState().updateCartQty(book.slug, format.format, 99);
    renderRoute(`/books/${book.slug}`);
    await userEvent.click((await screen.findAllByRole('button', { name: /^Add to Cart/ }, LOAD))[0]!);
    expect(await screen.findByText('Your cart is full')).toBeInTheDocument();
    expect(screen.queryByText('Added to your cart')).not.toBeInTheDocument();
  });

  it('marks books that can no longer be ordered, and stops checkout', async () => {
    usePublishingStore.getState().addToCart({ ...cartItemFor(book, format), bookSlug: 'gone', title: 'Gone Book' });
    const view = renderRoute('/cart');
    expect(await screen.findByText(/can no longer be ordered/, undefined, LOAD)).toBeInTheDocument();
    view.unmount();
    renderRoute('/checkout');
    expect(await screen.findByRole('link', { name: 'Change your cart' }, LOAD)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Place Order' })).toBeDisabled();
  });
});

describe('orders in the account', () => {
  it('are listed, and an unknown number says so', async () => {
    mockReply('GET /orders', () =>
      json({ success: true, data: [ORDER], meta: { page: 1, limit: 20, total: 1 } }));
    const view = renderRoute('/account');
    expect(await screen.findByText(NUMBER, undefined, LOAD)).toBeInTheDocument();
    view.unmount();
    mockReply('GET /orders/XLV-ORD-2026-000001', () => refusal(404, 'ORDER_NOT_FOUND', 'No.'));
    renderRoute('/order-confirmation/XLV-ORD-2026-000001');
    expect(await screen.findByText('Order Not Found', undefined, LOAD)).toBeInTheDocument();
  });

  it('say when confirmation emails are delayed, instead of promising one', async () => {
    mockAccount({ emailDelayed: true });
    renderRoute(`/order-confirmation/${NUMBER}`);
    expect(await screen.findByText(/confirmation emails are delayed/, undefined, LOAD)).toBeInTheDocument();
    expect(screen.queryByText(/A confirmation email goes to/)).not.toBeInTheDocument();
  });
});
