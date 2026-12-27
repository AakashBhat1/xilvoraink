import {
  Bookmark,
  ChevronDown,
  Menu,
  Search,
  ShoppingCart,
  UserCheck,
  X,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useId, useRef, useState, type FocusEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePublishingStore } from '../../store/usePublishingStore';
import { BrandWordmark } from '../common/EditorialMedia';
import { GlobalSearch } from '../search/GlobalSearch';
import { MegaMenu, type MegaMenuCategory } from './MegaMenu';
import { MobileNavigation } from './MobileNavigation';
import { useAccount } from '../../account/session';
import { useLibrary } from '../../context/LibraryContext';

export interface GlobalHeaderProps {
  onOpenSearchModal?: () => void;
}

export function GlobalHeader({ onOpenSearchModal }: GlobalHeaderProps) {
  const location = useLocation();
  const { savedArticles } = useLibrary();
  const demoCart = usePublishingStore((s) => s.demoCart);
  const { account, status } = useAccount();

  const [activeCategory, setActiveCategory] = useState<MegaMenuCategory | null>(
    null,
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchDrawerOpen, setSearchDrawerOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  const megaMenuId = useId();
  const mobileDrawerId = useId();
  const inlineSearchId = useId();

  const cartCount = demoCart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!activeCategory) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (headerRef.current && target && !headerRef.current.contains(target)) {
        setActiveCategory(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [activeCategory]);

  const toggleCategory = (cat: MegaMenuCategory) => {
    setSearchDrawerOpen(false);
    setActiveCategory((prev) => (prev === cat ? null : cat));
  };

  const handleHeaderBlur = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && !event.currentTarget.contains(next)) {
      setActiveCategory(null);
    }
  };

  const handleSearchTrigger = () => {
    setActiveCategory(null);
    if (onOpenSearchModal) {
      onOpenSearchModal();
      return;
    }
    setSearchDrawerOpen((prev) => !prev);
  };

  const isRouteActive = (prefix: string) =>
    prefix === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(prefix);

  return (
    <header
      ref={headerRef}
      onBlur={handleHeaderBlur}
      className="sticky top-0 z-30 border-b border-border bg-page shadow-sm"
    >
      <a
        href="#main-content"
        className="visually-hidden fixed left-3 top-3 z-50 rounded-full bg-ink px-4 py-2 text-sm font-bold text-lime shadow-lg focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Top Slim Utility Bar (Stitch Home & Journal Layout) */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-container items-center justify-between gap-3 px-4 py-1.5 text-xs text-muted sm:px-6 lg:px-8">
          <div className="hidden items-center gap-5 md:flex">
            <Link
              to="/authors"
              className="inline-flex min-h-[28px] items-center transition-colors hover:text-ink"
            >
              For Authors
            </Link>
            <Link
              to="/librarians"
              className="inline-flex min-h-[28px] items-center transition-colors hover:text-ink"
            >
              For Librarians
            </Link>
            <Link
              to="/editors"
              className="inline-flex min-h-[28px] items-center transition-colors hover:text-ink"
            >
              For Societies
            </Link>
            <span className="hidden items-center gap-1.5 text-muted xl:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-lime border border-ink/30" />
              <span>Institutional Demo Access</span>
            </span>
          </div>

          <p className="text-[11px] font-medium text-ink md:hidden">
            Xilvora Ink · Knowledge, published beautifully.
          </p>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to="/saved"
              className="inline-flex min-h-[28px] items-center gap-1.5 transition-colors hover:text-ink"
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Saved ({savedArticles.length})</span>
            </Link>
            <span className="hidden text-border sm:inline">|</span>
            <Link
              to="/help"
              className="hidden min-h-[28px] items-center transition-colors hover:text-ink sm:inline-flex"
            >
              Help
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky White Header */}
      <div className="bg-page">
        <div className="mx-auto flex h-16 max-w-container items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={() => setActiveCategory(null)}
            className="shrink-0 whitespace-nowrap py-1"
            aria-label="Xilvora Ink Home"
          >
            <BrandWordmark variant="dark" />
          </Link>

          <nav
            aria-label="Primary"
            className="hidden min-w-0 flex-1 flex-nowrap items-center justify-center gap-0.5 overflow-hidden xl:flex"
          >
            <Link
              to="/"
              onClick={() => setActiveCategory(null)}
              aria-current={isRouteActive('/') ? 'page' : undefined}
              className={`inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap px-2 text-[13px] font-medium transition-colors ${
                isRouteActive('/')
                  ? 'border-b-2 border-lime font-bold text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Home
            </Link>

            <button
              type="button"
              aria-expanded={activeCategory === 'journals'}
              aria-controls={megaMenuId}
              onClick={() => toggleCategory('journals')}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap px-2 text-[13px] font-medium transition-colors ${
                activeCategory === 'journals' || isRouteActive('/journals')
                  ? 'border-b-2 border-lime font-bold text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <span>Journals</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  activeCategory === 'journals' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              aria-expanded={activeCategory === 'books'}
              aria-controls={megaMenuId}
              onClick={() => toggleCategory('books')}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap px-2 text-[13px] font-medium transition-colors ${
                activeCategory === 'books' || isRouteActive('/books') || isRouteActive('/collections')
                  ? 'border-b-2 border-lime font-bold text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <span>Books</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  activeCategory === 'books' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <Link
              to="/articles"
              onClick={() => setActiveCategory(null)}
              aria-current={isRouteActive('/articles') ? 'page' : undefined}
              className={`inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap px-2 text-[13px] font-medium transition-colors ${
                isRouteActive('/articles')
                  ? 'border-b-2 border-lime font-bold text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Articles
            </Link>

            <button
              type="button"
              aria-expanded={activeCategory === 'subjects'}
              aria-controls={megaMenuId}
              onClick={() => toggleCategory('subjects')}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap px-2 text-[13px] font-medium transition-colors ${
                activeCategory === 'subjects' || isRouteActive('/subjects')
                  ? 'border-b-2 border-lime font-bold text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <span>Subjects</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  activeCategory === 'subjects' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              aria-expanded={activeCategory === 'publish-with-us'}
              aria-controls={megaMenuId}
              onClick={() => toggleCategory('publish-with-us')}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap px-2 text-[13px] font-medium transition-colors ${
                activeCategory === 'publish-with-us' ||
                isRouteActive('/publish-with-us') ||
                isRouteActive('/submit-proposal') ||
                isRouteActive('/proposal-') ||
                isRouteActive('/publishing-guidelines') ||
                isRouteActive('/admin/proposals')
                  ? 'border-b-2 border-lime font-bold text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <span>Publish With Us</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  activeCategory === 'publish-with-us' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              aria-expanded={activeCategory === 'authors'}
              aria-controls={megaMenuId}
              onClick={() => toggleCategory('authors')}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap px-2 text-[13px] font-medium transition-colors ${
                activeCategory === 'authors' ||
                isRouteActive('/authors') ||
                location.pathname === '/submit'
                  ? 'border-b-2 border-lime font-bold text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <span>For Authors</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  activeCategory === 'authors' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              aria-expanded={activeCategory === 'about'}
              aria-controls={megaMenuId}
              onClick={() => toggleCategory('about')}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap px-2 text-[13px] font-medium transition-colors ${
                activeCategory === 'about' || isRouteActive('/about') || isRouteActive('/open-access')
                  ? 'border-b-2 border-lime font-bold text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <span>About</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  activeCategory === 'about' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </nav>

          {/* Right Action Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleSearchTrigger}
              aria-expanded={onOpenSearchModal ? undefined : searchDrawerOpen}
              aria-controls={onOpenSearchModal ? undefined : inlineSearchId}
              aria-label="Search catalog"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
            >
              {searchDrawerOpen ? (
                <X className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Search className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>

            {account ? (
              <Link
                to="/account"
                onClick={() => setActiveCategory(null)}
                className="hidden items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-2 text-[13px] font-medium text-ink transition-colors hover:border-ink sm:inline-flex"
              >
                <UserCheck className="h-4 w-4 text-olive" aria-hidden="true" />
                <span className="max-w-[110px] truncate">{account.name}</span>
              </Link>
            ) : status !== 'guest' ? null : (
              <div className="hidden items-center gap-1.5 sm:flex">
                <Link
                  to="/login"
                  onClick={() => setActiveCategory(null)}
                  className="inline-flex min-h-[38px] items-center rounded-full px-3 text-[13px] font-medium text-ink transition-colors hover:bg-surface whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setActiveCategory(null)}
                  className="inline-flex min-h-[38px] items-center rounded-full border border-ink px-3.5 text-[13px] font-medium text-ink transition-colors hover:bg-surface whitespace-nowrap"
                >
                  Register
                </Link>
              </div>
            )}

            <Link
              to="/cart"
              onClick={() => setActiveCategory(null)}
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface"
            >
              <ShoppingCart className="h-[18px] w-[18px]" aria-hidden="true" />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-lime px-1 text-[11px] font-bold text-ink border border-ink/15"
                >
                  {cartCount}
                </motion.span>
              )}
            </Link>

            <Link
              to="/submit"
              onClick={() => setActiveCategory(null)}
              className="hidden min-h-[40px] items-center justify-center whitespace-nowrap rounded-full bg-lime px-4 text-xs font-bold text-ink transition-all hover:bg-lime-hover active:scale-95 md:inline-flex"
            >
              Submit Manuscript
            </Link>

            <button
              type="button"
              onClick={() => {
                setActiveCategory(null);
                setSearchDrawerOpen(false);
                setMobileOpen(true);
              }}
              aria-expanded={mobileOpen}
              aria-controls={mobileDrawerId}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-page text-ink transition-colors hover:border-ink xl:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Inline Search Bar */}
      {!onOpenSearchModal && searchDrawerOpen && (
        <div
          id={inlineSearchId}
          className="border-t border-border bg-surface py-4 shadow-md"
        >
          <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
            <GlobalSearch
              variant="header"
              onSearchSubmitted={() => setSearchDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Desktop MegaMenu Overlay */}
      {activeCategory && (
        <div className="hidden xl:block">
          <MegaMenu
            anchorId={megaMenuId}
            activeCategory={activeCategory}
            onClose={() => setActiveCategory(null)}
          />
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <MobileNavigation
        id={mobileDrawerId}
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
    </header>
  );
}

export default GlobalHeader;
