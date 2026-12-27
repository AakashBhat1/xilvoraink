import { Component, type ErrorInfo, type ReactNode } from 'react';

const STORED_DATA_PREFIX = 'xilvora_';

interface RootErrorBoundaryState {
  failed: boolean;
}

function removeStoredData(): void {
  try {
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith(STORED_DATA_PREFIX))
      .forEach((key) => window.localStorage.removeItem(key));
  } catch (error: unknown) {
    console.warn('Browser storage cannot be cleared', error);
  }
}

/** Last resort when even the header fails: never leave the visitor with a blank page. */
export class RootErrorBoundary extends Component<{ children: ReactNode }, RootErrorBoundaryState> {
  state: RootErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): RootErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('The site failed to render', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const button = 'min-h-[44px] rounded-full border border-ink px-5 text-sm font-bold text-ink';
    return (
      <main className="mx-auto max-w-xl space-y-4 px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-ink">Something went wrong</h1>
        <p className="text-sm text-charcoal">
          Reload the page. If that does not help, clear what this site saved in your browser. That
          empties your cart and removes drafts saved here. Your account is not affected.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" className={button} onClick={() => window.location.reload()}>
            Reload
          </button>
          <button
            type="button"
            className={button}
            onClick={() => {
              removeStoredData();
              window.location.reload();
            }}
          >
            Clear saved data and reload
          </button>
        </div>
      </main>
    );
  }
}
