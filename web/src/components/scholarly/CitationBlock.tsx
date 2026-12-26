import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';
import type { CitationFormat, CitationInput } from '../../types/search';
import {
  formatCitation,
  generateBibtexFile,
  generateRisFile,
} from '../../utils/citations';
import { useToast } from '../../context/ToastContext';

export interface CitationBlockProps {
  item: CitationInput;
  compact?: boolean;
  onOpenCitationModal?: () => void;
}

const CITATION_FORMATS: CitationFormat[] = [
  'APA',
  'MLA',
  'Chicago',
  'IEEE',
  'BibTeX',
];

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback
    }
  }
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      document.body.removeChild(textarea);
      return false;
    }
  }
  return false;
}

function triggerBlobDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function CitationBlock({
  item,
  compact = false,
  onOpenCitationModal,
}: CitationBlockProps) {
  const { showToast } = useToast();
  const baseId = useId();
  const [selectedFormat, setSelectedFormat] = useState<CitationFormat>('APA');
  const [copied, setCopied] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const citationText = formatCitation(item, selectedFormat);

  const handleCopy = async () => {
    const ok = await copyToClipboard(citationText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast({
        title: `${selectedFormat} citation copied`,
        message: 'Demonstration citation copied to clipboard.',
        variant: 'success',
      });
    } else {
      showToast({
        title: 'Clipboard unavailable',
        message: 'Select the formatted citation text to copy manually.',
        variant: 'warning',
      });
    }
  };

  const handleDownloadBib = () => {
    const filename = `${item.id || 'xilvora-citation'}.bib`;
    triggerBlobDownload(
      filename,
      generateBibtexFile(item),
      'application/x-bibtex;charset=utf-8',
    );
    showToast({
      title: 'BibTeX file downloaded',
      message: `${filename} generated locally (demo export).`,
      variant: 'success',
    });
  };

  const handleDownloadRis = () => {
    const filename = `${item.id || 'xilvora-citation'}.ris`;
    triggerBlobDownload(
      filename,
      generateRisFile(item),
      'application/x-research-info-systems;charset=utf-8',
    );
    showToast({
      title: 'RIS file downloaded',
      message: `${filename} generated locally (demo export).`,
      variant: 'success',
    });
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % CITATION_FORMATS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex =
        (index - 1 + CITATION_FORMATS.length) % CITATION_FORMATS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = CITATION_FORMATS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const nextFormat = CITATION_FORMATS[nextIndex];
    setSelectedFormat(nextFormat);
    setCopied(false);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <section
      aria-label="Citation Generator"
      className="rounded-card border border-border bg-page"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2.5">
        <div
          role="tablist"
          aria-label="Citation styles"
          className="flex flex-nowrap items-center gap-1 overflow-x-auto"
        >
          {CITATION_FORMATS.map((format, index) => {
            const isSelected = selectedFormat === format;
            return (
              <button
                key={format}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`${baseId}-tab-${format}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${baseId}-panel`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => {
                  setSelectedFormat(format);
                  setCopied(false);
                }}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`min-h-[42px] shrink-0 border-b-2 px-3.5 py-2 text-xs font-bold transition-colors ${
                  isSelected
                    ? 'border-lime bg-page text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {format}
              </button>
            );
          })}
        </div>

        {onOpenCitationModal && (
          <button
            type="button"
            onClick={onOpenCitationModal}
            className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <span>Expand Citation View</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${selectedFormat}`}
        className={compact ? 'p-3.5' : 'p-4'}
      >
        <pre
          className={`whitespace-pre-wrap break-words rounded-editorial border border-border bg-surface p-3 text-ink ${
            selectedFormat === 'BibTeX'
              ? 'font-mono text-xs leading-relaxed'
              : 'font-editorial text-sm leading-relaxed'
          }`}
        >
          {citationText}
        </pre>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-lime px-5 py-2 text-xs font-bold text-ink transition-colors hover:bg-lime-hover"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Copied {selectedFormat}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Citation</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadBib}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ink bg-page px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download .bib</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadRis}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ink bg-page px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download .ris</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default CitationBlock;
