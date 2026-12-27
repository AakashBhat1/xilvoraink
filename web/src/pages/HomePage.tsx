import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bolt,
  CheckCircle2,
  Globe,
  Library,
  LockOpen,
  Network,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useCatalogueStats, useCatalogues } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { BookCoverSvg } from '../components/common/EditorialMedia';
import { PageTransition, SectionReveal } from '../components/common/MotionPrimitives';
import { BookCard } from '../components/scholarly/BookCard';
import { JournalCard } from '../components/scholarly/JournalCard';
import { SubjectCard } from '../components/scholarly/SubjectCard';
import { GlobalSearch } from '../components/search/GlobalSearch';

const HOME_SUBJECT_SLUGS = [
  'computer-science',
  'medicine',
  'engineering',
  'business',
  'humanities',
  'life-sciences',
  'law-policy',
  'earth-climate',
] as const;

type NoteworthyTab = 'new-releases' | 'bestsellers' | 'coming-soon' | 'open-access';

export function HomePage() {
  const [allArticles, allBooks, allCollections, allJournals, allNews, allSubjects] = useCatalogues('articles', 'books', 'collections', 'journals', 'news', 'subjects');
  const stats = useCatalogueStats();
  usePageSeo({
    title: 'Xilvora Ink — Knowledge, published beautifully.',
    description:
      'Publish and discover peer-reviewed monographs, flagship academic journals, conference proceedings, and open-access scholarship on Xilvora Ink.',
    canonicalPath: '/',
    ogType: 'website',
  });

  const [bookOffset, setBookOffset] = useState(0);
  const [noteworthyTab, setNoteworthyTab] =
    useState<NoteworthyTab>('new-releases');

  const homeSubjects = HOME_SUBJECT_SLUGS.map((slug) =>
    allSubjects.find((s) => s.slug === slug),
  ).filter((s): s is NonNullable<typeof s> => Boolean(s));

  const visibleBooks = Array.from({ length: Math.min(4, allBooks.length) }, (_, idx) => {
    const targetIdx = (bookOffset + idx) % allBooks.length;
    return allBooks[targetIdx];
  });

  const featuredJournals = allJournals.filter((j) => j.featured).slice(0, 3);

  const noteworthyItems = (() => {
    switch (noteworthyTab) {
      case 'bestsellers':
        return allBooks.filter((b) => b.bestseller || b.featured).slice(0, 4);
      case 'coming-soon':
        return allBooks.slice(5, 9);
      case 'open-access':
        return allBooks.filter((b) => b.accessModel === 'Open Access').slice(0, 4);
      case 'new-releases':
      default:
        return allBooks.slice(0, 4);
    }
  })();

  const latestArticles = allArticles.slice(0, 3);

  return (
    <PageTransition>
      {/* 1. Hero Section (Stitch home_yourpublisher) */}
      <section className="hero-glow relative overflow-hidden bg-page pb-16 pt-12 lg:pb-20 lg:pt-14">
        <div className="mx-auto grid max-w-container grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5">
              <span className="h-2 w-2 rounded-full bg-lime" aria-hidden="true" />
              <span className="text-xs font-medium text-ink">
                Trusted by researchers worldwide · Demonstration Platform
              </span>
            </div>

            <h1 className="font-sans text-[36px] font-bold leading-[42px] tracking-[-0.02em] text-ink sm:text-[48px] sm:leading-[54px] lg:text-[56px] lg:leading-[64px]">
              Publish and discover the research that{' '}
              <span className="inline-block rounded bg-lime px-2.5 py-0.5 text-ink">
                moves
              </span>{' '}
              the world
            </h1>

            <p className="max-w-2xl font-sans text-lg leading-7 text-muted">
              Peer-reviewed monographs, flagship academic journals, and open-access
              scholarship crafted for clarity, rigor, and global impact.
            </p>

            <div className="max-w-2xl">
              <GlobalSearch showAdvancedLink />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="mr-1 text-xs font-medium text-muted">Popular:</span>
              {[
                { label: 'Computer Science', to: '/subjects/computer-science' },
                { label: 'Medicine', to: '/subjects/medicine' },
                { label: 'Engineering', to: '/subjects/engineering' },
                { label: 'Business', to: '/subjects/business' },
                { label: 'Humanities', to: '/subjects/humanities' },
              ].map((chip) => (
                <Link
                  key={chip.to}
                  to={chip.to}
                  className="rounded-full bg-surface px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-lime"
                >
                  {chip.label}
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/books"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lime px-7 py-3 text-sm font-bold text-ink transition-all hover:bg-lime-hover active:scale-95"
              >
                <span>Explore Books</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/submit"
                className="inline-flex min-h-[44px] items-center rounded-full border border-ink bg-transparent px-7 py-3 text-sm font-bold text-ink transition-all hover:bg-surface active:scale-95"
              >
                Submit Your Manuscript
              </Link>
            </div>
          </div>

          {/* Right Column: Overlapping Stack of Floating Book & Stat Cards */}
          <div className="relative hidden h-[440px] items-center justify-center lg:col-span-5 lg:flex">
            <div className="ambient-card absolute left-2 top-12 flex h-64 w-48 -rotate-6 flex-col justify-between rounded border border-border bg-surface p-5">
              <span className="text-[11px] font-medium uppercase text-muted">
                Monograph
              </span>
              <div>
                <h2 className="font-editorial text-lg font-medium leading-snug text-ink">
                  Foundations of Quantum Systems
                </h2>
                <p className="mt-1 text-xs text-muted">Dr. C. Linwood (Demo)</p>
              </div>
              <div className="h-1.5 w-12 rounded-full bg-lime" />
            </div>

            <div className="ambient-card absolute right-2 top-8 flex h-64 w-48 rotate-6 flex-col justify-between rounded border border-ink bg-ink p-5 text-white">
              <span className="text-[11px] font-medium uppercase text-lime">
                2026 Edition
              </span>
              <div>
                <h2 className="font-editorial text-lg font-medium leading-snug text-white">
                  Clinical AI &amp; Diagnostics
                </h2>
                <p className="mt-1 text-xs text-dark-muted">
                  A. Osei, M. Choy (Demo)
                </p>
              </div>
              <div className="h-1.5 w-12 rounded-full bg-lime" />
            </div>

            <div className="ambient-card relative z-10 flex h-72 w-56 flex-col justify-between rounded border border-border bg-page p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted">Xilvora Ink</span>
                <span className="h-2.5 w-2.5 rounded-full bg-lime" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-olive">
                  Open Research
                </span>
                <h2 className="mt-1 font-editorial text-2xl font-medium leading-snug text-ink">
                  Sustainable Urban Markets
                </h2>
                <p className="mt-2 text-xs text-muted">
                  Prof. H. Vasquez (Demo)
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted">
                <span>Hardcover</span>
                <span>Demo ISBN</span>
              </div>
            </div>

            <div className="ambient-card absolute left-10 top-2 z-20 inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink">
              <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Access</span>
            </div>

            <div className="ambient-card absolute bottom-14 left-0 z-20 flex items-center gap-3 rounded-card border border-border bg-page px-4 py-3">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-error" />
              <div>
                <p className="text-xs font-bold text-ink">New release</p>
                <p className="text-[11px] text-muted">Demo catalog updates</p>
              </div>
            </div>

            <div className="ambient-card absolute bottom-6 right-0 z-20 rounded-card border border-border bg-page px-5 py-3.5">
              <p className="text-[11px] font-medium text-muted">
                Citations (Demo)
              </p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-ink">+12.4k</span>
                <span className="text-xs font-bold text-olive">Simulated</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dark Rounded Metrics Band */}
      <section className="mx-auto max-w-container px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 rounded-card bg-dark-band px-8 py-12 text-white lg:grid-cols-4">
          <div className="space-y-1">
            <p className="text-3xl font-bold text-lime sm:text-4xl">
              {stats.books + stats.chapters}
            </p>
            <p className="text-sm text-dark-muted">
              Sample Chapters &amp; Books (Demo)
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold text-lime sm:text-4xl">
              {stats.journals}
            </p>
            <p className="text-sm text-dark-muted">
              Demonstration Journals
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold text-lime sm:text-4xl">
              {stats.subjects}
            </p>
            <p className="text-sm text-dark-muted">
              Academic Subject Portals
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold text-lime sm:text-4xl">CC BY 4.0</p>
            <p className="text-sm text-dark-muted">
              Open Access Licensing Standard
            </p>
          </div>
        </div>
      </section>

      {/* 3. Browse by Subject Grid */}
      <SectionReveal>
        <section className="mx-auto max-w-container px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Browse by subject
              </h2>
              <p className="mt-1 text-sm text-muted">
                Explore authoritative scholarship across core academic disciplines.
              </p>
            </div>
            <Link
              to="/subjects"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
            >
              <span>All {allSubjects.length} subjects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {homeSubjects.map((subject) => (
              <SubjectCard key={subject.slug} subject={subject} variant="compact" />
            ))}
          </div>
        </section>
      </SectionReveal>

      {/* 4. Featured Books Horizontal Carousel */}
      <SectionReveal>
        <section className="bg-surface py-16">
          <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  Featured books
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Essential monographs and reference works from our demonstration
                  editorial board.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous books"
                  onClick={() =>
                    setBookOffset(
                      (prev) => (prev - 1 + allBooks.length) % allBooks.length,
                    )
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-page text-ink transition-colors hover:border-ink"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next books"
                  onClick={() =>
                    setBookOffset((prev) => (prev + 1) % allBooks.length)
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-page text-ink transition-colors hover:border-ink"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visibleBooks.map((book) => (
                <BookCard key={book.id} book={book} layout="grid" />
              ))}
            </div>
          </div>
        </section>
      </SectionReveal>

      {/* 5. Featured Journals */}
      <SectionReveal>
        <section className="mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Featured journals
              </h2>
              <p className="mt-1 text-sm text-muted">
                Peer-reviewed demonstration periodicals across engineering, AI, and
                health sciences.
              </p>
            </div>
            <Link
              to="/journals"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
            >
              <span>Browse all journals</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredJournals.map((journal) => (
              <JournalCard key={journal.id} journal={journal} layout="grid" />
            ))}
          </div>
        </section>
      </SectionReveal>

      {/* 6. New and Noteworthy Tabbed List + Latest Research */}
      <SectionReveal>
        <section className="mx-auto max-w-container px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-4 md:flex-row md:items-center">
            <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              New and noteworthy
            </h2>
            <div
              role="tablist"
              aria-label="New and noteworthy categories"
              className="flex flex-wrap items-center gap-5"
            >
              {(
                [
                  { id: 'new-releases', label: 'New Releases' },
                  { id: 'bestsellers', label: 'Featured' },
                  { id: 'coming-soon', label: 'Monographs' },
                  { id: 'open-access', label: 'Open Access' },
                ] as const
              ).map((tab) => {
                const active = noteworthyTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setNoteworthyTab(tab.id)}
                    className={`border-b-2 pb-2 text-sm transition-colors ${
                      active
                        ? 'border-lime font-bold text-ink'
                        : 'border-transparent font-medium text-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2">
            {noteworthyItems.map((book) => (
              <div
                key={book.id}
                className="flex items-center justify-between gap-4 border-b border-border py-4"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <Link
                    to={`/books/${book.slug}`}
                    className="h-20 w-14 shrink-0 overflow-hidden rounded-cover border border-border"
                  >
                    <BookCoverSvg
                      title={book.title}
                      bookType={book.bookType}
                      tone={book.coverTone}
                      className="h-full w-full"
                    />
                  </Link>
                  <div className="min-w-0">
                    <h3 className="truncate font-editorial text-lg font-medium text-ink">
                      <Link
                        to={`/books/${book.slug}`}
                        className="hover:underline decoration-lime decoration-2 underline-offset-4"
                      >
                        {book.title}
                      </Link>
                    </h3>
                    <p className="truncate text-xs text-muted">
                      {book.authors[0]?.name} · {book.bookType} ({book.year})
                    </p>
                  </div>
                </div>
                <Link
                  to={`/books/${book.slug}`}
                  className="shrink-0 rounded-full border border-border px-4 py-1.5 text-xs font-bold text-ink transition-colors hover:border-ink hover:bg-surface"
                >
                  View
                </Link>
              </div>
            ))}
          </div>

          {/* Latest Articles & Collections Strip */}
          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            <div className="rounded-card border border-border bg-surface p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-ink">
                  Latest Peer-Reviewed Articles
                </h3>
                <Link
                  to="/articles"
                  className="text-xs font-bold text-ink underline decoration-lime decoration-2 underline-offset-4"
                >
                  All articles →
                </Link>
              </div>
              <div className="divide-y divide-border">
                {latestArticles.map((art) => (
                  <div key={art.id} className="py-3 first:pt-0 last:pb-0">
                    <span className="text-[11px] font-bold uppercase text-olive">
                      {art.articleType} · {art.accessModel}
                    </span>
                    <h4 className="mt-0.5 font-editorial text-base font-medium text-ink">
                      <Link
                        to={`/articles/${art.slug}`}
                        className="hover:underline decoration-lime decoration-2 underline-offset-4"
                      >
                        {art.title}
                      </Link>
                    </h4>
                    <p className="mt-1 text-xs text-muted">
                      {art.authors.map((a) => a.name).join(', ')} ·{' '}
                      {art.journalTitle}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-card border border-border bg-page p-6 shadow-ambient lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-ink">
                  Featured Collections
                </h3>
                <Link
                  to="/collections"
                  className="text-xs font-bold text-ink underline decoration-lime decoration-2 underline-offset-4"
                >
                  All collections →
                </Link>
              </div>
              <div className="space-y-3">
                {allCollections.slice(0, 3).map((col) => (
                  <Link
                    key={col.id}
                    to="/collections"
                    className="block rounded-lg border border-border bg-surface p-3.5 transition-colors hover:border-ink"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-olive">
                      {col.category}
                    </span>
                    <p className="mt-0.5 font-editorial text-sm font-medium text-ink">
                      {col.title}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      </SectionReveal>

      {/* 7. Publish With Us Split Section + 5-Step Timeline */}
      <SectionReveal>
        <section className="bg-surface py-16">
          <div className="mx-auto grid max-w-container grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-5 lg:col-span-6">
              <span className="inline-block rounded-full bg-lime px-3.5 py-1 text-xs font-bold text-ink">
                For Authors &amp; Editors
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Publish with us
              </h2>
              <p className="text-base leading-relaxed text-muted">
                From initial proposal to global distribution, our editorial and
                production teams partner with you at every stage.
              </p>

              <div className="space-y-4 pt-2">
                {[
                  {
                    icon: ShieldCheck,
                    title: 'Rigorous Peer Review',
                    desc: 'Double-blind evaluation by independent subject-matter referees.',
                  },
                  {
                    icon: Bolt,
                    title: 'Rapid Production',
                    desc: 'Streamlined typesetting, XML workflows, and digital-first release.',
                  },
                  {
                    icon: Globe,
                    title: 'Global Discoverability',
                    desc: 'Structured metadata aligned with CrossRef, ORCID, and DOAJ standards.',
                  },
                  {
                    icon: TrendingUp,
                    title: 'Author Impact Analytics',
                    desc: 'Transparent citation, download, and altmetric summaries (Demo).',
                  },
                ].map((feat) => (
                  <div key={feat.title} className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-page text-ink">
                      <feat.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-ink">
                        {feat.title}
                      </h3>
                      <p className="text-sm text-muted">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-card border border-border bg-page p-7 shadow-ambient sm:p-8">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-ink">
                    Submission Timeline
                  </h3>
                  <Link
                    to="/authors"
                    className="text-xs font-bold text-ink underline decoration-lime decoration-2 underline-offset-4"
                  >
                    Author Hub →
                  </Link>
                </div>
                <div className="space-y-5">
                  {[
                    { step: 1, title: 'Submit', time: 'Day 1', highlight: true },
                    { step: 2, title: 'Review', time: 'Weeks 1–3' },
                    { step: 3, title: 'Revise', time: 'Weeks 4–5' },
                    { step: 4, title: 'Publish', time: 'Week 6' },
                    { step: 5, title: 'Promote', time: 'Ongoing', dark: true },
                  ].map((item, idx) => (
                    <div key={item.step} className="flex items-center gap-4">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          item.highlight
                            ? 'bg-lime text-ink'
                            : item.dark
                              ? 'bg-ink text-lime'
                              : 'border border-border bg-surface text-ink'
                        }`}
                      >
                        {item.step}
                      </span>
                      <div
                        className={`flex flex-1 items-center justify-between ${
                          idx < 4 ? 'border-b border-border pb-3' : ''
                        }`}
                      >
                        <span className="text-base font-medium text-ink">
                          {item.title}
                        </span>
                        <span className="text-xs text-muted">
                          {item.time} (Simulated)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </SectionReveal>

      {/* 8. Open Access Spotlight */}
      <SectionReveal>
        <section className="mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 rounded-card border border-border bg-page p-8 shadow-ambient lg:grid-cols-12 lg:p-10">
            <div className="space-y-4 lg:col-span-8">
              <span className="inline-block rounded-full bg-lime px-3.5 py-1 text-xs font-bold text-ink">
                Open Access Spotlight
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Removing barriers to foundational knowledge
              </h2>
              <p className="text-base leading-relaxed text-muted">
                All Gold Open Access books and articles are published under
                Creative Commons licenses, ensuring immediate, permanent, and free
                access worldwide.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {[
                  'Plan S Aligned',
                  'NIH & Wellcome',
                  'Horizon Europe',
                  'NSF Funded',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-ink"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex lg:col-span-4 lg:justify-end">
              <Link
                to="/open-access"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-charcoal"
              >
                <span>Explore Open Access</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </SectionReveal>

      {/* 9. For Librarians & Institutions */}
      <SectionReveal>
        <section className="mx-auto max-w-container px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                For librarians &amp; institutions
              </h2>
              <p className="mt-1 text-sm text-muted">
                Flexible licensing, COUNTER R5.1 usage analytics, and MARC21 /
                KBART records.
              </p>
            </div>
            <Link
              to="/librarians"
              className="inline-flex min-h-[42px] shrink-0 items-center rounded-full bg-lime px-6 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
            >
              Request a free trial
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Library,
                title: 'Evidence-Based Acquisition',
                desc: 'Curate institutional collections based on transparent patron usage telemetry.',
              },
              {
                icon: Network,
                title: 'Read & Publish Agreements',
                desc: 'Transformative consortia deals combining full-text access with OA publishing.',
              },
              {
                icon: BarChart3,
                title: 'Admin & MARC21 Portal',
                desc: 'Shibboleth/OpenAthens demo integration and automated KBART metadata feeds.',
              },
            ].map((item) => (
              <Link
                key={item.title}
                to="/librarians"
                className="rounded-card border border-border bg-page p-6 shadow-ambient transition-colors hover:border-ink"
              >
                <item.icon className="h-6 w-6 text-ink" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm text-muted">{item.desc}</p>
              </Link>
            ))}
          </div>
        </section>
      </SectionReveal>

      {/* 10. Insights & News */}
      <SectionReveal>
        <section className="bg-surface py-16">
          <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between">
              <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Insights &amp; news
              </h2>
              <Link
                to="/news"
                className="text-sm font-bold text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
              >
                All articles →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {allNews.slice(0, 3).map((news) => (
                <article
                  key={news.id}
                  className="flex flex-col justify-between overflow-hidden rounded-card border border-border bg-page p-6 shadow-ambient transition-colors hover:border-ink"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-olive">
                      {news.category} · {news.publishedDate}
                    </span>
                    <h3 className="mt-2 font-editorial text-xl font-medium leading-snug text-ink">
                      <Link
                        to={`/news/${news.slug}`}
                        className="hover:underline decoration-lime decoration-2 underline-offset-4"
                      >
                        {news.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm text-muted line-clamp-3">
                      {news.summary}
                    </p>
                  </div>
                  <Link
                    to={`/news/${news.slug}`}
                    className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
                  >
                    <span>Read briefing</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      </SectionReveal>

      {/* 11. Trusted by Scholars Testimonials */}
      <SectionReveal>
        <section className="mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Trusted by scholars
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-card border border-border bg-page p-8 shadow-ambient">
              <p className="font-editorial text-lg leading-relaxed text-ink">
                “Publishing our monograph with Xilvora Ink was seamless. The
                editorial feedback was incisive, and our open-access demonstration
                edition illustrates crisp cross-format discoverability.”
              </p>
              <div className="mt-6 border-t border-border pt-4">
                <p className="text-base font-bold text-ink">
                  Dr. Clara Linwood (Demo Profile)
                </p>
                <p className="text-xs text-muted">
                  Northbridge Institute of Technology (Demonstration Affiliation)
                </p>
              </div>
            </div>
            <div className="rounded-card border border-border bg-page p-8 shadow-ambient">
              <p className="font-editorial text-lg leading-relaxed text-ink">
                “Structured peer-review workflows and artifact verification allow
                our editorial board to uphold transparent standards of scientific
                reproducibility.”
              </p>
              <div className="mt-6 border-t border-border pt-4">
                <p className="text-base font-bold text-ink">
                  Dr. Amara Osei (Demo Profile)
                </p>
                <p className="text-xs text-muted">
                  Editor-in-Chief, Journal of Translational &amp; Biomedical
                  Informatics (Demo)
                </p>
              </div>
            </div>
          </div>
        </section>
      </SectionReveal>

      {/* 12. Standards & Indexing Alignment Strip */}
      <section className="border-y border-border bg-page py-10">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <p className="mb-6 text-center text-xs font-medium uppercase tracking-wider text-muted">
            Standards &amp; Metadata Alignment (Demonstration Showcase)
          </p>
          <div className="flex flex-wrap items-center justify-center gap-10 text-lg font-medium text-muted opacity-80 lg:gap-16">
            {['Scopus Schema', 'CrossRef XML', 'ORCID iD', 'DOAJ Criteria', 'COPE Ethics', 'COUNTER R5.1'].map(
              (item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-olive" aria-hidden="true" />
                  <span>{item}</span>
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      {/* 13. Dark Rounded Final CTA Banner */}
      <section className="mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-8 rounded-card bg-dark-band px-8 py-14 text-white lg:flex-row">
          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Ready to share your research?
            </h2>
            <p className="text-base text-dark-muted">
              Submit your manuscript or book proposal to our demonstration
              editorial portal today.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              to="/submit"
              className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-7 py-3 text-sm font-bold text-ink transition-colors hover:bg-lime-hover"
            >
              Submit Manuscript
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-[44px] items-center rounded-full border border-white px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-dark-surface"
            >
              Contact an Editor
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default HomePage;
