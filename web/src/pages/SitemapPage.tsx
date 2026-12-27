import { Link } from 'react-router-dom';
import { useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';

interface SitemapGroup {
  title: string;
  links: { label: string; to: string }[];
}

const CORE_GROUPS: SitemapGroup[] = [
  {
    title: 'Discovery & Publishing Catalog',
    links: [
      { label: 'Home — Xilvora Ink', to: '/' },
      { label: 'Unified Platform Search', to: '/search' },
      { label: 'Journals Directory (A–Z)', to: '/journals' },
      { label: 'Peer-Reviewed Articles', to: '/articles' },
      { label: 'Books & Monographs Catalog', to: '/books' },
      { label: 'Book Series Index', to: '/series' },
      { label: 'Book Chapters', to: '/chapters' },
      { label: 'Conference Proceedings', to: '/proceedings' },
      { label: 'Subject Disciplines', to: '/subjects' },
      { label: 'Curated Collections', to: '/collections' },
      { label: 'Special Issues', to: '/special-issues' },
      { label: 'Calls for Papers', to: '/call-for-papers' },
    ],
  },
  {
    title: 'Authors, Reviewers & Editors',
    links: [
      { label: 'For Authors Hub & Journal Matcher', to: '/authors' },
      { label: 'Publish With Us — Proposal Portal', to: '/publish-with-us' },
      { label: 'Submit a Publishing Proposal', to: '/submit-proposal' },
      { label: 'Propose a Book', to: '/submit-proposal/book' },
      { label: 'Propose a Journal Launch', to: '/submit-proposal/journal' },
      { label: 'Propose Conference Proceedings', to: '/submit-proposal/conference' },
      { label: 'Publishing Guidelines & Templates', to: '/publishing-guidelines' },
      { label: 'Proposal Tracking Portal', to: '/proposal-tracking' },
      { label: 'Proposals FAQ', to: '/proposal-faq' },
      { label: 'Editorial Proposals Admin (Demo)', to: '/admin/proposals' },
      { label: 'Author Submission Guidelines', to: '/authors/guidelines' },
      { label: '10-Step Manuscript Submission Portal', to: '/submit' },
      { label: 'Manuscript Submissions Tracker', to: '/author/submissions' },
      { label: 'Open Access & APC Waivers', to: '/open-access' },
      { label: 'Article Processing Charges (APC)', to: '/apc' },
      { label: 'Peer Review Model & Standards', to: '/peer-review' },
      { label: 'Editors Portal', to: '/editors' },
      { label: 'Reviewers Portal', to: '/reviewers' },
      { label: 'Platform Editorial Board', to: '/editorial-board' },
    ],
  },
  {
    title: 'Institutions, Account & Storefront',
    links: [
      { label: 'Librarian & Institutional Hub', to: '/librarians' },
      { label: 'Institutional Solutions & Consortia', to: '/institutions' },
      { label: 'Sign In / Create Account (Demo)', to: '/login' },
      { label: 'My Account & Saved Library', to: '/account' },
      { label: 'Shopping Cart', to: '/cart' },
      { label: 'Demo Checkout', to: '/checkout' },
      { label: 'Publishing Ethics Charter', to: '/publication-ethics' },
      { label: 'About Xilvora Ink', to: '/about' },
      { label: 'News & Announcements', to: '/news' },
      { label: 'Academic Events & Symposia', to: '/events' },
    ],
  },
  {
    title: 'Policies, Help & Governance',
    links: [
      { label: 'Privacy Policy (Client-Side Demo)', to: '/policies/privacy' },
      { label: 'Terms of Use', to: '/policies/terms' },
      { label: 'Cookie Preferences Policy', to: '/policies/cookies' },
      { label: 'Retraction & Correction Policy', to: '/policies/retraction' },
      { label: 'Copyright & Licensing', to: '/policies/copyright' },
      { label: 'Peer Review Policy', to: '/policies/peer-review' },
      { label: 'Frequently Asked Questions', to: '/faq' },
      { label: 'Help Desk & Documentation', to: '/help' },
      { label: 'Contact Xilvora Ink', to: '/contact' },
      { label: 'Careers', to: '/careers' },
      { label: 'Accessibility Statement', to: '/accessibility' },
    ],
  },
];

export function SitemapPage() {
  const [allArticles, allBooks, allJournals, allSubjects] = useCatalogues('articles', 'books', 'journals', 'subjects');
  usePageSeo({
    title: 'Platform Sitemap — Xilvora Ink',
    description:
      'Complete directory of Xilvora Ink pages, journals, subjects, sample articles, books, policies, and author services.',
    canonicalPath: '/sitemap',
    ogType: 'website',
  });

  return (
    <div>
      <PageHeader
        eyebrow="Navigation Index"
        badge="All Platform Routes"
        title="Platform Sitemap"
        subtitle="Structured directory across every page, journal, sample book, discipline portal, and policy document on Xilvora Ink."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Sitemap' },
        ]}
      />

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {CORE_GROUPS.map((group) => (
            <div
              key={group.title}
              className="rounded-card border border-border bg-page p-5"
            >
              <h2 className="border-b border-border pb-2.5 text-sm font-bold uppercase tracking-wide text-ink">
                {group.title}
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {group.links.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-charcoal hover:text-ink hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="grid gap-8 lg:grid-cols-3">
          <div className="rounded-card border border-border bg-surface p-6">
            <h2 className="text-base font-bold text-ink">
              Subject Disciplines ({allSubjects.length})
            </h2>
            <ul className="mt-3 columns-2 gap-4 space-y-1.5 text-xs">
              {allSubjects.map((subj) => (
                <li key={subj.slug}>
                  <Link
                    to={`/subjects/${subj.slug}`}
                    className="text-charcoal hover:text-ink hover:underline"
                  >
                    {subj.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-card border border-border bg-surface p-6">
            <h2 className="text-base font-bold text-ink">
              Demonstration Journals ({allJournals.length})
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs">
              {allJournals.map((j) => (
                <li key={j.slug}>
                  <Link
                    to={`/journals/${j.slug}`}
                    className="text-charcoal hover:text-ink hover:underline"
                  >
                    {j.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-card border border-border bg-surface p-6">
            <h2 className="text-base font-bold text-ink">
              Sample Books ({allBooks.length}) &amp; Featured Articles
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs">
              {allBooks.slice(0, 6).map((b) => (
                <li key={b.slug}>
                  <Link
                    to={`/books/${b.slug}`}
                    className="text-charcoal hover:text-ink hover:underline"
                  >
                    {b.title}
                  </Link>
                </li>
              ))}
              {allArticles.slice(0, 4).map((a) => (
                <li key={a.slug}>
                  <Link
                    to={`/articles/${a.slug}`}
                    className="text-charcoal hover:text-ink hover:underline"
                  >
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}

export default SitemapPage;
