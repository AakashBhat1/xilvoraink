import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ToastItem } from '../types/search';

const DEFAULT_TOAST_DURATION_MS = 4500;
const MAX_ACTIVE_TOASTS = 5;

export interface ToastContextValue {
  toasts: ToastItem[];
  showToast: (toast: Omit<ToastItem, 'id'>) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

function createToastId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const clearTimer = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing !== undefined) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
  }, []);

  const dismissToast = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    },
    [clearTimer],
  );

  const showToast = useCallback(
    (toast: Omit<ToastItem, 'id'>): string => {
      const id = createToastId();
      const duration = toast.durationMs ?? DEFAULT_TOAST_DURATION_MS;
      const nextToast: ToastItem = { ...toast, id };

      setToasts((prev) => {
        const updated = [...prev, nextToast];
        if (updated.length > MAX_ACTIVE_TOASTS) {
          const evicted = updated.slice(0, updated.length - MAX_ACTIVE_TOASTS);
          for (const item of evicted) {
            clearTimer(item.id);
          }
          return updated.slice(updated.length - MAX_ACTIVE_TOASTS);
        }
        return updated;
      });

      if (duration > 0) {
        const timerId = setTimeout(() => {
          dismissToast(id);
        }, duration);
        timersRef.current.set(id, timerId);
      }

      return id;
    },
    [clearTimer, dismissToast],
  );

  useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      for (const timerId of activeTimers.values()) {
        clearTimeout(timerId);
      }
      activeTimers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      toasts,
      showToast,
      dismissToast,
    }),
    [toasts, showToast, dismissToast],
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
