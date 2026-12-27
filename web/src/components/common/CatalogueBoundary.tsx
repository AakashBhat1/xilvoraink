import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ErrorState } from './ErrorState';
import { LoadingSkeleton } from './LoadingSkeleton';

interface PageErrorBoundaryProps {
  /** Changing this value (the current path) clears a previous error. */
  resetKey: string;
  onReset: () => void;
  children: ReactNode;
}

interface PageErrorBoundaryState {
  error: Error | null;
}

class PageErrorBoundary extends Component<PageErrorBoundaryProps, PageErrorBoundaryState> {
  state: PageErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): PageErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page failed to render', error, info.componentStack);
  }

  componentDidUpdate(previous: PageErrorBoundaryProps) {
    if (this.state.error && previous.resetKey !== this.props.resetKey) {
      this.reset();
    }
  }

  reset = () => {
    this.props.onReset();
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <div className="px-4">
          <ErrorState
            title="This page could not be loaded"
            message="The publishing catalogue is not responding right now. Check your connection and try again."
            onRetry={this.reset}
          />
        </div>
      );
    }
    return this.props.children;
  }
}

/** Loading skeleton and retryable error state for every page that reads the catalogue. */
export function CatalogueBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <PageErrorBoundary resetKey={pathname} onReset={reset}>
          <Suspense fallback={<LoadingSkeleton variant="page" />}>{children}</Suspense>
        </PageErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
