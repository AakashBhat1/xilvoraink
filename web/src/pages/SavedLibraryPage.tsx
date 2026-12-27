import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Clock,
  Quote,
  Search,
  Trash2,
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import type { CitationInput, SavedPublicationItem } from '../types/search';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeading } from '../components/common/SectionHeading';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { CitationBlock } from '../components/scholarly/CitationBlock';
import { DownloadButton } from '../components/scholarly/DownloadButton';

function toCitationInput(item: SavedPublicationItem): CitationInput {
  return {
    id: item.slug,
    entityType: item.entityType,
    title: item.title,
    authors: item.authorsLabel
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    year: item.year,
    publisher: 'Xilvora Ink (Demo)',
    sampleDoi: item.sampleDoi,
    urlPath: item.url,
  };
}

export function SavedLibraryPage() {
  const {
    savedArticles,
    toggleSaved,
    recentlyViewed,
    searchHistory,
    clearSearchHistory,
  } = useLibrary();
  const { showToast } = useToast();
  const [citeItem, setCiteItem] = useState<SavedPublicationItem | null>(null);

  usePageSeo({
    title: 'Saved Reading List & Research History',
    description:
      'Manage your locally saved articles, monographs, chapters, and recently viewed publications on Xilvora Ink.',
    canonicalPath: '/saved',
    ogType: 'website',
  });

  const handleRemoveSaved = (item: SavedPublicationItem) => {
    toggleSaved({
      entityType: item.entityType,
      slug: item.slug,
      title: item.title,
      url: item.url,
      authorsLabel: item.authorsLabel,
      year: item.year,
      sampleDoi: item.sampleDoi,
    });
    showToast({
      title: 'Removed from Reading List',
      message: item.title,
      variant: 'info',
    });
  };

  const handleClearAllSaved = () => {
    const snapshot = [...savedArticles];
    for (const item of snapshot) {
      toggleSaved({
        entityType: item.entityType,
        slug: item.slug,
        title: item.title,
        url: item.url,
        authorsLabel: item.authorsLabel,
        year: item.year,
        sampleDoi: item.sampleDoi,
      });
    }
    showToast({
      title: 'Reading List Cleared',
      message: `Removed ${snapshot.length} saved items from browser storage.`,
      variant: 'info',
    });
  };

  const buildReadingListSummary = () => {
    const lines = [
      'Xilvora Ink — Saved Reading List (Frontend Demonstration Export)',
      `Exported: ${new Date().toISOString()}`,
      `Total Saved Items: ${savedArticles.length}`,
      '====================================================================',
      '',
    ];
    savedArticles.forEach((item, index) => {
      lines.push(
        `${index + 1}. [${item.entityType.toUpperCase()}] ${item.title}`,
        `   Authors: ${item.authorsLabel}`,
        `   Year: ${item.year} | Sample DOI (Demo): ${item.sampleDoi}`,
        `   Route: ${window.location.origin}${item.url}`,
        '',
      );
    });
    return lines.join('\n');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Personal Workspace (Local Browser Storage)"
        title="Saved Reading List & History"
        subtitle="Bookmark articles, books, chapters, and proceedings locally in your browser, export reading list summaries, and revisit recently viewed records."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Saved Library' },
        ]}
        badge={`${savedArticles.length} Saved`}
      >
        {savedArticles.length > 0 && (
          <DownloadButton
            title="Xilvora Reading List"
            formatLabel="Reading List TXT"
            filename="xilvora-saved-reading-list.txt"
            fileContentGenerator={buildReadingListSummary}
          />
        )}
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-8 sm:px-6 lg:px-8">
        <p className="rounded-editorial border border-border bg-lightBlue/60 px-4 py-3 text-xs text-ink">
          Frontend Persistence Notice: Your reading list, recently viewed items, and recent search history are persisted solely in your browser’s <code className="rounded bg-white px-1 py-0.5">localStorage</code> without any server account sync.
        </p>

        {/* Saved Publications Section */}
        <section aria-labelledby="saved-list-heading" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Bookmarked Records
              </p>
              <h2
                id="saved-list-heading"
                className="font-serif text-2xl font-bold text-navy"
              >
                Saved Publications ({savedArticles.length})
              </h2>
            </div>

            {savedArticles.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllSaved}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial border border-border bg-white px-4 py-2 text-xs font-semibold text-error transition-colors hover:border-error hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Clear All Saved</span>
              </button>
            )}
          </div>

          {savedArticles.length === 0 ? (
            <EmptyState
              icon={<Bookmark className="h-6 w-6" aria-hidden="true" />}
              title="Your saved reading list is currently empty"
              description="Click Save on any article card or publication detail page to build a curated reading list with one-click citation and TXT export."
              actionLabel="Browse Research Articles"
              actionTo="/articles"
            />
          ) : (
            <ul className="divide-y divide-border rounded-card border border-border bg-white">
              {savedArticles.map((item) => (
                <li
                  key={`${item.entityType}-${item.slug}`}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-editorial bg-navy px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                        {item.entityType}
                      </span>
                      <span className="text-muted">Year: {item.year}</span>
                      <span className="font-mono text-[11px] text-muted">
                        Sample DOI: {item.sampleDoi}
                      </span>
                    </div>

                    <h3 className="mt-2 font-serif text-lg font-bold text-navy">
                      <Link
                        to={item.url}
                        className="hover:text-primary hover:underline"
                      >
                        {item.title}
                      </Link>
                    </h3>

                    <p className="mt-1 text-sm text-ink">{item.authorsLabel}</p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCiteItem(item)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-editorial border border-border bg-page px-3 py-2 text-xs font-semibold text-ink hover:border-primary hover:bg-lightBlue hover:text-primary"
                    >
                      <Quote className="h-4 w-4" aria-hidden="true" />
                      <span>Cite</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveSaved(item)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-editorial border border-border bg-page px-3 py-2 text-xs font-semibold text-error hover:border-error hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recently Viewed Section */}
        <section aria-labelledby="recently-viewed-heading" className="space-y-5">
          <SectionHeading
            eyebrow="Session Trail"
            title={`Recently Viewed Publications (${recentlyViewed.length})`}
            description="Automatically recorded when you open article, journal, book, chapter, or proceedings pages."
            actionLabel="Explore Catalog"
            actionTo="/search"
          />

          {recentlyViewed.length === 0 ? (
            <EmptyState
              icon={<Clock className="h-6 w-6" aria-hidden="true" />}
              title="No recently viewed publications yet"
              description="Open any journal, article, book, or conference proceedings volume to see your recent reading trail here."
              actionLabel="Browse Journals"
              actionTo="/journals"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recentlyViewed.map((entry) => (
                <article
                  key={`${entry.entityType}-${entry.slug}`}
                  className="flex flex-col justify-between rounded-card border border-border bg-white p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-editorial border border-border bg-surface px-2 py-0.5 font-semibold uppercase tracking-wide text-navy">
                        {entry.entityType}
                      </span>
                      <span className="text-muted">
                        {new Date(entry.viewedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-base font-bold text-navy">
                      <Link
                        to={entry.url}
                        className="hover:text-primary hover:underline"
                      >
                        {entry.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-xs text-muted line-clamp-2">
                      {entry.subtitle}
                    </p>
                  </div>

                  <Link
                    to={entry.url}
                    className="mt-3 inline-flex min-h-[44px] items-center text-xs font-semibold text-primary hover:underline"
                  >
                    Reopen Record →
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Search History Section */}
        {searchHistory.length > 0 && (
          <section className="rounded-card border border-border bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-primary" aria-hidden="true" />
                <h2 className="font-serif text-lg font-bold text-navy">
                  Recent Search Queries
                </h2>
              </div>
              <button
                type="button"
                onClick={clearSearchHistory}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-editorial border border-border bg-white px-3 text-xs font-semibold text-muted hover:border-error hover:text-error"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear History</span>
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {searchHistory.map((q) => (
                <Link
                  key={q}
                  to={`/search?q=${encodeURIComponent(q)}`}
                  className="inline-flex min-h-[40px] items-center rounded-editorial border border-border bg-white px-3 py-1.5 text-xs font-medium text-ink hover:border-primary hover:bg-lightBlue hover:text-primary"
                >
                  {q}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {citeItem && (
        <Modal
          isOpen
          onClose={() => setCiteItem(null)}
          title="Export Saved Citation"
          subtitle={citeItem.title}
          size="lg"
        >
          <CitationBlock item={toCitationInput(citeItem)} />
        </Modal>
      )}
    </div>
  );
}

export default SavedLibraryPage;
