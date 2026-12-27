import type { Account } from '@xilvoraink/contracts';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readReturnPath } from '../account/returnPath';
import { useProposalStore } from '../store/useProposalStore';
import { usePublishingStore } from '../store/usePublishingStore';
import { mockAccount } from '../test/mockCatalogueApi';
import { renderRoute } from '../test/renderRoute';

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
const SAVED = {
  entityType: 'article' as const,
  slug: 'guest-article',
  title: 'Saved as a guest',
  url: '/articles/guest-article',
  authorsLabel: 'A. Author',
  year: 2026,
  sampleDoi: '10.0000/x',
};
const CART_ITEM = {
  bookSlug: 'a-book',
  title: 'A Book',
  authorsLabel: 'A. Author',
  sampleIsbn: '1',
  format: 'Hardcover' as const,
  samplePriceUsd: 10,
  quantity: 1,
};
// The first test in a file also waits for the page code to be compiled.
const LOAD = { timeout: 15_000 };

const sentTo = (path: string) =>
  vi.mocked(fetch).mock.calls.filter(([url]) => String(url).endsWith(path));

beforeEach(() => {
  usePublishingStore.getState().clearPersonalData();
  useProposalStore.getState().clearPersonalData();
});

describe('pages that need an account', () => {
  it.each(['/checkout', '/order-confirmation/XLV-ORD-1', '/admin/proposals'])(
    'sends a visitor from %s to sign in',
    async (route) => {
      renderRoute(route);
      expect(await screen.findByRole('button', { name: 'Sign in' }, LOAD)).toBeInTheDocument();
      expect(screen.queryByText(/Purchased Items|Billing/i)).not.toBeInTheDocument();
    },
  );

  it('keeps an ordinary account out of the staff area, and tells staff to add two-factor', async () => {
    mockAccount({ account: ACCOUNT });
    const first = renderRoute('/admin/proposals');
    expect(await screen.findByText('This page is for staff', undefined, LOAD)).toBeInTheDocument();
    first.unmount();
    mockAccount({ account: { ...ACCOUNT, roles: ['editor'] } });
    renderRoute('/admin/proposals');
    expect(await screen.findByText('Two-factor sign-in is needed', undefined, LOAD)).toBeInTheDocument();
  });

  it('returns only to pages of this site', () => {
    expect(readReturnPath('?next=%2Fcheckout')).toBe('/checkout');
    for (const next of ['//evil.example', 'https://evil.example', '/\\evil.example', 'javascript:alert(1)', '']) {
      expect(readReturnPath(`?next=${encodeURIComponent(next)}`), next).toBe('/account');
    }
  });

  it('says so when new accounts are closed', async () => {
    mockAccount({ registrationOpen: false });
    renderRoute('/register');
    expect(await screen.findByText(/New accounts are not open yet/, undefined, LOAD)).toBeInTheDocument();
  });
});

describe('personal data in the browser', () => {
  it('is removed on sign-out, except reading settings', async () => {
    mockAccount({ account: ACCOUNT });
    renderRoute('/account');
    await screen.findByRole('heading', { name: 'Sign-in & Security' }, LOAD);
    const store = usePublishingStore.getState();
    store.addToCart(CART_ITEM);
    store.addSearchQuery('private words');
    store.setTextSize('large');
    useProposalStore.getState().saveBookDraft(1, { bookTitle: 'Secret title' } as never);

    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await screen.findByRole('button', { name: 'Sign in' }, LOAD);
    const stored = JSON.stringify(window.localStorage);
    for (const text of ['A Book', 'private words', 'Secret title', 'user-a']) expect(stored).not.toContain(text);
    expect(usePublishingStore.getState().readingPrefs.textSize).toBe('large');
  });

  it('of one person is gone when another signs in, but a guest cart is kept', async () => {
    usePublishingStore.getState().addToCart(CART_ITEM);
    mockAccount({ account: ACCOUNT });
    const first = renderRoute('/account');
    await waitFor(() => expect(usePublishingStore.getState().ownerId).toBe('user-a'), LOAD);
    expect(usePublishingStore.getState().demoCart).toHaveLength(1);
    first.unmount();

    mockAccount({ account: { ...ACCOUNT, id: 'user-b' } });
    renderRoute('/account');
    await waitFor(() => expect(usePublishingStore.getState().ownerId).toBe('user-b'), LOAD);
    expect(usePublishingStore.getState().demoCart).toEqual([]);
  });

  it('stays when the server cannot say who is signed in', async () => {
    usePublishingStore.getState().setOwner('user-a');
    usePublishingStore.getState().addToCart(CART_ITEM);
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))));
    renderRoute('/checkout');
    expect(await screen.findByText('We could not check your sign-in', undefined, LOAD)).toBeInTheDocument();
    expect(usePublishingStore.getState().demoCart).toHaveLength(1);
  });

  it('follows changes made in another tab', async () => {
    usePublishingStore.getState().addToCart(CART_ITEM);
    const name = 'xilvora_publishing_store_v2';
    const other = JSON.parse(window.localStorage.getItem(name) ?? '{}') as { state: { demoCart: unknown[] } };
    other.state.demoCart = [];
    window.localStorage.setItem(name, JSON.stringify(other));
    window.dispatchEvent(new StorageEvent('storage', { key: name, newValue: 'changed' }));
    await waitFor(() => expect(usePublishingStore.getState().demoCart).toEqual([]));
  });
});

describe('another open tab', () => {
  const otherTabStores = (name: string, change: (state: Record<string, unknown>) => void) => {
    const stored = JSON.parse(window.localStorage.getItem(name) ?? '{}') as { state: Record<string, unknown> };
    change(stored.state);
    const value = JSON.stringify(stored);
    window.localStorage.setItem(name, value);
    window.dispatchEvent(new StorageEvent('storage', { key: name, newValue: value }));
  };

  it('drops proposal drafts that were cleared by signing out elsewhere', async () => {
    useProposalStore.getState().saveBookDraft(1, { bookTitle: 'Secret title' } as never);
    otherTabStores('xilvora_proposals_store_v1', (state) => {
      state.bookDraft = null;
    });
    await waitFor(() => expect(useProposalStore.getState().bookDraft).toBeNull());
    useProposalStore.getState().markProposalNotificationRead('p-notif-1');
    expect(JSON.stringify(window.localStorage)).not.toContain('Secret title');
  });

  it('empties a form that is still open when personal data is cleared', async () => {
    mockAccount({ account: ACCOUNT });
    usePublishingStore.getState().addToCart(CART_ITEM);
    renderRoute('/checkout');
    const address = await screen.findByLabelText(/Billing Address/, undefined, LOAD);
    await userEvent.type(address, '1 Private Road');
    usePublishingStore.setState({ personalDataId: 'cleared-elsewhere' });
    await waitFor(() => expect(screen.getByLabelText(/Billing Address/)).toHaveValue(''));
  });

  it('starts fresh when the saved data was deleted', () => {
    usePublishingStore.getState().addToCart(CART_ITEM);
    window.dispatchEvent(new StorageEvent('storage', { key: 'xilvora_publishing_store_v2', newValue: null }));
    expect(usePublishingStore.getState().demoCart).toEqual([]);
  });
});

describe('when the server does not answer', () => {
  const failing = (part: string) => {
    const answer = fetch;
    vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) =>
      url.includes(part) ? Promise.reject(new TypeError('Failed to fetch')) : answer(url, init)));
  };

  it('does not tell a signed-in person they are signed out, or save to the wrong place', async () => {
    usePublishingStore.getState().setOwner('user-a');
    failing('/auth/session');
    renderRoute('/articles');
    const [save] = await screen.findAllByRole('button', { name: 'Save' }, LOAD);
    await userEvent.click(save!);
    expect(await screen.findByText('Not saved')).toBeInTheDocument();
    expect(usePublishingStore.getState().savedArticles).toEqual([]);
    expect(screen.queryByRole('link', { name: 'Register' })).not.toBeInTheDocument();
  });

  it('takes a save back when it did not reach the server', async () => {
    mockAccount({ account: ACCOUNT });
    renderRoute('/articles');
    const [save] = await screen.findAllByRole('button', { name: 'Save' }, LOAD);
    await screen.findByRole('link', { name: 'Person A' }, LOAD);
    await waitFor(() => expect(sentTo('/me/saved')).toHaveLength(1));
    failing('/me/saved');
    await userEvent.click(save!);
    expect(await screen.findByText('Your library was not changed')).toBeInTheDocument();
    expect(screen.queryByText(/^Saved \(1\)/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Saved' })).not.toBeInTheDocument();
  });

  it('says that a library could not be loaded instead of calling it empty', async () => {
    mockAccount({ account: ACCOUNT });
    failing('/me/saved');
    renderRoute('/saved');
    expect(await screen.findAllByText(/could not load your library/, undefined, LOAD)).not.toHaveLength(0);
    expect(screen.queryByText(/reading list is currently empty/)).not.toBeInTheDocument();
  });
});

describe('items saved before signing in', () => {
  it('are added only when the person agrees', async () => {
    usePublishingStore.getState().toggleSaved(SAVED);
    mockAccount({ account: ACCOUNT });
    renderRoute('/saved');
    const add = await screen.findByRole('button', { name: 'Add to my account' }, LOAD);
    expect(screen.queryByText('Saved as a guest')).not.toBeInTheDocument();
    expect(sentTo('/me/guest-import')).toHaveLength(0);
    await userEvent.click(add);
    expect(await screen.findByText('Saved as a guest')).toBeInTheDocument();
    expect(usePublishingStore.getState().savedArticles).toEqual([]);
  });

  it('can be removed without reaching the account', async () => {
    usePublishingStore.getState().toggleSaved(SAVED);
    mockAccount({ account: ACCOUNT });
    renderRoute('/saved');
    await userEvent.click(await screen.findByRole('button', { name: 'Remove them' }, LOAD));
    expect(usePublishingStore.getState().savedArticles).toEqual([]);
    expect(sentTo('/me/guest-import')).toHaveLength(0);
  });
});
