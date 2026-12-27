import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';

export const PRIMARY_BUTTON =
  'inline-flex min-h-[46px] items-center justify-center rounded-full bg-lime px-7 py-3 text-sm font-bold text-ink transition-all hover:bg-lime-hover disabled:cursor-not-allowed disabled:opacity-60';
export const SECONDARY_BUTTON =
  'inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-ink px-5 text-sm font-bold text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  action?: ReactNode;
}

export const TextField = forwardRef<HTMLInputElement, FieldProps>(function TextField(
  { label, error, hint, action, type = 'text', ...input },
  ref,
) {
  const id = useId();
  const messageId = `${id}-message`;
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="block text-sm font-medium text-ink">
          {label}
        </label>
        {action}
      </div>
      <div className="relative">
        <input
          {...input}
          id={id}
          ref={ref}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          className={`min-h-[46px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink ${isPassword ? 'pr-12' : ''}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((shown) => !shown)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
          >
            {visible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {(error || hint) && (
        <p id={messageId} className={`mt-1 text-xs ${error ? 'font-medium text-error' : 'text-muted'}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
});

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-card border border-error/30 bg-red-50 px-4 py-3 text-sm text-error">
      {message}
    </p>
  );
}
