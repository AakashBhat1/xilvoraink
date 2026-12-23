import type { ReactNode } from 'react';

export function ProposalFormSection({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function ProposalField({
  label,
  required,
  helper,
  error,
  htmlFor,
  children,
}: {
  label: string;
  required?: boolean;
  helper?: string;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-xs font-semibold text-charcoal"
      >
        {label} {required && <span className="text-error">*</span>}
      </label>
      {children}
      {helper && !error && (
        <p className="mt-1 text-[11px] text-muted">{helper}</p>
      )}
      {error && (
        <p role="alert" className="mt-1 text-xs font-semibold text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export const INPUT_CLASS =
  'min-h-[44px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none';

export const TEXTAREA_CLASS =
  'w-full rounded-card border border-border bg-page p-3.5 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-ink focus:outline-none';
