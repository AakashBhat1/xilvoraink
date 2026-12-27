import type {
  AccessModel,
  ArticleType,
  BookType,
  CallForPapers,
  Journal,
  SpecialIssueStatus,
  SubjectSlug,
} from './publishing';
import type { SearchScope } from '@xilvoraink/contracts';

export type {
  SearchResultItem,
  SearchScope,
  SearchSuggestion,
  SortOption,
} from '@xilvoraink/contracts';

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface FilterGroup {
  id: string;
  label: string;
  options: FilterOption[];
  defaultOpen?: boolean;
}

export interface SearchFilters {
  query: string;
  scope: SearchScope;
  subjects: SubjectSlug[];
  accessModels: AccessModel[];
  articleTypes: ArticleType[];
  bookTypes: BookType[];
  journalSlugs: string[];
  publicationTypes: Journal['publicationType'][];
  frequencies: Journal['frequency'][];
  locations: string[];
  urgencies: CallForPapers['urgency'][];
  specialIssueStatuses: SpecialIssueStatus[];
  yearFrom?: number;
  yearTo?: number;
  authorQuery?: string;
  doiOrIsbnQuery?: string;
  letter?: string; // For A-Z directory navigation ('ALL' | 'A'..'Z')
}

export type CitationFormat = 'APA' | 'MLA' | 'Chicago' | 'IEEE' | 'BibTeX';

export interface CitationInput {
  id: string;
  entityType: 'article' | 'book' | 'chapter' | 'proceedings';
  title: string;
  authors: string[];
  year: number;
  publishedDate?: string;
  journalOrBookTitle?: string;
  volume?: number;
  issue?: number;
  pages?: string;
  publisher?: string;
  sampleDoi: string;
  sampleIsbn?: string;
  urlPath: string;
}

export type ToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  variant: ToastVariant;
  durationMs?: number;
}

export interface CookiePreferences {
  essential: true;
  analyticsDemo: boolean;
  personalizationDemo: boolean;
  updatedAt: string;
}

export interface RecentlyViewedItem {
  entityType: 'article' | 'journal' | 'book' | 'chapter' | 'proceedings';
  slug: string;
  title: string;
  url: string;
  subtitle: string;
  viewedAt: string;
}

export interface SavedPublicationItem {
  entityType: 'article' | 'book' | 'chapter' | 'proceedings';
  slug: string;
  title: string;
  url: string;
  authorsLabel: string;
  year: number;
  sampleDoi: string;
  savedAt: string;
}

export interface DemoCartItem {
  bookSlug: string;
  title: string;
  authorsLabel: string;
  sampleIsbn: string;
  format: 'Hardcover' | 'Paperback' | 'eBook (PDF/ePub)';
  samplePriceUsd: number;
  quantity: number;
}

export interface DemoAccount {
  isSignedIn: boolean;
  name: string;
  email: string;
  institution: string;
  orcidDemo?: string;
  role?: 'Researcher' | 'Author' | 'Editor' | 'Librarian';
  signedInAt: string;
}

export interface ReadingPreferences {
  textSize: 'standard' | 'large';
  dyslexiaFriendly: boolean;
}

export interface DemoOrder {
  id: string;
  placedAt: string;
  customerName: string;
  customerEmail: string;
  institution?: string;
  billingAddress: string;
  city: string;
  country: string;
  postalCode: string;
  paymentMethodLabel: string;
  promoCodeApplied?: string;
  subtotalUsd: number;
  discountUsd: number;
  shippingUsd: number;
  totalUsd: number;
  items: DemoCartItem[];
  isSimulated: true;
}
