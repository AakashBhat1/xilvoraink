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
  { path: '/contact', heading: /Contact Xilvora Ink/i },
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

test('book cards in the list view give their text a readable width', async ({ page }) => {
  await page.goto('/books');
  const title = page.locator('article h3').first();
  await expect(title).toBeVisible();
  const box = await title.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThan(200);
});

test('search runs on the server and opens a result', async ({ page }) => {
  await page.goto('/');
  const box = page.locator('main input[type="search"]').first();
  await box.fill('quantum');
  const searched = page.waitForResponse((response) => response.url().includes('/api/v1/search?'));
  await box.press('Enter');
  expect((await searched).status()).toBe(200);
  await expect(page).toHaveURL(/\/search\?q=quantum/);
  await expect(page.getByRole('main').locator('article').first()).toBeVisible();
});

test('article page source carries Google Scholar metadata', async ({ page, request }) => {
  const list = await request.get('/api/v1/articles?limit=1');
  const { data } = (await list.json()) as { data: { slug: string; title: string }[] };
  const article = data[0]!;
  const source = await (await request.get(`/articles/${article.slug}`)).text();
  expect(source).toContain('name="citation_title"');
  await page.goto(`/articles/${article.slug}`);
  await expect(page.getByRole('heading', { level: 1, name: article.title })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `http://127.0.0.1:4173/articles/${article.slug}`,
  );
});
