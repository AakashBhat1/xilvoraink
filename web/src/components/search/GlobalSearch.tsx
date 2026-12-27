import { Clock, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePublishingStore } from '../../store/usePublishingStore';
import { MIN_SUGGESTION_LENGTH, useSearchSuggestions } from '../../api/catalogue';
import type { SearchScope } from '../../types/search';
import { useDebouncedValue } from '../../utils/useDebouncedValue';

const SUGGESTION_DELAY_MS = 180;
const MAX_SUGGESTIONS = 7;

export interface GlobalSearchProps {
  initialQuery?: string;
  initialScope?: SearchScope;
  compact?: boolean;
  variant?: 'hero' | 'header';
  autoFocus?: boolean;
  showAdvancedLink?: boolean;
  onSearchSubmit?: (query: string, scope: SearchScope) => void;
  onSearchSubmitted?: () => void;
  className?: string;
}

const SCOPE_OPTIONS: { value: SearchScope; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'articles', label: 'Articles' },
  { value: 'journals', label: 'Journals' },
  { value: 'books', label: 'Books' },
  { value: 'chapters', label: 'Chapters' },
  { value: 'proceedings', label: 'Proceedings' },
  { value: 'authors', label: 'Authors' },
  { value: 'topics', label: 'Topics' },
];

export function GlobalSearch({
  initialQuery = '',
  initialScope = 'all',
  compact = false,
  variant = 'hero',
  autoFocus = false,
  showAdvancedLink = true,
  onSearchSubmit,
  onSearchSubmitted,
  className = '',
}: GlobalSearchProps) {
  const navigate = useNavigate();
  const searchHistory = usePublishingStore((s) => s.searchHistory);
  const addSearchQuery = usePublishingStore((s) => s.addSearchQuery);
  const clearSearchHistory = usePublishingStore((s) => s.clearSearchHistory);

  const isCompact = compact || variant === 'header';

  const [query, setQuery] = useState(initialQuery);
  const [scope, setScope] = useState<SearchScope>(initialScope);
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const scopeId = useId();
  const inputId = useId();
  const listId = useId();

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setScope(initialScope);
  }, [initialScope]);

  const trimmed = query.trim();
  const suggestions = useSearchSuggestions(
    useDebouncedValue(trimmed, SUGGESTION_DELAY_MS),
    MAX_SUGGESTIONS,
  );

  const showRecent = isOpen && trimmed.length < MIN_SUGGESTION_LENGTH && searchHistory.length > 0;
  const showSuggestions = isOpen && trimmed.length >= MIN_SUGGESTION_LENGTH && suggestions.length > 0;
  const dropdownVisible = showRecent || showSuggestions;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsOpen(false);
    const cleaned = query.trim();
    if (cleaned) {
      addSearchQuery(cleaned);
    }
    onSearchSubmitted?.();
    if (onSearchSubmit) {
      onSearchSubmit(cleaned, scope);
      return;
    }
    const params = new URLSearchParams();
    if (cleaned) params.set('q', cleaned);
    if (scope !== 'all') params.set('scope', scope);
    const qs = params.toString();
    navigate(qs ? `/search?${qs}` : '/search');
  };

  const handleSelectRecent = (recentQuery: string) => {
    setQuery(recentQuery);
    setIsOpen(false);
    addSearchQuery(recentQuery);
    onSearchSubmitted?.();
    if (onSearchSubmit) {
      onSearchSubmit(recentQuery, scope);
      return;
    }
    const params = new URLSearchParams();
    params.set('q', recentQuery);
    if (scope !== 'all') params.set('scope', scope);
    navigate(`/search?${params.toString()}`);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && isOpen) {
      event.stopPropagation();
      setIsOpen(false);
      inputRef.current?.focus();
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const nextFocus = event.relatedTarget as Node | null;
    if (!nextFocus || !containerRef.current?.contains(nextFocus)) {
      setIsOpen(false);
    }
  };

  return (
    <search className={`w-full ${className}`}>
      <div
        ref={containerRef}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className="relative"
      >
        <form
          onSubmit={handleSubmit}
          role="search"
          aria-label="Catalog search"
          className={`flex items-center rounded-full border border-border bg-page shadow-ambient transition-colors focus-within:border-ink ${
            isCompact ? 'p-1' : 'p-1.5'
          }`}
        >
          <div className="hidden shrink-0 border-r border-border sm:block">
            <label htmlFor={scopeId} className="visually-hidden">
              Search scope
            </label>
            <select
              id={scopeId}
              value={scope}
              onChange={(e) => setScope(e.target.value as SearchScope)}
              className="min-h-[40px] cursor-pointer rounded-l-full bg-transparent pl-4 pr-2 text-sm font-medium text-ink focus:outline-none"
            >
              {SCOPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex min-w-0 flex-1 items-center">
            <label htmlFor={inputId} className="visually-hidden">
              Search titles, DOIs, authors, or keywords
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              autoFocus={autoFocus}
              value={query}
              onFocus={() => setIsOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              placeholder={
                isCompact
                  ? 'Search articles, DOIs, authors...'
                  : 'Search titles, DOIs, authors, or keywords...'
              }
              aria-autocomplete="list"
              aria-expanded={dropdownVisible}
              aria-controls={dropdownVisible ? listId : undefined}
              className="[&::-webkit-search-cancel-button]:hidden min-h-[40px] w-full rounded-full bg-transparent px-4 pr-9 text-sm text-ink placeholder:text-muted focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear search input"
                className="absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-lime font-bold text-ink transition-all hover:bg-lime-hover active:scale-95 ${
              isCompact ? 'px-5 text-xs' : 'px-7 text-sm'
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{isCompact ? 'Go' : 'Search'}</span>
          </button>
        </form>

        {dropdownVisible && (
          <div
            id={listId}
            className="absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-y-auto rounded-card border border-border bg-page shadow-xl"
          >
            {showSuggestions && (
              <div className="p-2">
                <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                  Catalog Suggestions
                </p>
                <ul className="divide-y divide-border/60">
                  {suggestions.map((suggestion) => (
                    <li key={`${suggestion.category}-${suggestion.to}`}>
                      <Link
                        to={suggestion.to}
                        onClick={() => {
                          setIsOpen(false);
                          onSearchSubmitted?.();
                        }}
                        className="flex min-h-[42px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-surface"
                      >
                        <span className="min-w-0 truncate font-medium">
                          {suggestion.label}
                        </span>
                        <span className="shrink-0 rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-bold text-ink">
                          {suggestion.category}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {showRecent && (
              <div className="p-2">
                <div className="flex items-center justify-between px-3 py-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                    Recent Searches
                  </p>
                  <button
                    type="button"
                    onClick={clearSearchHistory}
                    className="inline-flex min-h-[28px] items-center gap-1 rounded-full px-2.5 text-xs font-medium text-muted hover:bg-surface hover:text-error"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                </div>
                <ul className="space-y-0.5">
                  {searchHistory.map((item) => (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => handleSelectRecent(item)}
                        className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-surface"
                      >
                        <Clock
                          className="h-4 w-4 shrink-0 text-muted"
                          aria-hidden="true"
                        />
                        <span className="truncate">{item}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {showAdvancedLink && !isCompact && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted">
            <span>
              Search across peer-reviewed journals, books, chapters, and sample DOIs.
            </span>
            <Link
              to="/search"
              className="inline-flex items-center gap-1.5 font-bold text-ink underline decoration-lime decoration-2 underline-offset-4 hover:text-olive"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Advanced Search</span>
            </Link>
          </div>
        )}
      </div>
    </search>
  );
}

export default GlobalSearch;
