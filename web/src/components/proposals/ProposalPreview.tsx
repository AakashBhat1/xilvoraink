import { CheckCircle2, Download, Edit3, FileText, Save } from 'lucide-react';

export interface PreviewSectionBlock {
  stepNumber: number;
  title: string;
  entries: { label: string; value: string }[];
}

export interface ProposalPreviewProps {
  categoryLabel: string;
  proposalTitle: string;
  sections: PreviewSectionBlock[];
  onEditStep: (step: number) => void;
  onSaveDraft: () => void;
  onDownloadSummary: () => void;
  onSubmitFinal: () => void;
  submitting?: boolean;
}

export function ProposalPreview({
  categoryLabel,
  proposalTitle,
  sections,
  onEditStep,
  onSaveDraft,
  onDownloadSummary,
  onSubmitFinal,
  submitting = false,
}: ProposalPreviewProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-card border border-ink/20 bg-surface p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-0.5 text-xs font-bold text-ink">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{categoryLabel} — Final Review Preview</span>
        </span>
        <h3 className="mt-3 font-editorial text-2xl font-medium text-ink">
          {proposalTitle || 'Untitled Proposal'}
        </h3>
        <p className="mt-2 text-xs text-charcoal">
          Inspect all entered sections below before final demonstration submission. You can jump back to edit any section, download a copy of your proposal summary, or save your progress locally.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onSaveDraft}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-ink bg-page px-4 py-2 text-xs font-bold text-ink hover:bg-surface-soft"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            onClick={onDownloadSummary}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-border bg-page px-4 py-2 text-xs font-bold text-ink hover:border-ink"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Proposal Summary</span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={onSubmitFinal}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-lime px-6 py-2 text-xs font-bold text-ink hover:bg-lime-hover disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Submitting...' : 'Submit Proposal (Demo)'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((section) => (
          <section
            key={section.stepNumber}
            className="rounded-card border border-border bg-page p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-border pb-2.5">
              <h4 className="text-sm font-bold text-ink">
                Step {section.stepNumber}: {section.title}
              </h4>
              <button
                type="button"
                onClick={() => onEditStep(section.stepNumber)}
                className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-semibold text-ink hover:border-ink hover:bg-surface"
              >
                <Edit3 className="h-3 w-3" aria-hidden="true" />
                <span>Edit</span>
              </button>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              {section.entries.map((entry) => (
                <div key={entry.label} className="min-w-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                    {entry.label}
                  </dt>
                  <dd className="mt-0.5 break-words text-sm text-ink">
                    {entry.value || '—'}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
