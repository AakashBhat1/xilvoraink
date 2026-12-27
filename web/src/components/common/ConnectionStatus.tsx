import { useIsFetching } from '@tanstack/react-query';
import { WifiOff } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useToast } from '../../context/ToastContext';
import { STORAGE_FAILED_EVENT } from '../../store/browserStorage';
import { useIsPageLoading } from '../../utils/lazyPage';

const SHOW_PROGRESS_AFTER_MS = 400;

function subscribe(listener: () => void): () => void {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
}

export function useIsOnline(): boolean {
  return useSyncExternalStore(subscribe, () => navigator.onLine);
}

/** Tells visitors when they are offline, when something is loading and when nothing can be saved. */
export function ConnectionStatus() {
  const online = useIsOnline();
  const { showToast } = useToast();
  const isPageLoading = useIsPageLoading();
  // Background refreshes of data already on screen are not worth a progress bar.
  const isDataLoading = useIsFetching({ predicate: (query) => query.state.data === undefined }) > 0;
  const busy = online && (isPageLoading || isDataLoading);
  const [showProgress, setShowProgress] = useState(false);

  useEffect(() => {
    if (!busy) {
      setShowProgress(false);
      return undefined;
    }
    const timer = setTimeout(() => setShowProgress(true), SHOW_PROGRESS_AFTER_MS);
    return () => clearTimeout(timer);
  }, [busy]);

  useEffect(() => {
    const warn = () =>
      showToast({
        title: 'Your browser could not save this',
        message: 'Its storage is full or turned off. Changes will be lost when you close this page.',
        variant: 'error',
      });
    window.addEventListener(STORAGE_FAILED_EVENT, warn);
    return () => window.removeEventListener(STORAGE_FAILED_EVENT, warn);
  }, [showToast]);

  return (
    <>
      <div role="status" className="sticky top-0 z-[60]">
        {!online && (
          <p className="flex items-center justify-center gap-2 bg-ink px-4 py-2.5 text-center text-sm font-medium text-page">
            <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>You are offline. Pages will load when you are connected again.</span>
          </p>
        )}
      </div>
      {showProgress && (
        <div role="progressbar" aria-label="Loading" className="fixed inset-x-0 top-0 z-[70] h-1 overflow-hidden bg-surface-soft">
          <div className="h-full w-1/3 animate-pulse bg-olive" />
        </div>
      )}
    </>
  );
}
