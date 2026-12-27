import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { createQueryClient } from './api/queryClient';
import { ToastProvider } from './context/ToastContext';
import { LibraryProvider } from './context/LibraryContext';
import { RootErrorBoundary } from './components/common/RootErrorBoundary';
import { App } from './App';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root mount element "#root" was not found in index.html.');
}

const queryClient = createQueryClient();

createRoot(rootElement).render(
  <StrictMode>
    <RootErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <ToastProvider>
            <LibraryProvider>
              <App />
            </LibraryProvider>
          </ToastProvider>
        </BrowserRouter>
      </MotionConfig>
    </QueryClientProvider>
    </RootErrorBoundary>
  </StrictMode>,
);
