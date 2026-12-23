import { useRef } from 'react';
import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react';
import type { BookChapterPlan } from '@xilvoraink/contracts';
import { useToast } from '../../context/ToastContext';

export interface ChapterBuilderProps {
  chapters: BookChapterPlan[];
  onChange: (next: BookChapterPlan[]) => void;
  errorMessage?: string;
}

export function ChapterBuilder({
  chapters,
  onChange,
  errorMessage,
}: ChapterBuilderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { showToast } = useToast();

  const addChapter = () => {
    const nextNum = chapters.length + 1;
    onChange([
      ...chapters,
      {
        id: `ch-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        chapterNumber: nextNum,
        chapterTitle: '',
        chapterDescription: '',
        chapterAuthor: '',
        estimatedWordCount: 6500,
      },
    ]);
  };

  const updateChapter = (idx: number, patch: Partial<BookChapterPlan>) => {
    onChange(chapters.map((ch, i) => (i === idx ? { ...ch, ...patch } : ch)));
  };

  const removeChapter = (idx: number) => {
    if (chapters.length <= 1) return;
    const filtered = chapters
      .filter((_, i) => i !== idx)
      .map((ch, i) => ({ ...ch, chapterNumber: i + 1 }));
    onChange(filtered);
  };

  const handleImportCsv = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const rows = text
        .split(/\r?\n/)
        .map((r) => r.trim())
        .filter(Boolean);
      const parsed: BookChapterPlan[] = [];
      for (let i = 0; i < rows.length; i += 1) {
        const cols = rows[i]
          .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)|\t/)
          .map((col) => col.replace(/^"|"$/g, '').trim());
        if (i === 0 && /chapter/i.test(cols[0] ?? '') && /title/i.test(cols[1] ?? '')) {
          continue;
        }
        if (!cols[1] && !cols[0]) continue;
        const parsedNum = Number.parseInt(cols[0], 10);
        const parsedWords = Number.parseInt(cols[4] ?? '', 10);
        parsed.push({
          id: `ch-imp-${Date.now()}-${i}`,
          chapterNumber: Number.isFinite(parsedNum) ? parsedNum : chapters.length + parsed.length + 1,
          chapterTitle: cols[1] || cols[0] || `Chapter ${parsed.length + 1}`,
          chapterDescription:
            cols[2] || 'Imported chapter outline summary awaiting elaboration.',
          chapterAuthor: cols[3] || 'Lead Author',
          estimatedWordCount: Number.isFinite(parsedWords) ? parsedWords : 6500,
        });
      }
      if (parsed.length > 0) {
        onChange(parsed);
        showToast({
          variant: 'success',
          title: 'Table of Contents Imported',
          message: `Loaded ${parsed.length} chapters from ${file.name}.`,
        });
      }
    } catch {
      showToast({
        variant: 'error',
        title: 'Import Failed',
        message: 'Upload a UTF-8 CSV or tab-delimited TOC file.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const totalEstimatedWords = chapters.reduce(
    (sum, c) => sum + (Number(c.estimatedWordCount) || 0),
    0,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-ink">
            Proposed Table of Contents ({chapters.length} Chapters · ~
            {totalEstimatedWords.toLocaleString()} words)
          </h3>
          <p className="text-xs text-muted">
            Add chapters manually or import a CSV spreadsheet (ChapterNumber, ChapterTitle, ChapterDescription, ChapterAuthor, EstimatedWordCount).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.txt"
            onChange={handleImportCsv}
            className="hidden"
            aria-label="Import table of contents CSV"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ink bg-page px-4 py-1.5 text-xs font-semibold text-ink hover:bg-surface"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            <span>Import CSV TOC</span>
          </button>
          <button
            type="button"
            onClick={addChapter}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink hover:bg-lime-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Chapter</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-card border border-error/40 bg-error/5 px-4 py-2 text-xs font-semibold text-error">
          {errorMessage}
        </p>
      )}

      <div className="space-y-4">
        {chapters.map((ch, idx) => (
          <div
            key={ch.id}
            className="rounded-card border border-border bg-page p-5 shadow-ambient"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-lime text-xs font-bold text-ink">
                  {ch.chapterNumber}
                </span>
                <span className="text-sm font-bold text-ink">
                  Chapter {ch.chapterNumber}
                </span>
              </div>
              {chapters.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeChapter(idx)}
                  aria-label={`Remove chapter ${ch.chapterNumber}`}
                  className="rounded-full border border-border p-1.5 text-error hover:border-error"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="grid gap-3.5 sm:grid-cols-12">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Ch. #
                </label>
                <input
                  type="number"
                  min={1}
                  value={ch.chapterNumber}
                  onChange={(e) =>
                    updateChapter(idx, {
                      chapterNumber: Number.parseInt(e.target.value, 10) || 1,
                    })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-3 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="sm:col-span-10">
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Chapter Title *
                </label>
                <input
                  type="text"
                  value={ch.chapterTitle}
                  onChange={(e) =>
                    updateChapter(idx, { chapterTitle: e.target.value })
                  }
                  placeholder="e.g., Sparse Dictionary Decomposition Across Modalities"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="sm:col-span-8">
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Chapter Author(s) *
                </label>
                <input
                  type="text"
                  value={ch.chapterAuthor}
                  onChange={(e) =>
                    updateChapter(idx, { chapterAuthor: e.target.value })
                  }
                  placeholder="e.g., Dr. Clara Linwood"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Estimated Words *
                </label>
                <input
                  type="number"
                  min={500}
                  step={500}
                  value={ch.estimatedWordCount}
                  onChange={(e) =>
                    updateChapter(idx, {
                      estimatedWordCount:
                        Number.parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="sm:col-span-12">
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Chapter Description / Synopsis *
                </label>
                <textarea
                  rows={2}
                  value={ch.chapterDescription}
                  onChange={(e) =>
                    updateChapter(idx, { chapterDescription: e.target.value })
                  }
                  placeholder="Key arguments, sections, proofs, or empirical datasets covered in this chapter..."
                  className="w-full rounded-card border border-border bg-page p-3 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
