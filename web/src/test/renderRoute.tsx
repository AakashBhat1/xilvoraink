import { QueryClientProvider } from '@tanstack/react-query';
import { render, within } from '@testing-library/react';
import { MotionConfig } from 'framer-motion';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../App';
import { createQueryClient } from '../api/queryClient';
import { LibraryProvider } from '../context/LibraryContext';
import { ToastProvider } from '../context/ToastContext';

/** Renders the whole app at a route, with a fresh query cache. */
export function renderRoute(initialRoute: string) {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retry: false },
  });
  const view = render(
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <MemoryRouter initialEntries={[initialRoute]}>
          <ToastProvider>
            <LibraryProvider>
              <App />
            </LibraryProvider>
          </ToastProvider>
        </MemoryRouter>
      </MotionConfig>
    </QueryClientProvider>,
  );
  const main = view.container.querySelector('main');
  if (!main) {
    throw new Error('Expected <main> landmark in App shell');
  }
  return { ...view, mainScope: within(main) };
}
