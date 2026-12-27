import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, type FocusEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSubjectsForNavigation } from '../../api/catalogue';

export type MegaMenuCategory =
  | 'journals'
  | 'books'
  | 'subjects'
  | 'publish-with-us'
  | 'open-access'
  | 'authors'
  | 'about';

export interface MegaMenuProps {
  activeCategory: string | null;
  onClose: () => void;
  anchorId?: string;
}

interface MenuLink {
  label: string;
  to: string;
}

interface MenuColumn {
  heading: string;
  links: MenuLink[];
}

const MENU_DATA: Record<
  Exclude<MegaMenuCategory, 'subjects'>,
  {
    title: string;
    primaryLink: { label: string; to: string; description: string };
    columns: MenuColumn[];
  }
> = {
  journals: {
    title: 'Journals & Articles',
    primaryLink: {
      label: 'Explore Journals Directory',
      to: '/journals',
      description:
        'Browse peer-reviewed journals, volumes, editorial boards, and open calls for papers.',
    },
    columns: [
      {
        heading: 'Journals & Discovery',
        links: [
          { label: 'Journals Directory A–Z', to: '/journals' },
          { label: 'Flagship Journal Showcase', to: '/journals/computational-intelligence-autonomous-systems' },
          { label: 'Articles Discovery', to: '/articles' },
          { label: 'Special Issues', to: '/special-issues' },
          { label: 'Calls for Papers', to: '/call-for-papers' },
        ],
      },
      {
        heading: 'Journal Workflows',
        links: [
          { label: 'Submit Manuscript', to: '/submit' },
          { label: 'Volumes & Issues Archive', to: '/journals/annals-applied-mathematics/issues' },
          { label: 'Editorial Board', to: '/editorial-board' },
          { label: 'Peer Review Process', to: '/peer-review' },
        ],
      },
    ],
  },
  books: {
    title: 'Books, Chapters & Collections',
    primaryLink: {
      label: 'Browse Books Catalog',
      to: '/books',
      description:
        'Monographs, edited volumes, handbooks, textbooks, book series, and curated collections.',
    },
    columns: [
      {
        heading: 'Book Portfolio',
        links: [
          { label: 'Books Catalog', to: '/books' },
          { label: 'Book Chapters', to: '/chapters' },
          { label: 'Book Series', to: '/series' },
          { label: 'Curated Collections', to: '/collections' },
          { label: 'Conference Proceedings', to: '/proceedings' },
        ],
      },
      {
        heading: 'Access & Ordering',
        links: [
          { label: 'Librarian & Institutional Hub', to: '/librarians' },
          { label: 'Institutional Access', to: '/institutions' },
          { label: 'Acquisition Cart (Demo)', to: '/cart' },
          { label: 'Saved Reading List', to: '/saved' },
        ],
      },
    ],
  },
  'open-access': {
    title: 'Open Access & Integrity',
    primaryLink: {
      label: 'Open Access Policy',
      to: '/open-access',
      description:
        'Gold, Diamond, and Green OA publishing models and CC BY 4.0 licensing.',
    },
    columns: [
      {
        heading: 'Open Research',
        links: [
          { label: 'Open Access Policy', to: '/open-access' },
          { label: 'APC Calculator & Waivers', to: '/apc' },
          { label: 'Publication Ethics', to: '/publication-ethics' },
          { label: 'Retraction Policy', to: '/policies/retraction' },
        ],
      },
      {
        heading: 'Licensing & Rights',
        links: [
          { label: 'Copyright & Self-Archiving', to: '/policies/copyright' },
          { label: 'Peer Review Policy', to: '/policies/peer-review' },
          { label: 'Permissions', to: '/permissions' },
        ],
      },
    ],
  },
  authors: {
    title: 'Authors, Editors & Reviewers',
    primaryLink: {
      label: 'For Authors Hub',
      to: '/authors',
      description:
        'Publishing journey, interactive journal matcher, APC estimator, and manuscript submission.',
    },
    columns: [
      {
        heading: 'Author Portal',
        links: [
          { label: 'For Authors Hub', to: '/authors' },
          { label: 'Submit Manuscript (10-Step)', to: '/submit' },
          { label: 'Submission Tracking', to: '/author/submissions' },
          { label: 'Submission Guidelines', to: '/authors/guidelines' },
        ],
      },
      {
        heading: 'Editorial & Policies',
        links: [
          { label: 'Open Access Options', to: '/open-access' },
          { label: 'APC & Waivers', to: '/apc' },
          { label: 'Editorial Board', to: '/editorial-board' },
          { label: 'For Editors & Societies', to: '/editors' },
          { label: 'For Reviewers', to: '/reviewers' },
        ],
      },
    ],
  },
  'publish-with-us': {
    title: 'Publish With Us — Book, Journal & Conference Proposals',
    primaryLink: {
      label: 'Submit a Publishing Proposal',
      to: '/submit-proposal',
      description:
        'Partner with Xilvora Ink to propose academic books, launch new journals, or publish peer-reviewed conference proceedings.',
    },
    columns: [
      {
        heading: 'Proposal Categories',
        links: [
          { label: 'Explore Publish With Us', to: '/publish-with-us' },
          { label: 'Propose a Book', to: '/publish-with-us/books' },
          { label: 'Propose a Journal', to: '/publish-with-us/journals' },
          { label: 'Conference Proceedings', to: '/publish-with-us/conference-proceedings' },
        ],
      },
      {
        heading: 'Guidelines, Tracking & Tools',
        links: [
          { label: 'Publishing Guidelines & Templates', to: '/publishing-guidelines' },
          { label: 'Proposal Tracking', to: '/proposal-tracking' },
          { label: 'Frequently Asked Questions', to: '/proposal-faq' },
          { label: 'Editorial Admin Workspace (Demo)', to: '/admin/proposals' },
        ],
      },
    ],
  },
  about: {
    title: 'About Xilvora Ink',
    primaryLink: {
      label: 'About Us & Heritage',
      to: '/about',
      description:
        'Scholarly publishing mission, leadership, COPE compliance, and UN SDG Publishers Compact.',
    },
    columns: [
      {
        heading: 'Publisher & Community',
        links: [
          { label: 'About Xilvora Ink', to: '/about' },
          { label: 'Open Access Policy', to: '/open-access' },
          { label: 'Insights & News', to: '/news' },
          { label: 'Academic Events', to: '/events' },
          { label: 'Careers', to: '/careers' },
        ],
      },
      {
        heading: 'Support & Policies',
        links: [
          { label: 'Contact Us', to: '/contact' },
          { label: 'Help Center & FAQ', to: '/faq' },
          { label: 'Privacy Policy', to: '/policies/privacy' },
          { label: 'Terms of Use', to: '/policies/terms' },
          { label: 'Site Map', to: '/sitemap' },
        ],
      },
    ],
  },
};

export function MegaMenu({
  activeCategory,
  onClose,
  anchorId,
}: MegaMenuProps) {
  const allSubjects = useSubjectsForNavigation();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const prevPathRef = useRef(`${location.pathname}${location.search}`);

  useEffect(() => {
    const nextPath = `${location.pathname}${location.search}`;
    if (prevPathRef.current !== nextPath) {
      prevPathRef.current = nextPath;
      if (activeCategory) {
        onClose();
      }
    }
  }, [location.pathname, location.search, activeCategory, onClose]);

  useEffect(() => {
    if (!activeCategory) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCategory, onClose]);

  if (!activeCategory) {
    return null;
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget) return;
    const headerRoot = containerRef.current?.closest('header');
    if (headerRoot && !headerRoot.contains(nextTarget)) {
      onClose();
    }
  };

  if (activeCategory === 'subjects') {
    return (
      <div
        ref={containerRef}
        id={anchorId}
        onBlur={handleBlur}
        className="border-t border-border bg-page shadow-ambient"
      >
        <div className="mx-auto max-w-container px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-olive">
                Subject Portals
              </p>
              <h2 className="font-sans text-lg font-bold text-ink">
                Browse Academic Disciplines
              </h2>
            </div>
            <Link
              to="/subjects"
              onClick={onClose}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-lime px-5 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
            >
              <span>All {allSubjects.length > 0 ? `${allSubjects.length} ` : ''}Subjects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5 md:grid-cols-3 lg:grid-cols-4">
            {allSubjects.map((subject) => (
              <li key={subject.slug}>
                <Link
                  to={`/subjects/${subject.slug}`}
                  onClick={onClose}
                  className="inline-flex min-h-[34px] items-center text-sm text-charcoal transition-colors hover:text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
                >
                  {subject.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  const config =
    MENU_DATA[activeCategory as Exclude<MegaMenuCategory, 'subjects'>] ??
    MENU_DATA.journals;

  return (
    <div
      ref={containerRef}
      id={anchorId}
      onBlur={handleBlur}
      className="border-t border-border bg-page shadow-ambient"
    >
      <div className="mx-auto max-w-container px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div className="rounded-card border border-border bg-surface p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-olive">
              {config.title}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {config.primaryLink.description}
            </p>
            <Link
              to={config.primaryLink.to}
              onClick={onClose}
              className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-lime px-5 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
            >
              <span>{config.primaryLink.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {config.columns.map((column) => (
            <div key={column.heading}>
              <h2 className="mb-3 border-b border-border pb-2 text-xs font-bold uppercase tracking-wider text-muted">
                {column.heading}
              </h2>
              <ul className="space-y-1">
                {column.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link
                      to={link.to}
                      onClick={onClose}
                      className="inline-flex min-h-[34px] items-center text-sm text-charcoal transition-colors hover:text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MegaMenu;
