import { useState } from 'react';
import { CheckCircle2, FileText, Trash2, Upload } from 'lucide-react';
import type {
  ProposalDocument,
  ProposalDocumentSlotConfig,
} from '@xilvoraink/contracts';
import {
  downloadProposalDocumentPreview,
  proposalService,
} from '../../services/proposalService';
import { useToast } from '../../context/ToastContext';

export interface DocumentUploaderProps {
  slots: ProposalDocumentSlotConfig[];
  documents: ProposalDocument[];
  onChange: (next: ProposalDocument[]) => void;
}

export function DocumentUploader({
  slots,
  documents,
  onChange,
}: DocumentUploaderProps) {
  const { showToast } = useToast();
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [slotProgress, setSlotProgress] = useState<number>(0);

  const handleFileChange = async (
    slot: ProposalDocumentSlotConfig,
    file: File | undefined,
  ) => {
    if (!file) return;

    const ext = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;
    if (!slot.acceptedExtensions.includes(ext)) {
      showToast({
        variant: 'error',
        title: 'Unsupported File Format',
        message: `${slot.label} accepts: ${slot.acceptedExtensions.join(', ')}`,
      });
      return;
    }

    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > slot.maxSizeMb) {
      showToast({
        variant: 'error',
        title: 'File Exceeds Size Limit',
        message: `${file.name} is ${sizeMb.toFixed(1)} MB; max allowed is ${slot.maxSizeMb} MB.`,
      });
      return;
    }

    setUploadingSlot(slot.key);
    setSlotProgress(35);
    await new Promise((r) => setTimeout(r, 120));
    setSlotProgress(80);
    const uploaded = await proposalService.uploadDocument(
      file,
      slot.key,
      slot.label,
    );
    await new Promise((r) => setTimeout(r, 100));
    setSlotProgress(100);
    setUploadingSlot(null);

    const remaining = documents.filter((d) => d.slotKey !== slot.key);
    onChange([...remaining, uploaded]);

    showToast({
      variant: 'success',
      title: 'Document Attached (Client-Side Demo)',
      message: `${file.name} attached to ${slot.label}.`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-card border border-border bg-surface p-4 text-xs text-charcoal">
        <strong>Client-Side Upload Notice:</strong> File validation (extension + MB cap) and upload progress operate locally in your browser without transmitting files to external servers.
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {slots.map((slot) => {
          const existing = documents.find((d) => d.slotKey === slot.key);
          const isUploading = uploadingSlot === slot.key;

          return (
            <div
              key={slot.key}
              className="flex flex-col justify-between rounded-card border border-border bg-page p-4 shadow-ambient"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-ink">{slot.label}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      slot.required
                        ? 'bg-lime text-ink'
                        : 'bg-surface-soft text-muted'
                    }`}
                  >
                    {slot.required ? 'Recommended / Core' : 'Optional'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">{slot.description}</p>
                <p className="mt-1.5 text-[11px] text-muted">
                  Accepted: {slot.acceptedExtensions.join(', ')} · Max {slot.maxSizeMb} MB
                </p>
              </div>

              <div className="mt-4 border-t border-border pt-3">
                {isUploading ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-ink">
                      Validating &amp; attaching... {slotProgress}%
                    </p>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-soft">
                      <div
                        className="h-full rounded-full bg-lime transition-all"
                        style={{ width: `${slotProgress}%` }}
                      />
                    </div>
                  </div>
                ) : existing ? (
                  <div className="flex items-center justify-between gap-2 rounded-card bg-surface p-2.5 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-olive"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">
                          {existing.fileName}
                        </p>
                        <p className="text-[11px] text-muted">
                          {(existing.fileSizeBytes / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => downloadProposalDocumentPreview(existing)}
                        title="Download uploaded document receipt"
                        className="rounded-full p-1.5 text-ink hover:bg-page"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChange(proposalService.deleteDocument(documents, existing.id))
                        }
                        aria-label={`Remove ${existing.fileName}`}
                        className="rounded-full p-1.5 text-error hover:bg-page"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-ink/40 bg-surface/60 px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-surface">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Select File ({slot.acceptedExtensions[0]})</span>
                    <input
                      type="file"
                      accept={slot.acceptedExtensions.join(',')}
                      onChange={(e) =>
                        handleFileChange(slot, e.target.files?.[0])
                      }
                      className="sr-only"
                    />
                  </label>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
