import { expect, test } from '@playwright/test';

const SMOKE_ROUTES: Array<{ path: string; heading: RegExp }> = [
  { path: '/', heading: /Publish and discover the research/i },
  { path: '/journals', heading: /Journals/i },
  { path: '/books', heading: /Books & Monographs Catalog/i },
  { path: '/articles', heading: /Articles/i },
  { path: '/search', heading: /Search & Advanced Discovery/i },
  { path: '/authors', heading: /Publish your research with\s+confidence/i },
  { path: '/librarians', heading: /Build future-ready academic collections/i },
  { path: '/publish-with-us', heading: /Bring Your Research and Ideas to the World/i },
  { path: '/submit-proposal/book', heading: /Submit a Book Proposal/i },
  { path: '/cart', heading: /Your Cart/i },
  { path: '/sign-in', heading: /Knowledge, published beautifully\./i },
];

for (const route of SMOKE_ROUTES) {
  test(`renders ${route.path} with HTTP 200, visible heading, and zero console/page errors`, async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    const response = await page.goto(route.path);
    expect(response).not.toBeNull();
    expect(response?.status()).toBe(200);

    const heading = page.getByRole('heading', { level: 1, name: route.heading }).first();
    await expect(heading).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
}
