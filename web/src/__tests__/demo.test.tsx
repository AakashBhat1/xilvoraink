import type { Account, DemoRole } from '@xilvoraink/contracts';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';
import { usePublishingStore } from '../store/usePublishingStore';
import { json, mockAccount, mockReply } from '../test/mockCatalogueApi';
import { renderRoute } from '../test/renderRoute';

const LOAD = { timeout: 15_000 };
const visitor = (role: DemoRole): Account => ({
  id: 'visitor',
  email: 'visitor-1@example.com',
  name: 'Demo Visitor 1',
  institution: '',
  orcid: '',
  occupation: 'Researcher',
  roles: role === 'staff' ? ['editor'] : [],
  twoFactorEnabled: role === 'staff',
  staffAccess: role === 'staff',
});
const asked: DemoRole[] = [];

beforeEach(() => {
  asked.length = 0;
  usePublishingStore.getState().clearPersonalData();
  usePublishingStore.setState({ fromDemo: false });
  mockReply('POST /auth/demo', (body) => {
    const { role } = JSON.parse(body) as { role: DemoRole };
    asked.push(role);
    mockAccount({ account: visitor(role) });
    return json({ success: true, data: { status: 'signed_in', account: visitor(role) } });
  });
  mockReply('GET /staff/inbox', () => json({ success: true, data: { orders: 0, contact: 0, library: 0, subscribers: 0 } }));
  mockReply('GET /staff/orders', () => json({ success: true, data: [], meta: { page: 1, limit: 20, total: 0 } }));
});

it('shows nothing of the demo on the real site', async () => {
  renderRoute('/login');
  expect(await screen.findByRole('button', { name: 'Sign in' }, LOAD)).toBeInTheDocument();
  expect(screen.queryByText('This is a demo.')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^Try as/ })).not.toBeInTheDocument();
});

it('replaces the sign-in form with two buttons, and staff land in the inbox', async () => {
  mockAccount({ demo: true, emailDelayed: true });
  const { mainScope } = renderRoute('/login');
  await userEvent.click(await mainScope.findByRole('button', { name: 'Try as staff' }, LOAD));
  expect(await screen.findByRole('heading', { name: 'Staff Inbox', level: 1 }, LOAD)).toBeInTheDocument();
  expect(asked).toEqual(['staff']);
  // Only the other side is offered now.
  const bar = within(screen.getByRole('complementary', { name: 'Demo website' }));
  expect(bar.queryByRole('button', { name: 'Try as staff' })).not.toBeInTheDocument();
  await userEvent.click(bar.getByRole('button', { name: 'Try as customer' }));
  expect(await screen.findByRole('heading', { name: /My Account/ }, LOAD)).toBeInTheDocument();
});

it('removes demo items from the browser once the site is live again', async () => {
  mockAccount({ demo: true });
  const visit = renderRoute('/faq');
  expect(await screen.findByText('This is a demo.', undefined, LOAD)).toBeInTheDocument();
  usePublishingStore.setState({ searchHistory: ['typed in the demo'] });
  visit.unmount();

  mockAccount({ demo: false });
  renderRoute('/faq');
  await waitFor(() => expect(usePublishingStore.getState().searchHistory).toEqual([]));
  expect(usePublishingStore.getState().fromDemo).toBe(false);
});

it('brings a customer back to checkout with the cart', async () => {
  mockAccount({ demo: true });
  usePublishingStore.getState().addToCart({
    bookSlug: 'a-book',
    title: 'A Book',
    authorsLabel: 'A',
    sampleIsbn: '1',
    format: 'Hardcover',
    samplePriceUsd: 10,
    quantity: 1,
  });
  const { mainScope } = renderRoute('/checkout');
  expect(await mainScope.findByText(/Your cart is kept/, undefined, LOAD)).toBeInTheDocument();
  await userEvent.click(mainScope.getByRole('button', { name: 'Try as customer' }));
  expect(await screen.findByRole('heading', { name: 'Checkout' }, LOAD)).toBeInTheDocument();
  expect(usePublishingStore.getState().cart).toHaveLength(1);
});

it('does not promise emails or answers', async () => {
  mockAccount({ demo: true, emailDelayed: true });
  mockReply('POST /newsletter', () => json({ success: true, data: {} }, 202));
  renderRoute('/faq');
  const footer = within(await screen.findByRole('contentinfo'));
  await userEvent.type(footer.getByLabelText(/newsletter by email/), 'a@example.com');
  await userEvent.click(footer.getByRole('button', { name: 'Subscribe' }));
  expect(await footer.findByText(/This is a demo, so no email is sent/)).toBeInTheDocument();
});
