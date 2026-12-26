import { render, within } from '@testing-library/react';
import { MotionConfig } from 'framer-motion';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { LibraryProvider } from '../context/LibraryContext';
import { ToastProvider } from '../context/ToastContext';

function renderRoute(initialRoute: string) {
  const view = render(
    <MotionConfig reducedMotion="user">
      <MemoryRouter initialEntries={[initialRoute]}>
        <ToastProvider>
          <LibraryProvider>
            <App />
          </LibraryProvider>
        </ToastProvider>
      </MemoryRouter>
    </MotionConfig>,
  );
  const main = view.container.querySelector('main');
  if (!main) {
    throw new Error('Expected <main> landmark in App shell');
  }
  return { ...view, mainScope: within(main) };
}

const FIND_OPTIONS = { timeout: 10000 };

describe('App routing under MemoryRouter', () => {
  it('renders HomePage at "/" without errors', async () => {
    const { mainScope } = renderRoute('/');
    const heading = await mainScope.findByRole(
      'heading',
      {
        level: 1,
        name: /Publish and discover the research/i,
      },
      FIND_OPTIONS,
    );
    expect(heading).toBeInTheDocument();
  });

  it('renders BooksCatalogPage at "/books" without errors', async () => {
    const { mainScope } = renderRoute('/books');
    const heading = await mainScope.findByRole(
      'heading',
      {
        level: 1,
        name: /Books & Monographs Catalog/i,
      },
      FIND_OPTIONS,
    );
    expect(heading).toBeInTheDocument();
  });

  it('renders JournalsDirectoryPage at "/journals" without errors', async () => {
    const { mainScope } = renderRoute('/journals');
    const heading = await mainScope.findByRole(
      'heading',
      {
        level: 1,
        name: /Journals/i,
      },
      FIND_OPTIONS,
    );
    expect(heading).toBeInTheDocument();
  });

  it('renders CartPage at "/cart" without errors', async () => {
    const { mainScope } = renderRoute('/cart');
    const heading = await mainScope.findByRole(
      'heading',
      {
        level: 1,
        name: /Your Cart/i,
      },
      FIND_OPTIONS,
    );
    expect(heading).toBeInTheDocument();
  });

  it('renders SubmitProposalHubPage at "/submit-proposal" without errors', async () => {
    const { mainScope } = renderRoute('/submit-proposal');
    const heading = await mainScope.findByRole(
      'heading',
      {
        level: 1,
        name: /Submit a Publishing Proposal/i,
      },
      FIND_OPTIONS,
    );
    expect(heading).toBeInTheDocument();
  });
});
