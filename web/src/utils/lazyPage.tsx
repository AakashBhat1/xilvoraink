import { lazy, useSyncExternalStore, type ComponentType } from 'react';

const RETRY_DELAY_MS = 500;
const RELOAD_MARK = 'xilvora_reloaded_for_update';
const RELOAD_AGAIN_AFTER_MS = 60_000;

/** The code of a page could not be downloaded. */
export class PageLoadError extends Error {
  constructor(cause: unknown) {
    super('The page could not be downloaded.', { cause });
    this.name = 'PageLoadError';
  }
}

let loadingPages = 0;
const listeners = new Set<() => void>();
const changeLoading = (by: number) => {
  loadingPages += by;
  listeners.forEach((listener) => listener());
};

/** True while the code of a page is being downloaded. */
export function useIsPageLoading(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => loadingPages > 0,
  );
}

/** After an update the files an open tab knows are gone. One reload gets the new ones. */
function reloadOnce(): boolean {
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_MARK) ?? 0);
    if (Date.now() - last < RELOAD_AGAIN_AFTER_MS) return false;
    window.sessionStorage.setItem(RELOAD_MARK, String(Date.now()));
  } catch {
    // Without storage a reload could repeat forever, so leave it to the visitor.
    return false;
  }
  window.location.reload();
  return true;
}

async function load<T>(importPage: () => Promise<T>): Promise<T> {
  changeLoading(1);
  try {
    return await importPage().catch(async () => {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      return importPage();
    });
  } catch (error: unknown) {
    if (navigator.onLine && reloadOnce()) {
      return await new Promise<T>(() => undefined);
    }
    throw new PageLoadError(error);
  } finally {
    changeLoading(-1);
  }
}

const failedPages = new Set<() => void>();

/** Lets pages that failed to download try again. Not automatic, or a failure would repeat forever. */
export function retryFailedPages(): void {
  failedPages.forEach((retry) => retry());
  failedPages.clear();
}

/** Like `React.lazy`, which remembers a failed download forever, but `retryFailedPages` clears that. */
export function lazyPage<T>(importPage: () => Promise<{ default: T }>): T {
  const create = (): ComponentType =>
    lazy(async () => {
      try {
        return (await load(importPage)) as unknown as { default: ComponentType };
      } catch (error: unknown) {
        failedPages.add(() => {
          Current = create();
        });
        throw error;
      }
    });
  let Current = create();
  function LazyPage(props: object) {
    const Page = Current;
    return <Page {...props} />;
  }
  return LazyPage as unknown as T;
}
