import { AlertCircle } from 'lucide-react';
import { useId, type ReactNode } from 'react';

export interface FieldControlProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
  className: string;
}

interface FormFieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  /** Renders the input, select or textarea with these props. */
  children: (control: FieldControlProps) => ReactNode;
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 flex items-center gap-1 text-xs font-medium text-error">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function FormField({ label, required = false, hint, error, children }: FormFieldProps) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-navy">
        {label} {required && <span className="text-error">*</span>}
      </label>
      {hint && (
        <span id={`${id}-hint`} className="mt-0.5 block text-xs text-muted">
          {hint}
        </span>
      )}
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': described || undefined,
        className: `mt-1.5 min-h-[44px] w-full rounded-editorial border px-3 py-2 text-base text-ink ${
          error ? 'border-error bg-[#FDF5F5]' : 'border-border bg-page'
        }`,
      })}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
