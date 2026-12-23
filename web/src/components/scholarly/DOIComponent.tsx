import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export interface DOIComponentProps {
  doi: string;
  label?: string;
  compact?: boolean;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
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

export function DOIComponent({
  doi,
  label = 'Sample DOI (Demo)',
  compact = false,
}: DOIComponentProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(doi);
    if (ok) {
      setCopied(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => setCopied(false), 2200);
      showToast({
        title: 'Sample DOI copied',
        message: `${doi} (Demonstration identifier copied to clipboard)`,
        variant: 'success',
      });
    } else {
      showToast({
        title: 'Copy unavailable',
        message: `Please copy the sample DOI manually: ${doi}`,
        variant: 'warning',
      });
    }
  };

  if (compact) {
    return (
      <div className="inline-flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="font-medium text-ink">{label}:</span>
        <code className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[11px] text-ink break-all">
          {doi}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${label} ${doi}`}
          className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-border bg-page px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              <span className="text-success">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3">
      <div className="min-w-0 flex-1">
        <span className="block text-[11px] font-bold uppercase tracking-wide text-muted">
          {label}
        </span>
        <code className="mt-0.5 block font-mono text-sm text-ink break-all">
          {doi}
        </code>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy ${label} ${doi}`}
        className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-ink bg-page px-4 py-2 text-xs font-bold text-ink transition-colors hover:bg-lime"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-success" aria-hidden="true" />
            <span className="text-success">Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span>Copy Sample DOI</span>
          </>
        )}
      </button>
    </div>
  );
}

export default DOIComponent;
