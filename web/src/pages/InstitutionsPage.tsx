import { Link } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Database,
  Globe2,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';

const INSTITUTIONAL_TIERS = [
  {
    name: 'Research University Site License',
    audience: 'Universities & Polytechnics',
    summary:
      'Campus-wide simultaneous access across all 14 demonstration journals, monographs, and reference handbooks with zero DRM.',
    features: [
      'IP-range, Shibboleth, & OpenAthens federation',
      'Weekly UTF-8 MARC21 & KBART Phase II metadata',
      'Monthly COUNTER Release 5.1 (TR_J1 / TR_B1) usage exports',
    ],
  },
  {
    name: 'Transformative Read & Publish',
    audience: 'National Consortia & Libraries',
    summary:
      'Unified institutional agreement combining full collection reading access with automated CC BY 4.0 Open Access publishing for affiliated authors.',
    features: [
      'Automatic domain & ORCID author recognition',
      'Zero individual APC invoicing delays',
      'Dedicated institutional OA compliance dashboard',
    ],
    highlighted: true,
  },
  {
    name: 'Corporate & Government R&D',
    audience: 'Labs, Hospitals & Industry',
    summary:
      'Tailored engineering, AI safety, and biomedical informatics packages designed for multi-site research divisions.',
    features: [
      'Text and Data Mining (TDM) structured JSON/JATS XML feeds',
      'Private consortia token & SAML single sign-on',
      'Perpetual archival preservation via Portico & CLOCKSS (planned)',
    ],
  },
];

export function InstitutionsPage() {
  usePageSeo({
    title: 'Institutional Solutions & Academic Consortia',
    description:
      'Campus licensing, Transformative Read & Publish partnerships, Shibboleth SSO, and COUNTER R5.1 analytics for universities and research libraries.',
    canonicalPath: '/institutions',
    ogType: 'website',
  });

  return (
    <div>
      <PageHeader
        eyebrow="Universities, Libraries & Consortia"
        badge="Institutional Partnerships"
        title="Institutional Solutions"
        subtitle="Seamless multi-campus access, Read & Publish agreements, and interoperable discovery metadata for research institutions worldwide."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Librarians Hub', to: '/librarians' },
          { label: 'Institutions' },
        ]}
      >
        <Link
          to="/librarians"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          COUNTER & MARC21 Hub
        </Link>
        <Link
          to="/librarians#licensing-form"
          className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-sm font-medium text-ink hover:bg-lime-hover"
        >
          Request Institutional Quote
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Licensing Models */}
        <section aria-labelledby="inst-models-heading">
          <div className="mb-6 max-w-2xl">
            <h2 id="inst-models-heading" className="text-2xl font-bold text-ink">
              Flexible Access & Publishing Agreements
            </h2>
            <p className="mt-2 text-sm text-muted">
              Demonstration licensing frameworks structured around international library consortium norms.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {INSTITUTIONAL_TIERS.map((tier) => (
              <article
                key={tier.name}
                className={`ambient-card flex flex-col justify-between rounded-card border p-6 ${
                  tier.highlighted
                    ? 'border-ink bg-ink text-page'
                    : 'border-border bg-page text-ink'
                }`}
              >
                <div>
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${
                      tier.highlighted
                        ? 'bg-lime text-ink'
                        : 'bg-surface-soft text-charcoal'
                    }`}
                  >
                    {tier.audience}
                  </span>
                  <h3 className="mt-4 text-xl font-bold">{tier.name}</h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      tier.highlighted ? 'text-dark-muted' : 'text-charcoal'
                    }`}
                  >
                    {tier.summary}
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            tier.highlighted ? 'text-lime' : 'text-ink'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-current/15 pt-4">
                  <Link
                    to="/librarians#licensing-form"
                    className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      tier.highlighted
                        ? 'bg-lime text-ink hover:bg-lime-hover'
                        : 'border border-border bg-surface text-ink hover:border-ink'
                    }`}
                  >
                    Inquire About Agreement
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Technical Infrastructure Grid */}
        <section
          aria-labelledby="inst-infra-heading"
          className="rounded-card border border-border bg-surface p-6 sm:p-8"
        >
          <h2 id="inst-infra-heading" className="text-2xl font-bold text-ink">
            Infrastructure & Library Standards
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-card border border-border bg-page p-5">
              <KeyRound className="h-5 w-5 text-ink" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-ink">
                Shibboleth & OpenAthens
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Seamless WAYFless off-campus authentication integrated with institutional identity providers.
              </p>
            </div>
            <div className="rounded-card border border-border bg-page p-5">
              <BarChart3 className="h-5 w-5 text-ink" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-ink">
                COUNTER Release 5.1
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                SUSHI-compatible JSON/TSV reporting across journals, monographs, and open-access chapters.
              </p>
            </div>
            <div className="rounded-card border border-border bg-page p-5">
              <Database className="h-5 w-5 text-ink" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-ink">
                MARC21 & KBART Phase II
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Automated discovery synchronization for Ex Libris Alma, OCLC WorldCat, and EBSCO Knowledge Base.
              </p>
            </div>
            <div className="rounded-card border border-border bg-page p-5">
              <ShieldCheck className="h-5 w-5 text-ink" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-ink">
                Digital Preservation
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Long-term dark archiving targets (Portico / CLOCKSS compatibility) and JATS XML full-text structured files.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col gap-4 rounded-card border border-border bg-page p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink">
                Download Sample COUNTER, MARC21 & KBART Feeds
              </h2>
              <p className="mt-1 text-sm text-muted">
                Visit our Librarian & Institutional Hub to inspect live interactive usage charts and export real sample holdings files.
              </p>
            </div>
          </div>
          <Link
            to="/librarians"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-page hover:bg-charcoal"
          >
            <Globe2 className="h-4 w-4" aria-hidden="true" />
            <span>Open Librarian Hub</span>
          </Link>
        </section>
      </div>
    </div>
  );
}

export default InstitutionsPage;
