import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calculator, Info, Search } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeading } from '../components/common/SectionHeading';

const DEMO_PARTNER_INSTITUTIONS = [
  {
    name: 'Northbridge Institute of Technology (Demonstration Agreement)',
    country: 'United Kingdom',
    agreementType: 'Read & Publish Consortium Demo',
    coverage: '100% Demo OA Waiver Placeholder for Affiliated Corresponding Authors',
  },
  {
    name: 'Meridian Valley University (Demonstration Agreement)',
    country: 'Sweden',
    agreementType: 'Institutional Open Access Demo',
    coverage: '100% Demo OA Waiver Placeholder across Computer & Data Sciences',
  },
  {
    name: 'Cedarwood Medical Research Center (Demonstration Agreement)',
    country: 'Ghana',
    agreementType: 'Equity & Translational Health Demo',
    coverage: '100% Equity Waiver Placeholder across Clinical & Health Journals',
  },
  {
    name: 'Aurelia Polytechnic University (Demonstration Agreement)',
    country: 'Japan',
    agreementType: 'Engineering & Photonics Demo',
    coverage: '50% Partial Waiver Placeholder on Hybrid OA Tracks',
  },
  {
    name: 'Alderbrook School of Economics & Policy (Demonstration Agreement)',
    country: 'Spain / Canada',
    agreementType: 'Social Sciences & Governance Demo',
    coverage: '100% Sponsored Diamond/OA Demo Coverage',
  },
];

export function ApcPage() {
  const [allJournals] = useCatalogues('journals');
  usePageSeo({
    title: 'Article Processing Charges (APC) & Waivers (Demo)',
    description:
      'Demonstration APC tier placeholders, interactive sample waiver estimator, and institutional agreement lookup with zero invented commercial fee schedules.',
    canonicalPath: '/apc',
    ogType: 'website',
  });

  const baseId = useId();
  const [selectedJournalSlug, setSelectedJournalSlug] = useState(
    allJournals[0]?.slug ?? '',
  );
  const [scenario, setScenario] = useState<
    'standard' | 'institutional' | 'early-career' | 'equity'
  >('standard');
  const [institutionQuery, setInstitutionQuery] = useState('');

  const selectedJournal = useMemo(
    () => allJournals.find((j) => j.slug === selectedJournalSlug) ?? allJournals[0],
    [allJournals, selectedJournalSlug],
  );

  const estimatorResult = useMemo(() => {
    if (!selectedJournal) {
      return { waiver: '0%', status: 'Sample Tier Placeholder (Demo Only)' };
    }
    if (selectedJournal.accessModel === 'Subscription') {
      return {
        waiver: '100% (No APC Track)',
        status: 'Subscription Track — No Author APC Placeholder',
      };
    }
    switch (scenario) {
      case 'institutional':
        return {
          waiver: '100% Simulated Coverage',
          status: 'Covered via Demonstration Institutional Read & Publish Agreement',
        };
      case 'equity':
        return {
          waiver: '100% Simulated Equity Waiver',
          status: 'Eligible for Full Demonstration Equity Waiver',
        };
      case 'early-career':
        return {
          waiver: '50% Simulated Waiver',
          status: 'Eligible for Partial Early-Career Demonstration Waiver',
        };
      default:
        return {
          waiver: '0% (Standard Demo Tier)',
          status: selectedJournal.sampleApcTier,
        };
    }
  }, [selectedJournal, scenario]);

  const filteredInstitutions = useMemo(() => {
    const q = institutionQuery.trim().toLowerCase();
    if (!q) return DEMO_PARTNER_INSTITUTIONS;
    return DEMO_PARTNER_INSTITUTIONS.filter(
      (inst) =>
        inst.name.toLowerCase().includes(q) ||
        inst.country.toLowerCase().includes(q) ||
        inst.agreementType.toLowerCase().includes(q),
    );
  }, [institutionQuery]);

  return (
    <div>
      <PageHeader
        eyebrow="Open Access Funding"
        badge="Demo Only — No Live Fee Schedule"
        title="APC Tiers, Waivers & Institutional Agreements"
        subtitle="Transparent overview of demonstration open-access funding tiers, equity waiver scenarios, and institutional agreement placeholders."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Open Access', to: '/open-access' },
          { label: 'APC & Waivers' },
        ]}
      >
        <Link
          to="/open-access"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          Open Access Policy
        </Link>
        <Link
          to="/librarians"
          className="inline-flex min-h-[44px] items-center rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
        >
          Institutional Partnerships
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Strict R4 Integrity Banner */}
        <div className="flex items-start gap-3 rounded-card border border-primary/30 bg-lightBlue p-4 text-sm text-navy">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">
              Demonstration Pricing Integrity Policy
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink">
              Xilvora Ink does not fabricate commercial Article Processing Charge dollar amounts. All journals display{' '}
              <code>Sample Tier Placeholder (Demo Only — No Live Fee)</code>, and waiver simulations show percentage coverage scenarios only.
            </p>
          </div>
        </div>

        {/* Interactive Sample APC Waiver-Tier Estimator */}
        <section
          aria-labelledby="waiver-calc-heading"
          className="rounded-card border border-border bg-surface p-5 sm:p-7"
        >
          <h2
            id="waiver-calc-heading"
            className="flex items-center gap-2 font-serif text-xl font-bold text-navy sm:text-2xl"
          >
            <Calculator className="h-5 w-5 text-primary" aria-hidden="true" />
            <span>Interactive Sample APC Waiver Estimator (Demo)</span>
          </h2>
          <p className="mt-1 text-sm text-muted">
            Select a demonstration journal and funding scenario to preview simulated waiver coverage.
          </p>

          <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor={`${baseId}-journal`}
                  className="block text-sm font-semibold text-navy"
                >
                  Target Journal
                </label>
                <select
                  id={`${baseId}-journal`}
                  value={selectedJournalSlug}
                  onChange={(e) => setSelectedJournalSlug(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-editorial border border-border bg-white px-3 text-base text-ink"
                >
                  {allJournals.map((j) => (
                    <option key={j.slug} value={j.slug}>
                      {j.title} ({j.accessModel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-scenario`}
                  className="block text-sm font-semibold text-navy"
                >
                  Waiver / Institutional Scenario
                </label>
                <select
                  id={`${baseId}-scenario`}
                  value={scenario}
                  onChange={(e) =>
                    setScenario(
                      e.target.value as
                        | 'standard'
                        | 'institutional'
                        | 'early-career'
                        | 'equity',
                    )
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-editorial border border-border bg-white px-3 text-base text-ink"
                >
                  <option value="standard">Standard Submission (Demo)</option>
                  <option value="institutional">
                    Affiliated with Read & Publish Partner Institution
                  </option>
                  <option value="early-career">
                    Early-Career / Unfunded Researcher Request
                  </option>
                  <option value="equity">
                    Qualifying Equity Waiver Region
                  </option>
                </select>
              </div>
            </div>

            <div className="rounded-editorial border border-border bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Simulated Waiver Outcome (Demo Only)
              </p>
              <p className="mt-2 font-serif text-2xl font-bold text-primary">
                {estimatorResult.waiver}
              </p>
              <p className="mt-2 text-sm font-medium text-navy">
                {estimatorResult.status}
              </p>
              {selectedJournal && (
                <p className="mt-3 border-t border-border pt-3 text-xs text-muted">
                  Selected Journal Access Model:{' '}
                  <strong className="text-ink">
                    {selectedJournal.accessModel}
                  </strong>
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Responsive Journal Tier Placeholder Table */}
        <section aria-labelledby="apc-table-heading">
          <SectionHeading
            eyebrow="Journal Tier Overview"
            title="Journal Open Access & Sample Tier Table"
            description="Every journal entry uses explicit demonstration tier placeholders without invented fees."
            className="mb-6"
          />

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="apc-table-heading"
            className="scholarly-table-container rounded-card border border-border bg-page"
          >
            <table className="w-full text-left text-sm">
              <caption
                id="apc-table-heading"
                className="border-b border-border bg-surface px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-navy"
              >
                Xilvora Ink Journal APC Tier Placeholders (Demo Only — No Live Fee)
              </caption>
              <thead className="bg-surface text-xs font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Journal Title
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Access Model
                  </th>
                  <th scope="col" className="px-4 py-3">
                    License
                  </th>
                  <th scope="col" className="px-4 py-3">
                    APC Status (Demo)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {allJournals.map((journal) => (
                  <tr key={journal.id} className="hover:bg-surface/60">
                    <th scope="row" className="px-4 py-3 font-medium text-navy">
                      <Link
                        to={`/journals/${journal.slug}`}
                        className="hover:text-primary hover:underline"
                      >
                        {journal.title}
                      </Link>
                    </th>
                    <td data-label="Access Model" className="px-4 py-3">
                      {journal.accessModel}
                    </td>
                    <td data-label="License" className="px-4 py-3">
                      {journal.accessModel === 'Open Access'
                        ? 'CC BY 4.0'
                        : 'CC BY 4.0 (OA option)'}
                    </td>
                    <td
                      data-label="APC Status (Demo)"
                      className="px-4 py-3 font-mono text-xs text-muted"
                    >
                      {journal.sampleApcTier}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Institutional Agreement Lookup Placeholder */}
        <section aria-labelledby="inst-lookup-heading">
          <SectionHeading
            eyebrow="Read & Publish Demo"
            title="Institutional Agreement Lookup (Demonstration)"
            description="Search illustrative demonstration partner institutions to preview how consortium OA coverage is presented."
            className="mb-6"
          />

          <div className="rounded-card border border-border bg-page p-5">
            <label
              htmlFor={`${baseId}-inst-search`}
              className="block text-xs font-semibold uppercase tracking-wide text-navy"
            >
              Filter Demonstration Partner Institutions
            </label>
            <div className="relative mt-1.5 max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id={`${baseId}-inst-search`}
                type="search"
                value={institutionQuery}
                onChange={(e) => setInstitutionQuery(e.target.value)}
                placeholder="Search by institution name or country..."
                className="min-h-[44px] w-full rounded-editorial border border-border bg-page pl-9 pr-3 text-base text-ink"
              />
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {filteredInstitutions.map((inst) => (
                <article
                  key={inst.name}
                  className="rounded-editorial border border-border bg-surface p-4"
                >
                  <div className="flex items-start gap-2.5">
                    <Building2
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-serif text-base font-bold text-navy">
                        {inst.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-primary">
                        {inst.country} · {inst.agreementType}
                      </p>
                      <p className="mt-1.5 text-xs text-ink">{inst.coverage}</p>
                    </div>
                  </div>
                </article>
              ))}
              {filteredInstitutions.length === 0 && (
                <p className="text-sm text-muted">
                  No demonstration partner institutions matched &ldquo;{institutionQuery}&rdquo;.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ApcPage;
