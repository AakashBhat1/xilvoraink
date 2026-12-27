import { Link } from 'react-router-dom';
import { CheckCircle2, Globe2, Info, LockOpen, Scale } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeading } from '../components/common/SectionHeading';

export function OpenAccessPage() {
  const [allArticles, allBooks, allJournals] = useCatalogues('articles', 'books', 'journals');
  usePageSeo({
    title: 'Open Access Policy & CC BY 4.0 Licensing',
    description:
      'Explore Gold, Diamond, and Green Open Access publishing models, CC BY 4.0 licensing, zero-embargo archiving, and demonstration funder compliance at Xilvora Ink.',
    canonicalPath: '/open-access',
    ogType: 'website',
  });

  const oaJournalsCount = allJournals.filter(
    (j) => j.accessModel === 'Open Access',
  ).length;
  const oaArticlesCount = allArticles.filter(
    (a) => a.accessModel === 'Open Access',
  ).length;
  const oaBooksCount = allBooks.filter(
    (b) => b.accessModel === 'Open Access',
  ).length;

  return (
    <div>
      <PageHeader
        eyebrow="Open Research Policy"
        badge="CC BY 4.0 · Zero Embargo (Demo)"
        title="Open Access Publishing & Licensing"
        subtitle="Making peer-reviewed scholarship immediately readable, reusable, and machine-discoverable while preserving full author copyright."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Open Access' },
        ]}
      >
        <Link
          to="/apc"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          APC & Waivers (Demo)
        </Link>
        <Link
          to="/articles"
          className="inline-flex min-h-[44px] items-center rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
        >
          Browse OA Catalog
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* OA Catalog Scope */}
        <section
          aria-label="Open Access Demonstration Catalog Scope"
          className="grid gap-4 rounded-card border border-border bg-surface p-5 sm:grid-cols-3"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Full Open Access Journals
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-navy">
              {oaJournalsCount} of {allJournals.length}
            </p>
            <p className="text-xs text-muted">Demonstration Catalog Scope</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Open Access Articles
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-navy">
              {oaArticlesCount} of {allArticles.length}
            </p>
            <p className="text-xs text-muted">Immediate CC BY 4.0 Access</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Open Access Books
            </p>
            <p className="mt-1 font-serif text-2xl font-bold text-navy">
              {oaBooksCount} of {allBooks.length}
            </p>
            <p className="text-xs text-muted">Monographs & Handbooks</p>
          </div>
        </section>

        {/* Gold, Diamond, and Green OA Models Table */}
        <section aria-labelledby="oa-models-heading">
          <SectionHeading
            eyebrow="Publishing Pathways"
            title="Gold, Diamond & Green Open Access Models"
            description="Xilvora Ink models three transparent open dissemination tracks across its demonstration journals and monographs."
            className="mb-6"
          />

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="oa-models-heading"
            className="scholarly-table-container rounded-card border border-border bg-page"
          >
            <table className="w-full text-left text-sm">
              <caption
                id="oa-models-heading"
                className="border-b border-border bg-surface px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-navy"
              >
                Open Access Pathways Comparison (Demonstration Policy Overview)
              </caption>
              <thead className="bg-surface text-xs font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    OA Model
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Version & Embargo
                  </th>
                  <th scope="col" className="px-4 py-3">
                    License & Copyright
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Funding / APC Placeholder
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <th
                    scope="row"
                    className="px-4 py-3.5 font-serif font-bold text-navy"
                  >
                    Gold Open Access
                  </th>
                  <td data-label="Version & Embargo" className="px-4 py-3.5">
                    Version of Record immediately free upon publication (0-month embargo)
                  </td>
                  <td data-label="License & Copyright" className="px-4 py-3.5">
                    CC BY 4.0; authors retain copyright
                  </td>
                  <td data-label="Funding / APC Placeholder" className="px-4 py-3.5">
                    Sample Tier Placeholder (Demo Only) or Institutional Agreement / Waiver
                  </td>
                </tr>
                <tr>
                  <th
                    scope="row"
                    className="px-4 py-3.5 font-serif font-bold text-navy"
                  >
                    Diamond Open Access
                  </th>
                  <td data-label="Version & Embargo" className="px-4 py-3.5">
                    Version of Record immediately open to all readers worldwide
                  </td>
                  <td data-label="License & Copyright" className="px-4 py-3.5">
                    CC BY 4.0; authors retain copyright
                  </td>
                  <td data-label="Funding / APC Placeholder" className="px-4 py-3.5">
                    Society / institutional sponsorship placeholder; zero author-facing fee
                  </td>
                </tr>
                <tr>
                  <th
                    scope="row"
                    className="px-4 py-3.5 font-serif font-bold text-navy"
                  >
                    Green Open Access (Self-Archiving)
                  </th>
                  <td data-label="Version & Embargo" className="px-4 py-3.5">
                    Author Accepted Manuscript (AAM) eligible for repository deposit upon acceptance
                  </td>
                  <td data-label="License & Copyright" className="px-4 py-3.5">
                    CC BY 4.0 for AAM deposit in institutional or disciplinary repositories
                  </td>
                  <td data-label="Funding / APC Placeholder" className="px-4 py-3.5">
                    No publication fee for repository self-archiving
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* CC BY 4.0 & Funder Compliance */}
        <section className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-card border border-border bg-page p-5 sm:p-6">
            <div className="flex items-center gap-2 text-primary">
              <Scale className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wide">
                Creative Commons Attribution
              </span>
            </div>
            <h2 className="mt-2 font-serif text-xl font-bold text-navy">
              CC BY 4.0 Licensing & Reuse Rights
            </h2>
            <p className="mt-2.5 font-editorial text-base leading-relaxed text-ink">
              Under <strong>Creative Commons Attribution 4.0 International (CC BY 4.0)</strong>, readers, educators, and text-and-data-mining pipelines may copy, redistribute, translate, and build upon published works in any medium—provided appropriate credit is given to the authors, a link to the license is included, and any adaptations are indicated.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-ink">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>Authors retain full intellectual property copyright.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>Classroom coursepacks and translation derivatives permitted with attribution.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>Machine-readable license metadata embedded alongside Sample DOIs.</span>
              </li>
            </ul>
          </article>

          <article className="rounded-card border border-border bg-page p-5 sm:p-6">
            <div className="flex items-center gap-2 text-primary">
              <Globe2 className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wide">
                Funder Compliance (Demonstration Overview)
              </span>
            </div>
            <h2 className="mt-2 font-serif text-xl font-bold text-navy">
              Alignment with Open Science Mandates
            </h2>
            <p className="mt-2.5 font-editorial text-base leading-relaxed text-ink">
              Xilvora Ink’s demonstration open-access workflows illustrate how scholarly venues support public funder open-science expectations—including zero-embargo repository rights retention, open data/artifact manifests, and transparent waiver policies.
            </p>
            <div className="mt-4 flex items-start gap-2 rounded-editorial border border-primary/25 bg-lightBlue p-3.5 text-xs text-navy">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <p>
                <strong>Demonstration Note:</strong> Funder compliance and indexing references on this prototype are illustrative only and do not represent live certification or third-party registry membership.
              </p>
            </div>
          </article>
        </section>

        {/* Catalog Discovery Links */}
        <section
          aria-label="Explore Open Access Content"
          className="flex flex-col items-start justify-between gap-4 rounded-card border border-border bg-surface p-6 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <LockOpen
              className="mt-0.5 h-6 w-6 shrink-0 text-success"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-serif text-lg font-bold text-navy">
                Explore Open Access Publications
              </h2>
              <p className="mt-1 text-sm text-muted">
                Filter journals, peer-reviewed articles, monographs, and conference proceedings by Open Access availability.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/journals"
              className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
            >
              OA Journals
            </Link>
            <Link
              to="/books"
              className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
            >
              OA Books
            </Link>
            <Link
              to="/apc"
              className="inline-flex min-h-[44px] items-center rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
            >
              View Waiver Policy
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default OpenAccessPage;
