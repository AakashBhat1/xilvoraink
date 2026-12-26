import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { ToastItem, ToastVariant } from '../../types/search';

export interface ToastNotificationProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const VARIANT_STYLES: Record<
  ToastVariant,
  { border: string; iconColor: string; bg: string; label: string }
> = {
  success: {
    border: 'border-l-4 border-l-success border-border',
    iconColor: 'text-success',
    bg: 'bg-white',
    label: 'Success',
  },
  info: {
    border: 'border-l-4 border-l-ink border-border',
    iconColor: 'text-ink',
    bg: 'bg-page',
    label: 'Information',
  },
  warning: {
    border: 'border-l-4 border-l-warning border-border',
    iconColor: 'text-warning',
    bg: 'bg-white',
    label: 'Warning',
  },
  error: {
    border: 'border-l-4 border-l-error border-border',
    iconColor: 'text-error',
    bg: 'bg-white',
    label: 'Error',
  },
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  const cls = `h-5 w-5 shrink-0 ${VARIANT_STYLES[variant].iconColor}`;
  switch (variant) {
    case 'success':
      return <CheckCircle2 className={cls} aria-hidden="true" />;
    case 'warning':
      return <AlertTriangle className={cls} aria-hidden="true" />;
    case 'error':
      return <XCircle className={cls} aria-hidden="true" />;
    case 'info':
    default:
      return <Info className={cls} aria-hidden="true" />;
  }
}

export function ToastNotification({
  toasts,
  onDismiss,
}: ToastNotificationProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => {
        const style = VARIANT_STYLES[toast.variant];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-card border p-3.5 shadow-lg ${style.border} ${style.bg}`}
          >
            <div className="mt-0.5">
              <ToastIcon variant={toast.variant} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-navy">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label={`Dismiss ${toast.title}`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-editorial text-muted transition-colors hover:bg-surface hover:text-navy"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default ToastNotification;
