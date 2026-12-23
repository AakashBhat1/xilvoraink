import type {
  CookiePreferences,
  DemoAccount,
  DemoCartItem,
  RecentlyViewedItem,
  SavedPublicationItem,
} from '../types/search';

export const STORAGE_KEYS = {
  cookiePreferences: 'xilvora_cookie_preferences',
  recentlyViewed: 'xilvora_recently_viewed',
  savedArticles: 'xilvora_saved_articles',
  searchHistory: 'xilvora_search_history',
  demoCart: 'xilvora_demo_cart',
  demoAccount: 'xilvora_demo_account',
} as const;

const MAX_RECENTLY_VIEWED = 15;
const MAX_SEARCH_HISTORY = 10;

const RECENT_ENTITY_TYPES = new Set<RecentlyViewedItem['entityType']>([
  'article',
  'journal',
  'book',
  'chapter',
  'proceedings',
]);

const SAVED_ENTITY_TYPES = new Set<SavedPublicationItem['entityType']>([
  'article',
  'book',
  'chapter',
  'proceedings',
]);

const CART_FORMATS = new Set<DemoCartItem['format']>([
  'Hardcover',
  'Paperback',
  'eBook (PDF/ePub)',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function readRawStorage(key: string): unknown {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function writeRawStorage(key: string, value: unknown): void {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode failures cleanly
  }
}

function removeRawStorage(key: string): void {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access failures cleanly
  }
}

function isValidCookiePreferences(value: unknown): value is CookiePreferences {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value.essential === true &&
    typeof value.analyticsDemo === 'boolean' &&
    typeof value.personalizationDemo === 'boolean' &&
    isNonEmptyString(value.updatedAt)
  );
}

function isValidRecentlyViewedItem(value: unknown): value is RecentlyViewedItem {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.entityType === 'string' &&
    RECENT_ENTITY_TYPES.has(value.entityType as RecentlyViewedItem['entityType']) &&
    isNonEmptyString(value.slug) &&
    isNonEmptyString(value.title) &&
    isNonEmptyString(value.url) &&
    typeof value.subtitle === 'string' &&
    isNonEmptyString(value.viewedAt)
  );
}

function isValidSavedPublicationItem(value: unknown): value is SavedPublicationItem {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.entityType === 'string' &&
    SAVED_ENTITY_TYPES.has(value.entityType as SavedPublicationItem['entityType']) &&
    isNonEmptyString(value.slug) &&
    isNonEmptyString(value.title) &&
    isNonEmptyString(value.url) &&
    typeof value.authorsLabel === 'string' &&
    isFiniteNumber(value.year) &&
    isNonEmptyString(value.sampleDoi) &&
    isNonEmptyString(value.savedAt)
  );
}

function isValidDemoCartItem(value: unknown): value is DemoCartItem {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value.bookSlug) &&
    isNonEmptyString(value.title) &&
    typeof value.authorsLabel === 'string' &&
    isNonEmptyString(value.sampleIsbn) &&
    typeof value.format === 'string' &&
    CART_FORMATS.has(value.format as DemoCartItem['format']) &&
    isFiniteNumber(value.samplePriceUsd) &&
    value.samplePriceUsd >= 0 &&
    isFiniteNumber(value.quantity) &&
    value.quantity >= 1
  );
}

function isValidDemoAccount(value: unknown): value is DemoAccount {
  if (!isRecord(value)) {
    return false;
  }
  const hasValidOrcid =
    value.orcidDemo === undefined || typeof value.orcidDemo === 'string';
  return (
    typeof value.isSignedIn === 'boolean' &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.email) &&
    typeof value.institution === 'string' &&
    hasValidOrcid &&
    isNonEmptyString(value.signedInAt)
  );
}

export function getCookiePreferences(): CookiePreferences | null {
  const parsed = readRawStorage(STORAGE_KEYS.cookiePreferences);
  if (!isValidCookiePreferences(parsed)) {
    return null;
  }
  return parsed;
}

export function setCookiePreferences(preferences: CookiePreferences): void {
  if (!isValidCookiePreferences(preferences)) {
    return;
  }
  writeRawStorage(STORAGE_KEYS.cookiePreferences, preferences);
}

export function clearCookiePreferences(): void {
  removeRawStorage(STORAGE_KEYS.cookiePreferences);
}

export function getRecentlyViewed(): RecentlyViewedItem[] {
  const parsed = readRawStorage(STORAGE_KEYS.recentlyViewed);
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed.filter(isValidRecentlyViewedItem).slice(0, MAX_RECENTLY_VIEWED);
}

export function setRecentlyViewed(items: RecentlyViewedItem[]): void {
  if (!Array.isArray(items)) {
    return;
  }
  const sanitized = items.filter(isValidRecentlyViewedItem).slice(0, MAX_RECENTLY_VIEWED);
  writeRawStorage(STORAGE_KEYS.recentlyViewed, sanitized);
}

export function pushRecentlyViewed(item: RecentlyViewedItem): RecentlyViewedItem[] {
  const current = getRecentlyViewed();
  const filtered = current.filter(
    (entry) => !(entry.entityType === item.entityType && entry.slug === item.slug),
  );
  const next = [item, ...filtered].filter(isValidRecentlyViewedItem).slice(0, MAX_RECENTLY_VIEWED);
  writeRawStorage(STORAGE_KEYS.recentlyViewed, next);
  return next;
}

export function getSavedArticles(): SavedPublicationItem[] {
  const parsed = readRawStorage(STORAGE_KEYS.savedArticles);
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed.filter(isValidSavedPublicationItem);
}

export function setSavedArticles(items: SavedPublicationItem[]): void {
  if (!Array.isArray(items)) {
    return;
  }
  const sanitized = items.filter(isValidSavedPublicationItem);
  writeRawStorage(STORAGE_KEYS.savedArticles, sanitized);
}

export function getSearchHistory(): string[] {
  const parsed = readRawStorage(STORAGE_KEYS.searchHistory);
  if (!Array.isArray(parsed)) {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const entry of parsed) {
    if (!isNonEmptyString(entry)) {
      continue;
    }
    const trimmed = entry.trim();
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
      if (result.length >= MAX_SEARCH_HISTORY) {
        break;
      }
    }
  }
  return result;
}

export function setSearchHistory(queries: string[]): void {
  if (!Array.isArray(queries)) {
    return;
  }
  const seen = new Set<string>();
  const sanitized: string[] = [];
  for (const query of queries) {
    if (!isNonEmptyString(query)) {
      continue;
    }
    const trimmed = query.trim();
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      sanitized.push(trimmed);
      if (sanitized.length >= MAX_SEARCH_HISTORY) {
        break;
      }
    }
  }
  writeRawStorage(STORAGE_KEYS.searchHistory, sanitized);
}

export function pushSearchHistory(query: string): string[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return getSearchHistory();
  }
  const current = getSearchHistory();
  const deduped = current.filter((entry) => entry.toLowerCase() !== trimmed.toLowerCase());
  const next = [trimmed, ...deduped].slice(0, MAX_SEARCH_HISTORY);
  writeRawStorage(STORAGE_KEYS.searchHistory, next);
  return next;
}

export function getDemoCart(): DemoCartItem[] {
  const parsed = readRawStorage(STORAGE_KEYS.demoCart);
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed.filter(isValidDemoCartItem);
}

export function setDemoCart(items: DemoCartItem[]): void {
  if (!Array.isArray(items)) {
    return;
  }
  const sanitized = items.filter(isValidDemoCartItem);
  writeRawStorage(STORAGE_KEYS.demoCart, sanitized);
}

export function getDemoAccount(): DemoAccount | null {
  const parsed = readRawStorage(STORAGE_KEYS.demoAccount);
  if (!isValidDemoAccount(parsed)) {
    return null;
  }
  return parsed;
}

export function setDemoAccount(account: DemoAccount): void {
  if (!isValidDemoAccount(account)) {
    return;
  }
  writeRawStorage(STORAGE_KEYS.demoAccount, account);
}

export function clearDemoAccount(): void {
  removeRawStorage(STORAGE_KEYS.demoAccount);
}
