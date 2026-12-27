import {
  Bookmark,
  ChevronDown,
  FilePlus2,
  LogIn,
  ShoppingCart,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSubjectsForNavigation } from '../../api/catalogue';
import type { Subject } from '../../types/publishing';
import { usePublishingStore } from '../../store/usePublishingStore';
import { GlobalSearch } from '../search/GlobalSearch';
import { BrandWordmark } from '../common/EditorialMedia';
import { useAccount } from '../../account/session';
import { useLibrary } from '../../context/LibraryContext';

export interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  id?: string;
}

interface MobileSection {
  id: string;
  title: string;
  links: { label: string; to: string }[];
}

function buildMobileSections(subjects: readonly Subject[]): MobileSection[] {
  return [
    {
      id: 'journals',
      title: 'Journals & Articles',
      links: [
        { label: 'Journals Directory', to: '/journals' },
        { label: 'Articles Discovery', to: '/articles' },
        { label: 'Special Issues', to: '/special-issues' },
        { label: 'Calls for Papers', to: '/call-for-papers' },
      ],
    },
    {
      id: 'books',
      title: 'Books & Collections',
      links: [
        { label: 'Books Catalog', to: '/books' },
        { label: 'Book Chapters', to: '/chapters' },
        { label: 'Book Series', to: '/series' },
        { label: 'Curated Collections', to: '/collections' },
        { label: 'Conference Proceedings', to: '/proceedings' },
      ],
    },
    {
      id: 'subjects',
      title: subjects.length > 0 ? `Subjects (${subjects.length})` : 'Subjects',
      links: [
        { label: 'All Subjects', to: '/subjects' },
        ...subjects.slice(0, 8).map((s) => ({
          label: s.name,
          to: `/subjects/${s.slug}`,
        })),
      ],
    },
    {
      id: 'publish-with-us',
      title: 'Publish With Us (Proposals)',
      links: [
        { label: 'Publish With Us Overview', to: '/publish-with-us' },
        { label: 'Submit a Publishing Proposal', to: '/submit-proposal' },
        { label: 'Propose a Book', to: '/publish-with-us/books' },
        { label: 'Propose a Journal', to: '/publish-with-us/journals' },
        { label: 'Conference Proceedings', to: '/publish-with-us/conference-proceedings' },
        { label: 'Publishing Guidelines & Templates', to: '/publishing-guidelines' },
        { label: 'Proposal Tracking', to: '/proposal-tracking' },
        { label: 'Proposal FAQ', to: '/proposal-faq' },
      ],
    },
    {
      id: 'authors',
      title: 'For Authors & Editors',
      links: [
        { label: 'For Authors Hub', to: '/authors' },
        { label: 'Submit Manuscript', to: '/submit' },
        { label: 'Submission Tracking', to: '/author/submissions' },
        { label: 'Author Guidelines', to: '/authors/guidelines' },
        { label: 'Open Access Policy', to: '/open-access' },
        { label: 'APC & Waivers', to: '/apc' },
        { label: 'Publication Ethics', to: '/publication-ethics' },
      ],
    },
    {
      id: 'institutions',
      title: 'Librarians & Institutions',
      links: [
        { label: 'Librarian Hub', to: '/librarians' },
        { label: 'Institutional Access', to: '/institutions' },
        { label: 'For Editors & Societies', to: '/editors' },
        { label: 'For Reviewers', to: '/reviewers' },
      ],
    },
    {
      id: 'about',
      title: 'About & Support',
      links: [
        { label: 'About Us', to: '/about' },
        { label: 'Insights & News', to: '/news' },
        { label: 'Academic Events', to: '/events' },
        { label: 'Help & FAQ', to: '/faq' },
        { label: 'Contact Us', to: '/contact' },
        { label: 'Site Map', to: '/sitemap' },
      ],
    },
  ];
}

export function MobileNavigation({
  isOpen,
  onClose,
  id,
}: MobileNavigationProps) {
  const allSubjects = useSubjectsForNavigation();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [openSections, setOpenSections] = useState<string[]>(['journals']);
  const location = useLocation();
  const prevPathRef = useRef(`${location.pathname}${location.search}`);
  const { savedArticles } = useLibrary();
  const demoCart = usePublishingStore((s) => s.demoCart);
  const { account } = useAccount();
  const titleId = useId();
  const baseId = useId();

  const cartCount = demoCart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      if (isOpen) {
        onClose();
      }
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [isOpen, onClose]);

  useEffect(() => {
    const nextPath = `${location.pathname}${location.search}`;
    if (prevPathRef.current !== nextPath) {
      prevPathRef.current = nextPath;
      if (isOpen) {
        onClose();
      }
    }
  }, [location.pathname, location.search, isOpen, onClose]);

  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((item) => item !== sectionId)
        : [...prev, sectionId],
    );
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (sheetRef.current && !sheetRef.current.contains(event.target as Node)) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id={id}
      aria-labelledby={titleId}
      onClick={handleBackdropClick}
      className="m-0 h-dvh max-h-dvh w-screen max-w-none border-0 bg-transparent p-0"
    >
      <div className="flex h-full w-full justify-end">
        <div
          ref={sheetRef}
          className="flex h-full w-full max-w-sm flex-col border-l border-border bg-page shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 id={titleId} className="inline-flex items-center">
              <BrandWordmark variant="dark" />
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-ink transition-colors hover:border-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            <div className="mb-4">
              <GlobalSearch variant="header" onSearchSubmitted={onClose} />
            </div>

            <div className="mb-4 grid grid-cols-2 gap-2">
              <Link
                to="/submit"
                onClick={onClose}
                className="col-span-2 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-lime px-5 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>Submit Manuscript</span>
              </Link>
              <Link
                to={account ? '/account' : '/login'}
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-ink px-3 text-xs font-bold text-ink hover:bg-surface"
              >
                {account ? (
                  <>
                    <UserCheck className="h-4 w-4 text-olive" aria-hidden="true" />
                    <span className="truncate">{account.name}</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>Sign In</span>
                  </>
                )}
              </Link>
              <Link
                to="/cart"
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-border px-3 text-xs font-bold text-ink hover:border-ink"
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                <span>Cart ({cartCount})</span>
              </Link>
              <Link
                to="/saved"
                onClick={onClose}
                className="col-span-2 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-surface px-3 text-xs font-bold text-ink hover:bg-surface-soft"
              >
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                <span>Saved Library ({savedArticles.length})</span>
              </Link>
            </div>

            <nav aria-label="Mobile navigation" className="divide-y divide-border">
              {buildMobileSections(allSubjects).map((section) => {
                const expanded = openSections.includes(section.id);
                const panelId = `${baseId}-${section.id}`;
                return (
                  <div key={section.id} className="py-2">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onClick={() => toggleSection(section.id)}
                      className="flex min-h-[42px] w-full items-center justify-between text-left text-sm font-bold text-ink"
                    >
                      <span>{section.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-muted transition-transform ${
                          expanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {expanded && (
                      <ul id={panelId} className="mt-1 space-y-1 pb-2 pl-2">
                        {section.links.map((link) => (
                          <li key={link.to + link.label}>
                            <Link
                              to={link.to}
                              onClick={onClose}
                              className="inline-flex min-h-[36px] w-full items-center rounded-lg px-2 text-sm text-charcoal transition-colors hover:bg-surface hover:text-ink"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default MobileNavigation;
