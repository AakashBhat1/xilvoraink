import { Cookie } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandWordmark } from '../common/EditorialMedia';
import { PersonalForm } from '../account/PersonalForm';
import { NewsletterForm } from '../forms/NewsletterForm';

export interface GlobalFooterProps {
  onOpenCookiePreferences: () => void;
}

const FOOTER_COLUMNS: {
  heading: string;
  links: { label: string; to: string }[];
}[] = [
  {
    heading: 'Publish',
    links: [
      { label: 'Publish With Us', to: '/publish-with-us' },
      { label: 'Propose a Book', to: '/publish-with-us/books' },
      { label: 'Propose a Journal', to: '/publish-with-us/journals' },
      { label: 'Conference Proceedings', to: '/publish-with-us/conference-proceedings' },
      { label: 'Books Catalog', to: '/books' },
      { label: 'Journals Directory', to: '/journals' },
      { label: 'Open Access', to: '/open-access' },
    ],
  },
  {
    heading: 'Community',
    links: [
      { label: 'For Authors', to: '/authors' },
      { label: 'Submit Manuscript', to: '/submit' },
      { label: 'For Librarians', to: '/librarians' },
      { label: 'Institutional Access', to: '/institutions' },
      { label: 'For Editors & Societies', to: '/editors' },
      { label: 'For Reviewers', to: '/reviewers' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Insights & News', to: '/news' },
      { label: 'Academic Events', to: '/events' },
      { label: 'Careers', to: '/careers' },
      { label: 'Press', to: '/press' },
      { label: 'Site Map', to: '/sitemap' },
    ],
  },
  {
    heading: 'Support',
    links: [
      { label: 'Help Center', to: '/help' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Permissions', to: '/permissions' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'Submission Tracker', to: '/author/submissions' },
      { label: 'Saved Library', to: '/saved' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy Policy', to: '/policies/privacy' },
      { label: 'Terms of Use', to: '/policies/terms' },
      { label: 'Retraction Policy', to: '/policies/retraction' },
      { label: 'Copyright Policy', to: '/policies/copyright' },
      { label: 'Peer Review Policy', to: '/policies/peer-review' },
      { label: 'Accessibility', to: '/accessibility' },
    ],
  },
];

const DEMO_STANDARDS_BADGES = ['COPE', 'DOAJ', 'CrossRef', 'ORCID', 'Scopus'];

export function GlobalFooter({ onOpenCookiePreferences }: GlobalFooterProps) {
  return (
    <footer className="border-t border-border bg-dark-band text-white">
      <div className="mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-8">
        {/* Top Row: Brand Wordmark + Pill Newsletter Signup (Stitch Home Layout) */}
        <div className="flex flex-col items-start justify-between gap-8 border-b border-charcoal pb-12 lg:flex-row lg:items-center">
          <div>
            <Link to="/" className="inline-flex items-center">
              <BrandWordmark variant="light" />
            </Link>
            <p className="mt-2 text-sm text-dark-muted">
              Knowledge, published beautifully.
            </p>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-dark-muted/85">
              The catalogue still shows sample DOIs (10.0000/demo.*), ISSNs, ISBNs and
              metrics. Manuscript submissions are a preview and are not sent yet.
            </p>
          </div>

          <div className="w-full max-w-md">
            <PersonalForm>
              <NewsletterForm variant="footer" />
            </PersonalForm>
          </div>
        </div>

        {/* 5 Structured Link Columns */}
        <div className="grid grid-cols-2 gap-8 py-12 text-xs md:grid-cols-5">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.heading} className="space-y-3">
              <h2 className="text-sm font-bold text-white">{column.heading}</h2>
              <ul className="space-y-2 text-dark-muted">
                {column.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link
                      to={link.to}
                      className="inline-flex min-h-[28px] items-center transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                {column.heading === 'Legal' && (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenCookiePreferences}
                      className="inline-flex min-h-[28px] items-center gap-1.5 text-left font-medium text-lime transition-colors hover:underline"
                    >
                      <Cookie className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Cookie Settings</span>
                    </button>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Copyright & Standards Badges */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-charcoal pt-8 text-xs text-dark-muted md:flex-row">
          <p>
            © {new Date().getFullYear()} Xilvora Ink. Knowledge, published
            beautifully.
          </p>
          <div
            className="flex flex-wrap items-center gap-2.5"
            aria-label="Demonstration publishing standards alignment"
          >
            {DEMO_STANDARDS_BADGES.map((badge) => (
              <span
                key={badge}
                className="rounded border border-charcoal px-2.5 py-1 text-[11px] font-medium text-dark-muted"
              >
                {badge} (Demo)
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default GlobalFooter;
