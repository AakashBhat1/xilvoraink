import { Download } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export interface DownloadButtonProps {
  title: string;
  formatLabel?: string;
  fileContentGenerator?: () => string;
  filename?: string;
  variant?: 'primary' | 'secondary';
}

function sanitizeFilename(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9.-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'xilvora-demo-document'
  );
}

export function DownloadButton({
  title,
  formatLabel = 'Summary TXT',
  fileContentGenerator,
  filename,
  variant = 'primary',
}: DownloadButtonProps) {
  const { showToast } = useToast();

  const handleDownload = () => {
    const resolvedFilename = filename ?? `${sanitizeFilename(title)}-demo.txt`;
    const content = fileContentGenerator
      ? fileContentGenerator()
      : [
          'Xilvora Ink — Client-Side Demonstration Download',
          '==================================================',
          `Title: ${title}`,
          `Format: ${formatLabel}`,
          `Generated: ${new Date().toISOString()}`,
          '',
          'Notice: This file was generated locally in your browser as a',
          'demonstration export. No live server file transfer occurred.',
          '',
        ].join('\n');

    const mimeType = resolvedFilename.endsWith('.bib')
      ? 'application/x-bibtex;charset=utf-8'
      : resolvedFilename.endsWith('.ris')
        ? 'application/x-research-info-systems;charset=utf-8'
        : resolvedFilename.endsWith('.tsv')
          ? 'text/tab-separated-values;charset=utf-8'
          : resolvedFilename.endsWith('.tex')
            ? 'application/x-tex;charset=utf-8'
            : 'text/plain;charset=utf-8';

    try {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = resolvedFilename;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      showToast({
        title: 'Demo download started',
        message: `${resolvedFilename} (${formatLabel}) generated locally in browser.`,
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Download failed',
        message: 'Your browser blocked the client-side Blob download.',
        variant: 'error',
      });
    }
  };

  const baseStyles =
    variant === 'primary'
      ? 'bg-primary text-white border-primary hover:bg-secondary hover:border-secondary'
      : 'bg-page text-primary border-border hover:border-primary hover:bg-lightBlue';

  return (
    <button
      type="button"
      onClick={handleDownload}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-editorial border px-4 py-2 text-sm font-semibold transition-colors ${baseStyles}`}
    >
      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Demo Download ({formatLabel})</span>
    </button>
  );
}

export default DownloadButton;
