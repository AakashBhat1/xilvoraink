import { screen, waitFor } from '@testing-library/react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiGet, ApiTimeoutError } from '../api/client';
import { createQueryClient } from '../api/queryClient';
import { CatalogueBoundary } from '../components/common/CatalogueBoundary';
import { migratePersistedState, readPersistedState } from '../store/persistedPublishingState';
import { mockAccount } from '../test/mockCatalogueApi';
import { renderRoute } from '../test/renderRoute';
import { formatDeadline, formatMoment } from '../utils/dates';
import { lazyPage } from '../utils/lazyPage';

const setOnline = (online: boolean) => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
  window.dispatchEvent(new Event(online ? 'online' : 'offline'));
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('a page whose code cannot be downloaded', () => {
  const show = (Page: React.ComponentType) =>
    render(
      <QueryClientProvider client={createQueryClient()}>
        <MemoryRouter>
          <CatalogueBoundary>
            <Suspense>
              <Page />
            </Suspense>
          </CatalogueBoundary>
        </MemoryRouter>
      </QueryClientProvider>,
    );

  it('opens after pressing Try Again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const importPage = vi
      .fn<() => Promise<{ default: React.ComponentType }>>()
      .mockRejectedValueOnce(new TypeError('failed'))
      .mockRejectedValueOnce(new TypeError('failed'))
      .mockResolvedValue({ default: () => <p>Page content</p> });
    show(lazyPage(importPage));
    expect(await screen.findByText('You are offline', undefined, { timeout: 3000 })).toBeInTheDocument();
    expect(importPage).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Page content')).toBeInTheDocument();
  });

  it('opens by itself when the connection returns', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const importPage = vi
      .fn<() => Promise<{ default: React.ComponentType }>>()
      .mockRejectedValueOnce(new TypeError('failed'))
      .mockRejectedValueOnce(new TypeError('failed'))
      .mockResolvedValue({ default: () => <p>Page content</p> });
    show(lazyPage(importPage));
    await screen.findByText('You are offline', undefined, { timeout: 3000 });
    setOnline(true);
    expect(await screen.findByText('Page content')).toBeInTheDocument();
  });
});

describe('connection', () => {
  it('shows and hides the offline notice', async () => {
    renderRoute('/cart');
    setOnline(false);
    expect(await screen.findByText(/You are offline\. Pages will load/)).toBeInTheDocument();
    setOnline(true);
    await waitFor(() => expect(screen.queryByText(/You are offline\. Pages/)).not.toBeInTheDocument());
  });

  it('gives up on a request after 15 seconds', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise((_resolve, reject) => {
            init.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
          }),
      ),
    );
    const outcome = apiGet('/stats').catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(await outcome).toBeInstanceOf(ApiTimeoutError);
  });

  it('does not present old results as the answer to a new search', async () => {
    renderRoute('/search?q=quantum');
    await screen.findAllByText(/matching record/, undefined, { timeout: 15_000 });
    const realFetch = fetch;
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string, init?: RequestInit) =>
        url.includes('/search?') ? new Promise(() => undefined) : realFetch(url, init),
      ),
    );
    const box = screen.getAllByRole('searchbox')[0]!;
    await userEvent.clear(box);
    await userEvent.type(box, 'robotics{Enter}');
    await waitFor(() => expect(screen.getByText('“robotics”').closest('div')).toHaveTextContent('Searching for “robotics”'));
    expect(screen.queryByText(/matching record/)).not.toBeInTheDocument();
  });
});

describe('data stored in the browser', () => {
  it('is dropped where damaged and kept where valid', () => {
    const good = { bookSlug: 'b', title: 'B', authorsLabel: 'A', sampleIsbn: '1', format: 'Paperback', samplePriceUsd: 5, quantity: 200 };
    const state = readPersistedState({
      cart: [null, { ...good, quantity: -3 }, { ...good, quantity: 1.5 }, good],
      savedArticles: { not: 'a list' },
      searchHistory: ['kept', 7],
      readingPrefs: 'large',
      checkoutKey: 'not-a-key',
      submissionDraft: [],
    });
    expect(readPersistedState({ cart: [good] }).cart).toHaveLength(1);
    expect(state.cart).toEqual([{ ...good, quantity: 99 }]);
    expect(state).toMatchObject({ savedArticles: [], searchHistory: ['kept'], checkoutKey: null, submissionDraft: null });
    expect(state).not.toHaveProperty('readingPrefs');
    expect(readPersistedState('nonsense')).toEqual({});
  });

  it('from the pretend accounts is not carried over', () => {
    const migrated = migratePersistedState({ demoAccount: { name: 'X' }, orders: [1], searchHistory: ['q'] }, 0);
    expect(migrated).toEqual({ searchHistory: ['q'] });
  });

  it('keeps the cart of the previous version, but not orders that never reached us', () => {
    const old = { demoCart: ['item'], orders: [1], promoCode: 'SCHOLAR15' };
    expect(migratePersistedState(old, 1)).toEqual({ cart: ['item'], promoCode: 'SCHOLAR15' });
  });

  it.each([null, {}, [null]])('never blanks the site when the cart is %j', async (cart) => {
    mockAccount({});
    window.localStorage.setItem('xilvora_publishing_store_v2', JSON.stringify({ state: { cart }, version: 2 }));
    const { usePublishingStore } = await import('../store/usePublishingStore');
    await usePublishingStore.persist.rehydrate();
    renderRoute('/cart');
    expect(await screen.findByText(/cart is (currently )?empty/i, undefined, { timeout: 15_000 })).toBeInTheDocument();
  });
});

describe('dates', () => {
  it('name the month and the timezone', () => {
    expect(formatDeadline('2026-08-15')).toBe('15 Aug 2026, 23:59 Anywhere on Earth');
    expect(formatMoment('2027-02-01T10:00:00Z')).toMatch(/^\d{1,2} (Jan|Feb) 2027, \d{2}:\d{2} \S+/);
    expect(formatMoment('not a date')).toBe('not a date');
  });
});
