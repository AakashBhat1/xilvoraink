import { describe, expect, it } from 'vitest';
import { renderRoute } from '../test/renderRoute';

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
