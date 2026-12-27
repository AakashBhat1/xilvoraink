import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlignLeft,
  ArrowRight,
  BookOpen,
  Copyright,
  FileCheck,
  LockOpen,
  Megaphone,
  PenLine,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { Accordion } from '../components/common/Accordion';
import { PageTransition } from '../components/common/MotionPrimitives';

export function AuthorsHubPage() {
  const [allJournals, allFaqs] = useCatalogues('journals', 'faqs');
  usePageSeo({
    title: 'For Authors — Publishing Journey, Journal Matcher & APC Calculator | Xilvora Ink',
    description:
      'Prepare and submit your manuscript with confidence. Explore our 5-step publishing journey, guidelines, journal matcher, and demonstration APC calculator.',
    canonicalPath: '/authors',
  });

  const [manuscriptTitle, setManuscriptTitle] = useState('');
  const [abstractKeywords, setAbstractKeywords] = useState('');
  const [submittedMatchQuery, setSubmittedMatchQuery] = useState('');

  const [funderOption, setFunderOption] = useState<
    'none' | 'transformative' | 'nih' | 'society'
  >('none');
  const [countryOption, setCountryOption] = useState<
    'high' | 'upper_mid' | 'lower_mid' | 'low'
  >('high');

  const matchedJournals = useMemo(() => {
    const tokens = `${submittedMatchQuery} ${abstractKeywords}`
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 2);

    if (tokens.length === 0) {
      return allJournals.slice(0, 3).map((j, idx) => ({
        journal: j,
        scoreLabel: `${96 - idx * 5}% Match (Demo)`,
      }));
    }

    return [...allJournals]
      .map((j) => {
        const haystack = `${j.title} ${j.description} ${j.aimsAndScope.join(' ')} ${j.subjectSlugs.join(' ')}`.toLowerCase();
        const hits = tokens.filter((t) => haystack.includes(t)).length;
        return { journal: j, hits };
      })
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 3)
      .map((entry, idx) => ({
        journal: entry.journal,
        scoreLabel: `${Math.max(76, 96 - idx * 6)}% Match (Demo)`,
      }));
  }, [submittedMatchQuery, abstractKeywords, allJournals]);

  const apcEstimate = useMemo(() => {
    const baseSample = 2450;
    if (funderOption === 'transformative' || countryOption === 'low') {
      return {
        amount: '$0 (Demo)',
        badge: '100% Covered',
        note:
          funderOption === 'transformative'
            ? 'Covered under institutional Read & Publish agreement (demonstration calculation).'
            : 'Eligible for Research4Life / low-income country full waiver (demonstration).',
      };
    }

    let fee = baseSample;
    let badge = 'Sample Rate (Demo)';

    if (countryOption === 'lower_mid') {
      fee *= 0.5;
      badge = '50% Country Waiver';
    } else if (countryOption === 'upper_mid') {
      fee *= 0.75;
      badge = '25% Country Waiver';
    }

    if (funderOption === 'society') {
      fee *= 0.8;
      badge = 'Society Discount';
    } else if (funderOption === 'nih') {
      badge = 'Funder Compliant';
    }

    return {
      amount: `$${Math.round(fee).toLocaleString()} (Demo)`,
      badge,
      note: 'Illustrative demonstration calculation only — no live billing or real APC quote.',
    };
  }, [funderOption, countryOption]);

  const handleMatcherSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmittedMatchQuery(manuscriptTitle.trim());
  };

  return (
    <PageTransition>
      {/* Hero Section + 5-Step Process Stepper (Stitch for_authors_submit_manuscript_1) */}
      <section className="bg-page pb-16 pt-12 lg:pt-14">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5">
              <span className="h-2 w-2 rounded-full bg-lime" aria-hidden="true" />
              <span className="text-xs font-medium text-ink">
                Author &amp; Editor Hub
              </span>
            </div>

            <h1 className="mb-6 font-sans text-[36px] font-bold leading-[42px] tracking-[-0.02em] text-ink sm:text-[56px] sm:leading-[64px]">
              Publish your research with{' '}
              <span className="inline-block rounded-lg bg-lime px-3 py-0.5 text-ink">
                confidence
              </span>
            </h1>

            <p className="mb-12 max-w-2xl text-lg leading-7 text-muted">
              From initial manuscript preparation to global open-access
              dissemination, our editorial teams partner with you at every stage
              of the scholarly publishing lifecycle.
            </p>
          </div>

          <div className="rounded-card border border-border bg-surface p-6 md:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-ink">
                The Publishing Journey
              </h2>
              <span className="text-xs font-medium text-muted">
                Simulated average first decision: 21–28 days
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
              {[
                {
                  step: 1,
                  icon: PenLine,
                  title: '1. Prepare',
                  desc: 'Format manuscript, figures, and data availability statement.',
                  active: true,
                },
                {
                  step: 2,
                  icon: Upload,
                  title: '2. Submit',
                  desc: 'Upload files via our 10-step portal and suggest referees.',
                },
                {
                  step: 3,
                  icon: FileCheck,
                  title: '3. Peer Review',
                  desc: 'Rigorous evaluation by subject-matter experts.',
                },
                {
                  step: 4,
                  icon: BookOpen,
                  title: '4. Production',
                  desc: 'Copyediting, XML typesetting, and sample DOI assignment.',
                },
                {
                  step: 5,
                  icon: Megaphone,
                  title: '5. Publish & Promote',
                  desc: 'Global indexing alignment and impact analytics.',
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-card border border-border bg-page p-5 shadow-ambient"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                        s.active
                          ? 'bg-lime text-ink'
                          : 'bg-ink text-white'
                      }`}
                    >
                      {s.step}
                    </span>
                    <s.icon className="h-5 w-5 text-muted" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-ink">{s.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4 Guideline Cards */}
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted">
                Author Resources
              </span>
              <h2 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">
                Submission Guidelines
              </h2>
            </div>
            <Link
              to="/authors/guidelines"
              className="text-sm font-bold text-ink underline decoration-lime decoration-2 underline-offset-4 hover:text-olive"
            >
              Read full Author Guidelines →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: AlignLeft,
                title: 'Formatting',
                desc: 'LaTeX and Word instructions, reference styles, figure standards, and structured abstracts.',
                label: 'View formatting guide',
                to: '/authors/guidelines',
              },
              {
                icon: ShieldCheck,
                title: 'Ethics & Integrity',
                desc: 'COPE-aligned authorship criteria, plagiarism checks, conflicts of interest, and AI disclosure.',
                label: 'Read ethics policy',
                to: '/publication-ethics',
              },
              {
                icon: LockOpen,
                title: 'Open Access Options',
                desc: 'Gold and Green OA pathways, institutional agreements, and funder compliance.',
                label: 'Explore OA routes',
                to: '/open-access',
              },
              {
                icon: Copyright,
                title: 'Copyright & Licensing',
                desc: 'Retain copyright with CC BY 4.0 licenses and transparent self-archiving rules.',
                label: 'Licensing guide',
                to: '/policies/copyright',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-card border border-border bg-page p-6 shadow-ambient"
              >
                <div>
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface">
                    <card.icon className="h-5 w-5 text-ink" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-ink">
                    {card.title}
                  </h3>
                  <p className="mb-6 text-sm leading-relaxed text-muted">
                    {card.desc}
                  </p>
                </div>
                <Link
                  to={card.to}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
                >
                  <span>{card.label}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Journal Matcher + APC Calculator Grid */}
      <section className="bg-page py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left 7 Cols: Journal Matcher */}
            <div className="rounded-card border border-border bg-page p-6 shadow-ambient md:p-8 lg:col-span-7">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-muted">
                  Journal Matcher
                </span>
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink">
                  Scope Helper (Demo)
                </span>
              </div>
              <h2 className="mb-2 text-2xl font-bold text-ink">
                Find the right journal
              </h2>
              <p className="mb-6 text-sm text-muted">
                Enter your working title and keywords to match your manuscript
                with Xilvora Ink demonstration journals.
              </p>

              <form onSubmit={handleMatcherSubmit} className="mb-8 space-y-4">
                <div>
                  <label
                    htmlFor="matcher-title"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Manuscript Title
                  </label>
                  <input
                    id="matcher-title"
                    type="text"
                    value={manuscriptTitle}
                    onChange={(e) => setManuscriptTitle(e.target.value)}
                    placeholder="e.g., Quantum Error Correction in Photonic Lattices"
                    className="min-h-[44px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
                  />
                </div>
                <div>
                  <label
                    htmlFor="matcher-abstract"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Abstract or Keywords
                  </label>
                  <textarea
                    id="matcher-abstract"
                    rows={3}
                    value={abstractKeywords}
                    onChange={(e) => setAbstractKeywords(e.target.value)}
                    placeholder="Paste your abstract or key research themes..."
                    className="w-full rounded-card border border-border bg-page p-4 text-sm text-ink focus:border-ink"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-lime px-7 text-sm font-bold text-ink hover:bg-lime-hover"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Match Journals</span>
                </button>
              </form>

              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink">
                    {submittedMatchQuery
                      ? `Top Matches for "${submittedMatchQuery.slice(0, 32)}"`
                      : 'Recommended Matches'}
                  </h3>
                  <span className="text-xs text-muted">
                    Sorted by scope relevance
                  </span>
                </div>
                <div className="space-y-3">
                  {matchedJournals.map(({ journal, scoreLabel }) => (
                    <div
                      key={journal.id}
                      className="flex flex-col justify-between gap-4 rounded-card border border-border bg-surface p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="mb-1 flex items-center gap-2">
                          <span className="rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-bold text-ink">
                            {scoreLabel}
                          </span>
                          <span className="text-xs text-muted">
                            {journal.accessModel}
                          </span>
                        </div>
                        <h4 className="font-editorial text-lg font-medium text-ink">
                          <Link
                            to={`/journals/${journal.slug}`}
                            className="hover:underline decoration-lime decoration-2"
                          >
                            {journal.title}
                          </Link>
                        </h4>
                        <p className="mt-1 text-xs text-muted">
                          First decision: {journal.metrics.firstDecisionDays} days (Demo) ·{' '}
                          {journal.metrics.acceptanceRateLabel}
                        </p>
                      </div>
                      <Link
                        to={`/submit?journal=${journal.slug}`}
                        className="inline-flex shrink-0 items-center justify-center rounded-full border border-ink px-5 py-2 text-xs font-bold text-ink hover:bg-page"
                      >
                        Submit here
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: APC Calculator */}
            <div
              id="apc-calculator"
              className="rounded-card border border-border bg-page p-6 shadow-ambient md:p-8 lg:col-span-5"
            >
              <span className="text-xs font-medium text-muted">
                Transparent Demonstration Pricing
              </span>
              <h2 className="mb-2 mt-1 text-2xl font-bold text-ink">
                APC Calculator (Demo)
              </h2>
              <p className="mb-6 text-sm text-muted">
                Estimate a sample Article Processing Charge based on funding
                eligibility and author country.
              </p>

              <div className="mb-6 space-y-4">
                <div>
                  <label
                    htmlFor="funder-select"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Funder / Institutional Agreement
                  </label>
                  <select
                    id="funder-select"
                    value={funderOption}
                    onChange={(e) =>
                      setFunderOption(
                        e.target.value as
                          | 'none'
                          | 'transformative'
                          | 'nih'
                          | 'society',
                      )
                    }
                    className="min-h-[44px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                  >
                    <option value="none">No institutional agreement (Standard)</option>
                    <option value="transformative">
                      Transformative Agreement (100% Covered)
                    </option>
                    <option value="nih">NIH / Wellcome / Horizon Europe</option>
                    <option value="society">
                      Partner Society Member (20% Discount)
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="country-select"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Corresponding Author Country
                  </label>
                  <select
                    id="country-select"
                    value={countryOption}
                    onChange={(e) =>
                      setCountryOption(
                        e.target.value as
                          | 'high'
                          | 'upper_mid'
                          | 'lower_mid'
                          | 'low',
                      )
                    }
                    className="min-h-[44px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                  >
                    <option value="high">
                      United States / UK / EU / High-Income
                    </option>
                    <option value="upper_mid">
                      Upper-Middle Income (25% Waiver)
                    </option>
                    <option value="lower_mid">
                      Lower-Middle Income (50% Waiver)
                    </option>
                    <option value="low">
                      Low-Income / Research4Life (100% Waiver)
                    </option>
                  </select>
                </div>
              </div>

              <div className="mb-6 rounded-card border border-border bg-surface p-6">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">
                    Estimated Sample APC
                  </span>
                  <span className="rounded-full bg-lime px-3 py-0.5 text-xs font-bold text-ink">
                    {apcEstimate.badge}
                  </span>
                </div>
                <div className="text-3xl font-bold text-ink">
                  {apcEstimate.amount}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {apcEstimate.note}
                </p>
              </div>

              <Link
                to="/apc"
                className="inline-flex min-h-[42px] w-full items-center justify-center rounded-full border border-ink px-6 text-sm font-bold text-ink hover:bg-surface"
              >
                Explore full APC &amp; Waiver Policy
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <span className="text-xs font-medium text-muted">
              Common Questions
            </span>
            <h2 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>

          <Accordion
            defaultOpenIds={['faq-1']}
            items={allFaqs.slice(0, 4).map((f) => ({
              id: f.id,
              title: f.title,
              content: f.content,
            }))}
          />
        </div>
      </section>

      {/* Final Start Submission Banner */}
      <section className="bg-page py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-8 rounded-card bg-dark-band p-10 text-white md:flex-row md:p-14">
            <div className="max-w-xl text-center md:text-left">
              <h2 className="mb-3 text-3xl font-bold text-white sm:text-4xl">
                Ready to share your work?
              </h2>
              <p className="text-base text-dark-muted">
                Launch our 10-step manuscript submission portal or track existing
                demonstration submissions in your Submission Tracker.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lime px-8 py-3 text-sm font-bold text-ink hover:bg-lime-hover"
              >
                <span>Start submission</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/author/submissions"
                className="inline-flex min-h-[44px] items-center rounded-full border border-white px-6 py-3 text-sm font-bold text-white hover:bg-dark-surface"
              >
                Track Submissions
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default AuthorsHubPage;
