import { ShieldCheck } from 'lucide-react';

export interface DeclarationItemConfig {
  key: string;
  label: string;
  helperText?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  error?: string;
}

export interface DeclarationChecklistProps {
  title?: string;
  subtitle?: string;
  items: DeclarationItemConfig[];
}

export function DeclarationChecklist({
  title = 'Declarations, Publication Ethics & Privacy Consent',
  subtitle = 'Review and confirm each scholarly responsibility and non-guarantee notice prior to submission.',
  items,
}: DeclarationChecklistProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-card border border-border bg-surface p-5">
        <div className="flex items-center gap-2 text-ink">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <h3 className="text-base font-bold">{title}</h3>
        </div>
        <p className="mt-1.5 text-xs text-muted">{subtitle}</p>
        <p className="mt-2 text-xs font-medium text-charcoal">
          Notice: Proposal submission initiates editorial evaluation only. It does not guarantee acceptance, publication within a fixed timeframe, DOI registration, or indexing in Scopus, Web of Science, PubMed, IEEE Xplore, or SpringerLink. Personal data entered here is stored strictly locally for demonstration.
        </p>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <label
            key={item.key}
            className={`flex cursor-pointer items-start gap-3 rounded-card border p-4 transition-colors ${
              item.checked
                ? 'border-ink bg-page'
                : 'border-border bg-page hover:border-charcoal'
            }`}
          >
            <input
              type="checkbox"
              checked={item.checked}
              onChange={(e) => item.onChange(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#050505]"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">
                {item.label}
              </span>
              {item.helperText && (
                <span className="mt-0.5 block text-xs text-muted">
                  {item.helperText}
                </span>
              )}
              {item.error && (
                <span className="mt-1 block text-xs font-semibold text-error">
                  {item.error}
                </span>
              )}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
