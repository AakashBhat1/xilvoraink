import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ApiError, ApiTimeoutError } from '../../api/client';
import { PageLoadError, retryFailedPages } from '../../utils/lazyPage';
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

function describePageError(error: Error): { title: string; message: string } {
  if (!navigator.onLine) {
    return {
      title: 'You are offline',
      message: 'This page will open by itself when you are connected again.',
    };
  }
  if (error instanceof PageLoadError) {
    return {
      title: 'This page could not be downloaded',
      message: 'Check your connection and try again. If it keeps failing, reload the page.',
    };
  }
  if (error instanceof ApiError || error instanceof ApiTimeoutError || error instanceof TypeError) {
    return {
      title: 'This page could not be loaded',
      message: 'The publishing catalogue is not responding right now. Please try again.',
    };
  }
  return { title: 'Something went wrong on this page', message: 'Please try again.' };
}

class PageErrorBoundary extends Component<PageErrorBoundaryProps, PageErrorBoundaryState> {
  state: PageErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): PageErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page failed to render', error, info.componentStack);
  }

  componentDidMount() {
    window.addEventListener('online', this.resetAfterError);
  }

  componentWillUnmount() {
    window.removeEventListener('online', this.resetAfterError);
  }

  resetAfterError = () => {
    if (this.state.error) this.reset();
  };

  componentDidUpdate(previous: PageErrorBoundaryProps) {
    if (this.state.error && previous.resetKey !== this.props.resetKey) {
      this.reset();
    }
  }

  reset = () => {
    retryFailedPages();
    this.props.onReset();
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <div className="px-4">
          <ErrorState {...describePageError(this.state.error)} onRetry={this.reset} />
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
