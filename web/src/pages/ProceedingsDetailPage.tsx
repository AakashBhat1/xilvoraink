import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bookmark,
  Calendar,
  ChevronDown,
  FileText,
  MapPin,
} from 'lucide-react';
import { findBySlug, useCatalogueRecord, useCatalogues } from '../api/catalogue';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import type { CitationInput } from '../types/search';
import { usePageSeo } from '../utils/seo';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ErrorState } from '../components/common/ErrorState';
import { DOIComponent } from '../components/scholarly/DOIComponent';
import { PublicationMetadata } from '../components/scholarly/PublicationMetadata';
import { CitationBlock } from '../components/scholarly/CitationBlock';
import { DownloadButton } from '../components/scholarly/DownloadButton';
import { ShareButton } from '../components/scholarly/ShareButton';

export function ProceedingsDetailPage() {
  const [allSubjects] = useCatalogues('subjects');
  const { slug = '' } = useParams<{ slug: string }>();
  const proceedings = useCatalogueRecord('proceedings', slug);
  const { recordView, isSaved, toggleSaved } = useLibrary();
  const { showToast } = useToast();

  const [selectedTrack, setSelectedTrack] = useState<string>('ALL');
  const [expandedPaperIds, setExpandedPaperIds] = useState<string[]>([]);

  usePageSeo({
    title: proceedings ? proceedings.title : 'Proceedings Not Found',
    description: proceedings
      ? proceedings.overview.slice(0, 160)
      : 'The requested conference proceedings volume could not be located.',
    canonicalPath: `/proceedings/${slug}`,
    ogType: proceedings ? 'book' : 'website',
  });

  useEffect(() => {
    setSelectedTrack('ALL');
    setExpandedPaperIds([]);
  }, [slug]);

  useEffect(() => {
    if (!proceedings) return;
    recordView({
      entityType: 'proceedings',
      slug: proceedings.slug,
      title: proceedings.title,
      url: `/proceedings/${proceedings.slug}`,
      subtitle: `${proceedings.acronym} · ${proceedings.location} (${proceedings.year})`,
    });
  }, [proceedings, recordView]);

  const tracks = useMemo(() => {
    if (!proceedings) return [];
    return Array.from(new Set(proceedings.papers.map((p) => p.track)));
  }, [proceedings]);

  const visiblePapers = useMemo(() => {
    if (!proceedings) return [];
    if (selectedTrack === 'ALL') return proceedings.papers;
    return proceedings.papers.filter((p) => p.track === selectedTrack);
  }, [proceedings, selectedTrack]);

  if (!proceedings) {
    return (
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Conference Proceedings Not Found"
          message={`No proceedings volume matching "${slug}" exists in the Xilvora Ink demonstration catalog.`}
          homeTo="/proceedings"
        />
      </div>
    );
  }

  const saved = isSaved('proceedings', proceedings.slug);

  const citationInput: CitationInput = {
    id: proceedings.id,
    entityType: 'proceedings',
    title: proceedings.title,
    authors: proceedings.editors.map((e) => e.name),
    year: proceedings.year,
    journalOrBookTitle: proceedings.conferenceName,
    publisher: 'Xilvora Ink (Demo)',
    sampleDoi: proceedings.sampleDoi,
    sampleIsbn: proceedings.sampleIsbn,
    urlPath: `/proceedings/${proceedings.slug}`,
  };

  const toggleAbstract = (paperId: string) => {
    setExpandedPaperIds((prev) =>
      prev.includes(paperId)
        ? prev.filter((id) => id !== paperId)
        : [...prev, paperId],
    );
  };

  const handleToggleSave = () => {
    const nextState = toggleSaved({
      entityType: 'proceedings',
      slug: proceedings.slug,
      title: proceedings.title,
      url: `/proceedings/${proceedings.slug}`,
      authorsLabel: proceedings.editors.map((e) => e.name).join(', '),
      year: proceedings.year,
      sampleDoi: proceedings.sampleDoi,
    });
    if (nextState === undefined) return;
    showToast({
      title: nextState ? 'Saved to Reading List' : 'Removed from Reading List',
      message: proceedings.title,
      variant: nextState ? 'success' : 'info',
    });
  };

  const buildProceedingsExport = () => {
    const lines = [
      'XILVORA INK — CONFERENCE PROCEEDINGS RECORD (DEMONSTRATION)',
      '============================================================',
      `Title: ${proceedings.title}`,
      `Acronym: ${proceedings.acronym}`,
      `Conference: ${proceedings.conferenceName}`,
      `Location & Dates: ${proceedings.location} (${proceedings.dates})`,
      `Editors: ${proceedings.editors.map((e) => `${e.name} (${e.affiliation})`).join('; ')}`,
      `Sample ISBN (Demo): ${proceedings.sampleIsbn}`,
      `Sample DOI (Demo): ${proceedings.sampleDoi}`,
      '',
      'OVERVIEW',
      proceedings.overview,
      '',
      'PAPERS',
    ];
    proceedings.papers.forEach((paper, idx) => {
      lines.push(
        `${idx + 1}. [${paper.track}] ${paper.title} (pp. ${paper.pages})`,
        `   Authors: ${paper.authors.map((a) => a.name).join(', ')}`,
        `   Sample DOI: ${paper.sampleDoi}`,
        `   Abstract: ${paper.abstract}`,
        '',
      );
    });
    return lines.join('\n');
  };

  const metadataRows = [
    { label: 'Conference Name', value: proceedings.conferenceName },
    { label: 'Acronym', value: proceedings.acronym },
    { label: 'Location', value: proceedings.location },
    { label: 'Dates', value: proceedings.dates },
    { label: 'Access Model', value: proceedings.accessModel },
    { label: 'Included Papers', value: `${proceedings.papers.length} Peer-Reviewed Papers` },
    {
      label: 'Sample ISBN (Demo)',
      value: <code className="font-mono text-navy">{proceedings.sampleIsbn}</code>,
    },
    {
      label: 'Sample DOI (Demo)',
      value: <code className="font-mono text-navy">{proceedings.sampleDoi}</code>,
    },
  ];

  return (
    <div>
      {/* Header Banner */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Conference Proceedings', to: '/proceedings' },
              { label: proceedings.acronym },
            ]}
          />

          <div className="mt-4 max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-editorial bg-navy px-2.5 py-0.5 text-xs font-bold tracking-wide text-white">
                {proceedings.acronym}
              </span>
              <span
                className={`rounded-editorial border px-2.5 py-0.5 text-xs font-semibold ${
                  proceedings.accessModel === 'Open Access'
                    ? 'border-success/40 bg-success/10 text-success'
                    : 'border-primary/30 bg-lightBlue text-primary'
                }`}
              >
                {proceedings.accessModel}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-muted">
                <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>{proceedings.location}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-muted">
                <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>{proceedings.dates}</span>
              </span>
            </div>

            <h1 className="font-serif text-2xl font-bold leading-tight text-navy sm:text-3xl">
              {proceedings.title}
            </h1>

            <p className="text-sm text-ink">
              <span className="font-semibold text-muted">Volume Editors: </span>
              {proceedings.editors.map((editor, idx) => (
                <span key={editor.authorSlug}>
                  {idx > 0 && ', '}
                  <Link
                    to={`/authors/${editor.authorSlug}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    {editor.name}
                  </Link>{' '}
                  <span className="text-xs text-muted">({editor.affiliation})</span>
                </span>
              ))}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {proceedings.subjectSlugs.map((subSlug) => {
                const sub = findBySlug(allSubjects, subSlug);
                return (
                  <Link
                    key={subSlug}
                    to={`/subjects/${subSlug}`}
                    className="rounded-editorial border border-border bg-white px-2.5 py-1 text-xs font-medium text-ink hover:border-primary hover:bg-lightBlue hover:text-primary"
                  >
                    {sub?.name ?? subSlug}
                  </Link>
                );
              })}
            </div>

            <DOIComponent doi={proceedings.sampleDoi} />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <DownloadButton
                title={proceedings.acronym}
                formatLabel="Proceedings Volume TXT"
                filename={`${proceedings.slug}.txt`}
                fileContentGenerator={buildProceedingsExport}
              />

              <button
                type="button"
                onClick={handleToggleSave}
                aria-pressed={saved}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-editorial border px-4 py-2 text-sm font-semibold transition-colors ${
                  saved
                    ? 'border-primary bg-lightBlue text-primary'
                    : 'border-border bg-white text-ink hover:border-primary hover:text-primary'
                }`}
              >
                <Bookmark
                  className={`h-4 w-4 ${saved ? 'fill-primary text-primary' : ''}`}
                  aria-hidden="true"
                />
                <span>{saved ? 'Saved' : 'Save Volume'}</span>
              </button>

              <ShareButton
                title={proceedings.title}
                doi={proceedings.sampleDoi}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-container space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 space-y-8 lg:col-span-8">
            <section className="rounded-card border border-border bg-white p-5 sm:p-6">
              <h2 className="font-serif text-xl font-bold text-navy">
                Proceedings Overview
              </h2>
              <p className="mt-3 editorial-prose text-base">
                {proceedings.overview}
              </p>
            </section>

            {/* Full Paper Listing with Track Filter */}
            <section className="space-y-4">
              <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-serif text-xl font-bold text-navy">
                    Published Conference Papers ({visiblePapers.length})
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Filter by conference track and expand abstracts inline.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="proceedings-track-select"
                    className="text-xs font-semibold text-navy"
                  >
                    Track:
                  </label>
                  <select
                    id="proceedings-track-select"
                    value={selectedTrack}
                    onChange={(e) => setSelectedTrack(e.target.value)}
                    className="min-h-[44px] rounded-editorial border border-border bg-white px-3 text-base text-ink focus:border-primary"
                  >
                    <option value="ALL">
                      All Tracks ({proceedings.papers.length})
                    </option>
                    {tracks.map((track) => (
                      <option key={track} value={track}>
                        {track}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                {visiblePapers.map((paper) => {
                  const isExpanded = expandedPaperIds.includes(paper.id);
                  const abstractPanelId = `proc-paper-abs-${paper.id}`;
                  return (
                    <article
                      key={paper.id}
                      className="rounded-card border border-border bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-editorial border border-primary/25 bg-lightBlue px-2 py-0.5 font-semibold text-navy">
                          <FileText className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                          <span>{paper.track}</span>
                        </span>
                        <span className="text-muted">pp. {paper.pages}</span>
                      </div>

                      <h3 className="mt-2.5 font-serif text-lg font-bold text-navy">
                        {paper.title}
                      </h3>

                      <p className="mt-1.5 text-sm text-ink">
                        {paper.authors.map((author, idx) => (
                          <span key={author.authorSlug}>
                            {idx > 0 && ', '}
                            <Link
                              to={`/authors/${author.authorSlug}`}
                              className="font-medium hover:text-primary hover:underline"
                            >
                              {author.name}
                            </Link>
                          </span>
                        ))}
                      </p>

                      <div className="mt-2.5">
                        <DOIComponent doi={paper.sampleDoi} compact />
                      </div>

                      <div className="mt-3 border-t border-border pt-3">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={abstractPanelId}
                          onClick={() => toggleAbstract(paper.id)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                        >
                          <span>
                            {isExpanded ? 'Hide Abstract' : 'Read Abstract'}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        {isExpanded && (
                          <div
                            id={abstractPanelId}
                            className="mt-2 rounded-editorial border border-border bg-surface p-3.5 font-editorial text-sm leading-relaxed text-ink"
                          >
                            {paper.abstract}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <CitationBlock item={citationInput} />
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <PublicationMetadata
              caption="Conference Volume Metadata (Demo)"
              rows={metadataRows}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}

export default ProceedingsDetailPage;
