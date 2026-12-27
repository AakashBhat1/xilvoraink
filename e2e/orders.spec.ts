import { expect, type Page } from '@playwright/test';
import { emailedLink, newEmail, register, serverTool, signIn, test, turnOnTwoFactor } from './support';

async function fillCheckout(page: Page) {
  await page.goto('/books');
  await page.locator('article h3 a').first().click();
  await page.getByRole('button', { name: /^Add to Cart/ }).first().click();
  await page.goto('/checkout');
  await page.getByLabel('Billing Address *').fill('1 Library Road');
  await page.getByLabel('City *').fill('Pune');
  await page.getByLabel('Country *').fill('India');
  await page.getByRole('checkbox', { name: /I want to place this order/ }).check();
}

/** Nothing may stick out sideways on a small screen. */
async function expectToFitPhone(page: Page) {
  const desktop = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
    .toBe(0);
  if (desktop) await page.setViewportSize(desktop);
}

const orderNumber = (page: Page): string => page.url().split('/').at(-1) ?? '';

test('an order is saved, emailed, listed, and private', async ({ page, browser }) => {
  const email = newEmail();
  await register(page, email, 'Order Person');
  await page.goto('/books');
  await page.locator('article h3 a').first().click();
  await page.getByRole('button', { name: /^Add to Cart/ }).first().click();
  await page.goto('/cart');
  await page.getByLabel('Promo or institutional code').fill('scholar15');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('Discount (SCHOLAR15)')).toBeVisible();
  await page.getByRole('link', { name: 'Proceed to Checkout' }).click();
  await page.getByLabel('Billing Address *').fill('1 Library Road');
  await page.getByLabel('City *').fill('Pune');
  await page.getByLabel('Country *').fill('India');
  await page.getByRole('checkbox', { name: /I want to place this order/ }).check();
  await page.getByRole('button', { name: 'Place Order' }).click();
  await expect(page.getByRole('heading', { name: 'We Received Your Order' })).toBeVisible();
  await expect(page.getByText('Awaiting payment', { exact: true })).toBeVisible();
  const number = orderNumber(page);
  expect(number).toMatch(/^XLV-ORD-\d{4}-\d{6}$/);
  expect(serverTool('mail')).toContain(`We received your order ${number}`);

  await page.goto('/account');
  await expect(page.getByRole('link', { name: `View order ${number}` })).toBeVisible();
  await page.goto('/cart');
  await expect(page.getByText('Your cart is empty')).toBeVisible();

  const stranger = await browser.newPage();
  await register(stranger, newEmail());
  await stranger.goto(`/order-confirmation/${number}`);
  await expect(stranger.getByRole('heading', { name: 'Order Not Found' })).toBeVisible();
  await stranger.close();
});

test('an order whose answer is lost is found again and not placed twice', async ({ page }) => {
  await register(page, newEmail());
  await fillCheckout(page);
  await expectToFitPhone(page);
  let sent = 0;
  await page.route('**/api/v1/orders', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    sent += 1;
    // The server saves the order, and then the connection breaks.
    await route.fetch();
    return route.abort('connectionreset');
  });
  let refused = 0;
  await page.route('**/api/v1/orders/attempts/*', async (route) => {
    refused += 1;
    if (refused === 1) return route.abort('connectionreset');
    return route.continue();
  });
  await page.getByRole('button', { name: 'Place Order' }).click();
  await expect(page.getByText('We are checking your order.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'We Received Your Order' })).toBeVisible();
  expect(sent).toBe(1);
  const number = orderNumber(page);
  await page.goto('/account');
  await expect(page.getByRole('heading', { name: 'Your Orders (1)' })).toBeVisible();
  await expect(page.getByRole('link', { name: `View order ${number}` })).toBeVisible();
});

test('no order is placed when someone else signs in while checkout is open', async ({ page, context }) => {
  const other = newEmail();
  await register(page, other);
  await page.goto('/account');
  await page.getByRole('button', { name: 'Sign out', exact: true }).first().click();
  await expect(page).toHaveURL(/\/login$/);
  await register(page, newEmail());
  await fillCheckout(page);
  const button = page.getByRole('button', { name: 'Place Order' });
  await expect(button).toBeEnabled();

  // Signs in through the server alone, so the open page cannot notice.
  const response = await context.request.post('/api/v1/auth/sign-in', {
    data: { email: other, password: 'correct horse battery', remember: false },
    headers: { origin: new URL(page.url()).origin },
  });
  expect(response.status()).toBe(200);
  const answer = page.waitForResponse((r) => r.url().endsWith('/api/v1/orders') && r.request().method() === 'POST');
  await button.click();
  expect((await answer).status()).toBe(409);
  await page.goto('/account');
  await expect(page.getByRole('heading', { name: 'Your Orders (0)' })).toBeVisible();
});

test('messages and the newsletter reach staff, who can handle them', async ({ page }) => {
  const visitor = newEmail();
  await page.goto('/contact');
  const main = page.getByRole('main');
  await main.getByLabel(/Full Name/).fill('Curious Visitor');
  await main.getByLabel(/Email Address/).fill(visitor);
  await main.getByLabel(/^Subject/).fill('Question about journals');
  await main.getByLabel(/^Message/).fill('How long does a review take on average?');
  await main.getByRole('checkbox').check();
  await main.getByRole('button', { name: 'Send Message' }).click();
  await expect(main.getByRole('heading', { name: 'We Received Your Message' })).toBeVisible();
  const reference = (await main.getByText(/^XLV-INQ-\d{4}-\d{6}$/).textContent()) ?? '';

  await page.getByRole('contentinfo').getByLabel(/newsletter by email/).fill(visitor);
  await page.getByRole('contentinfo').getByRole('button', { name: 'Subscribe' }).click();
  await expect(page.getByRole('contentinfo').getByRole('status')).toContainText(visitor);
  await page.goto(await emailedLink(visitor, '/newsletter/confirm'));
  await page.getByRole('button', { name: 'Yes, subscribe me' }).click();
  await expect(page.getByText(/You are subscribed/)).toBeVisible();

  const staff = newEmail();
  await register(page, staff, 'Inbox Editor');
  serverTool('staff', 'grant', '--email', staff, '--role', 'editor');
  await signIn(page, staff);
  await expect(page).toHaveURL(/\/account$/);
  await turnOnTwoFactor(page);
  await page.getByRole('link', { name: 'Staff Inbox' }).click();
  await page.getByRole('link', { name: /^Messages/ }).click();
  // Changing tabs empties the search box, so wait for it.
  await expect(page.getByRole('link', { name: /^Messages/ })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('searchbox', { name: /Search by number/ }).fill(reference);
  await page.getByRole('searchbox', { name: /Search by number/ }).press('Enter');
  await expect(page.getByText('How long does a review take on average?')).toBeVisible();
  await expectToFitPhone(page);
  await page.getByRole('button', { name: `Mark ${reference} as handled` }).click();
  await expect(page.getByRole('button', { name: `Reopen ${reference}` })).toBeVisible();

  await page.getByRole('link', { name: /^Newsletter/ }).click();
  await page.getByRole('button', { name: `Remove ${visitor}` }).click();
  await page.getByRole('button', { name: 'Yes, remove' }).click();
  await expect(page.getByText(`${visitor} was removed`)).toBeVisible();
});
