import { useState } from 'react';
import { Check, Copy, Mail, Share2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useToast } from '../../context/ToastContext';

export interface ShareButtonProps {
  title: string;
  url?: string;
  doi?: string;
}

async function copyString(text: string): Promise<boolean> {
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

export function ShareButton({ title, url, doi }: ShareButtonProps) {
  const { showToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<'url' | 'doi' | null>(null);

  const resolvedUrl =
    url ??
    (typeof window !== 'undefined'
      ? window.location.href
      : 'https://demo.xilvora.ink');

  const handleCopyUrl = async () => {
    const ok = await copyString(resolvedUrl);
    if (ok) {
      setCopiedField('url');
      showToast({
        title: 'Link copied',
        message: 'Demonstration page URL copied to clipboard.',
        variant: 'success',
      });
    }
  };

  const handleCopyDoi = async () => {
    if (!doi) return;
    const ok = await copyString(doi);
    if (ok) {
      setCopiedField('doi');
      showToast({
        title: 'Sample DOI copied',
        message: `${doi} copied to clipboard.`,
        variant: 'success',
      });
    }
  };

  const mailtoSubject = encodeURIComponent(`Xilvora Ink (Demo): ${title}`);
  const mailtoBody = encodeURIComponent(
    `${title}\n\nDemonstration Link: ${resolvedUrl}${doi ? `\nSample DOI (Demo): ${doi}` : ''}\n\nShared from Xilvora Ink Scholarly Publishing Platform (Frontend Demonstration).`,
  );

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setCopiedField(null);
          setIsOpen(true);
        }}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-editorial border border-border bg-page px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-lightBlue hover:text-primary"
      >
        <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Share</span>
      </button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Share Scholarly Record"
        subtitle={title}
        size="md"
      >
        <div className="space-y-4">
          <p className="rounded-editorial border border-border bg-surface px-3 py-2 text-xs text-muted">
            Demonstration sharing panel: links and DOIs reference the Xilvora Ink frontend prototype dataset.
          </p>

          <div>
            <label
              htmlFor="share-record-url"
              className="block text-xs font-semibold uppercase tracking-wide text-muted"
            >
              Publication URL
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <input
                id="share-record-url"
                type="text"
                readOnly
                value={resolvedUrl}
                className="min-h-[44px] flex-1 rounded-editorial border border-border bg-surface px-3 py-2 text-base text-ink"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-secondary"
              >
                {copiedField === 'url' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {doi && (
            <div>
              <label
                htmlFor="share-record-doi"
                className="block text-xs font-semibold uppercase tracking-wide text-muted"
              >
                Sample DOI (Demonstration)
              </label>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <input
                  id="share-record-doi"
                  type="text"
                  readOnly
                  value={doi}
                  className="min-h-[44px] flex-1 rounded-editorial border border-border bg-surface px-3 py-2 font-mono text-base text-navy"
                />
                <button
                  type="button"
                  onClick={handleCopyDoi}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-editorial border border-border bg-page px-4 py-2 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-lightBlue"
                >
                  {copiedField === 'doi' ? (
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
            </div>
          )}

          <div className="border-t border-border pt-3">
            <a
              href={`mailto:?subject=${mailtoSubject}&body=${mailtoBody}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial border border-border bg-page px-4 py-2 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-lightBlue"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Share via Email Client</span>
            </a>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default ShareButton;
