import type {
  Account,
  CatalogueResource,
  QuoteRequest,
  SavedItem,
  SearchResultItem,
  SessionState,
} from '@xilvoraink/contracts';
import { priceItems } from '../../../server/src/services/orderPricing';
import { vi } from 'vitest';
import { DEMO_CATALOGUE } from './catalogueFixtures';

/** Answers of the pretend server for one test, by "METHOD path". */
const replies = new Map<string, (body: string) => Response | Promise<Response>>();

export function mockReply(route: string, reply: (body: string) => Response | Promise<Response>): void {
  replies.set(route, reply);
}

export const refusal = (status: number, code: string, message: string): Response =>
  json({ success: false, error: { code, message } }, status);

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** Prices the demo catalogue with the server's own code. SCHOLAR15 is the only code it knows. */
function quote({ items, promoCode }: QuoteRequest): Response {
  const orderable = DEMO_CATALOGUE.books.flatMap((book) =>
    book.formats.map((format) => ({
      bookSlug: book.slug,
      format: format.format,
      title: book.title,
      isbn: format.sampleIsbn,
      unitPriceCents: Math.round(format.samplePriceUsd * 100),
    })),
  );
  const promo =
    promoCode.toUpperCase() === 'SCHOLAR15'
      ? { code: 'SCHOLAR15', percentOff: 15, description: '15% academic discount' }
      : undefined;
  const priced = priceItems(items, orderable, promo);
  return json({ success: true, data: { ...priced, promoRejected: promoCode !== '' && !promo } });
}

const notFound = () =>
  json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found.' } }, 404);

function searchArticles(query: string): SearchResultItem[] {
  return DEMO_CATALOGUE.articles
    .filter((article) => article.title.toLowerCase().includes(query.toLowerCase()))
    .map((article) => ({
      entityType: 'article',
      id: article.id,
      slug: article.slug,
      url: `/articles/${article.slug}`,
      title: article.title,
      subtitle: article.journalTitle,
      snippet: article.abstract,
      badgeLabel: article.articleType,
      subjectSlugs: article.subjectSlugs,
      relevanceScore: 1,
    }));
}

/** What the pretend server knows about who is signed in. Tests change it through `mockAccount`. */
interface AccountState extends SessionState {
  account: Account | null;
  saved: SavedItem[];
}
const NOBODY: AccountState = {
  account: null,
  registrationOpen: true,
  emailDelayed: false,
  turnstileSiteKey: null,
  demo: false,
  saved: [],
};
let accountState: AccountState = NOBODY;

export function mockAccount(state: Partial<AccountState>): void {
  accountState = { ...accountState, ...state };
}

function respondToAccount(route: string, method: string, body: string): Response | undefined {
  if (route === 'auth/session') {
    const { saved: _saved, ...session } = accountState;
    return json({ success: true, data: session });
  }
  if (route === 'auth/sign-out') {
    mockAccount({ account: null });
    return json({ success: true, data: { status: 'signed_out' } });
  }
  if (route.startsWith('me/') && !accountState.account) {
    return json({ success: false, error: { code: 'SIGN_IN_REQUIRED', message: 'Please sign in.' } }, 401);
  }
  if (route === 'me/saved' && method === 'POST') {
    const item = JSON.parse(body) as SavedItem;
    mockAccount({ saved: [{ ...item, savedAt: '2026-12-27T00:00:00.000Z' }, ...accountState.saved] });
    return json({ success: true, data: { status: 'saved' } }, 201);
  }
  if (route === 'me/guest-import') {
    const { savedItems } = JSON.parse(body) as { savedItems: SavedItem[] };
    mockAccount({ saved: [...savedItems, ...accountState.saved] });
    return json({ success: true, data: { imported: true } });
  }
  if (route === 'me/saved') return json({ success: true, data: accountState.saved });
  if (route.startsWith('me/')) return json({ success: true, data: [] });
  return undefined;
}

function respond(url: URL, method: string, body: string): Response | Promise<Response> {
  const route = url.pathname.replace(/^\/api\/v1\//, '');
  const reply = replies.get(`${method} /${route}`);
  if (reply) return reply(body);
  if (route === 'cart/quote') return quote(JSON.parse(body) as QuoteRequest);
  const accountAnswer = respondToAccount(route, method, body);
  if (accountAnswer) return accountAnswer;
  const [resource = '', slug] = route.split('/');
  if (resource === 'stats') {
    return json({
      success: true,
      data: {
        subjects: DEMO_CATALOGUE.subjects.length,
        journals: DEMO_CATALOGUE.journals.length,
        articles: DEMO_CATALOGUE.articles.length,
        books: DEMO_CATALOGUE.books.length,
        chapters: DEMO_CATALOGUE.chapters.length,
        proceedings: DEMO_CATALOGUE.proceedings.length,
        specialIssues: DEMO_CATALOGUE['special-issues'].length,
        people: DEMO_CATALOGUE.people.length,
      },
    });
  }
  if (resource === 'search') {
    const matches = searchArticles(url.searchParams.get('q') ?? '');
    if (slug === 'suggestions') {
      return json({
        success: true,
        data: matches.map(({ title, url: to }) => ({ label: title, category: 'Article', to })),
      });
    }
    return json({
      success: true,
      data: matches.slice(0, 10),
      meta: { page: 1, limit: 10, total: matches.length },
    });
  }
  if (!(resource in DEMO_CATALOGUE)) {
    return notFound();
  }
  const records = DEMO_CATALOGUE[resource as CatalogueResource] as readonly { slug?: string }[];
  if (slug) {
    const record = records.find((item) => item.slug === decodeURIComponent(slug));
    return record ? json({ success: true, data: record }) : notFound();
  }
  return json({
    success: true,
    data: records,
    meta: { page: 1, limit: 200, total: records.length },
  });
}

/** Serves the demo catalogue through `fetch`, in the same envelope as the real API. */
export function mockCatalogueApi() {
  accountState = NOBODY;
  replies.clear();
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
    Promise.resolve(
      respond(new URL(String(input), 'http://localhost'), init?.method ?? 'GET', String(init?.body ?? '')),
    ),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
