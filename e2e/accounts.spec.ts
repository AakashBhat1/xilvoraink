import { expect } from '@playwright/test';
import { emailedLink, newEmail, PASSWORD, register, serverTool, signIn, test, turnOnTwoFactor } from './support';

test('buying needs an account, and the cart survives signing in', async ({ page, browser }) => {
  const email = newEmail();
  const other = await browser.newPage();
  await register(other, email);
  await other.close();

  await page.goto('/books');
  await page.locator('article h3 a').first().click();
  await page.getByRole('button', { name: /add to cart/i }).first().click();
  await page.goto('/checkout');
  await expect(page).toHaveURL(/\/login\?next=%2Fcheckout$/);
  await expect(page.getByText('Please sign in to order. Your cart is kept.')).toBeVisible();
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByLabel('Email Address *')).toHaveValue(email);
});

test('the next person on a shared computer sees nothing of the last one', async ({ page }) => {
  await register(page, newEmail(), 'Alpha Person');
  await page.goto('/articles');
  await page.getByRole('button', { name: 'Save', exact: true }).first().click();
  await page.goto('/saved');
  await expect(page.getByRole('heading', { name: 'Saved Publications (1)' })).toBeVisible();

  await page.goto('/account');
  await page.getByRole('button', { name: 'Sign out', exact: true }).first().click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto('/account');
  await expect(page.getByText('Not signed in')).toBeVisible();
  await expect(page.getByText('Alpha Person')).toHaveCount(0);
  await register(page, newEmail(), 'Beta Person');
  await page.goto('/saved');
  await expect(page.getByRole('heading', { name: 'Saved Publications (0)' })).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('Alpha');
});

test('signing out in one tab signs the other out too', async ({ page, context }) => {
  await register(page, newEmail(), 'Two Tabs');
  const second = await context.newPage();
  await second.goto('/books');
  await expect(second.getByRole('link', { name: 'Two Tabs' })).toBeVisible();
  await page.goto('/account');
  await page.getByRole('button', { name: 'Sign out', exact: true }).first().click();
  await expect(second.getByRole('link', { name: 'Two Tabs' })).toHaveCount(0);
  await second.goto('/articles');
  await second.locator('article h3 a').first().click();
  await page.goto('/account');
  await expect(page.getByText('Not signed in')).toBeVisible();
});

test('a forgotten password can be replaced with the emailed link', async ({ page }) => {
  const email = newEmail();
  await register(page, email);
  await page.goto('/account');
  await page.getByRole('button', { name: 'Sign out', exact: true }).first().click();
  await page.getByRole('button', { name: 'Forgot password?' }).click();
  await page.getByLabel('Email address').fill(email);
  await page.getByRole('button', { name: 'Send the link' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
  await page.goto(await emailedLink(email, '/reset-password'));
  await page.getByLabel('New password').fill('another good password');
  await page.getByRole('button', { name: 'Save new password' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await signIn(page, email);
  await expect(page.getByRole('alert')).toHaveText('The email address or password is not correct.');
  await signIn(page, email, 'another good password');
  await expect(page).toHaveURL(/\/account$/);
});

test('the staff area needs a staff role and two-factor sign-in', async ({ page }) => {
  const email = newEmail();
  await page.goto('/admin/proposals');
  await expect(page).toHaveURL(/\/login/);
  await register(page, email);
  await page.goto('/admin/proposals');
  await expect(page.getByRole('heading', { name: 'This page is for staff' })).toBeVisible();

  serverTool('staff', 'grant', '--email', email, '--role', 'editor');
  await signIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  const recoveryCode = await turnOnTwoFactor(page);
  await page.goto('/admin/proposals');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Proposal|Editorial/);

  await page.goto('/account');
  await page.getByRole('button', { name: 'Sign out', exact: true }).first().click();
  await signIn(page, email);
  await page.getByLabel('Code', { exact: true }).fill(recoveryCode);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/\/account$/);
});

test('losing the connection is explained, and pages recover by themselves', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await context.setOffline(true);
  await expect(page.getByText(/You are offline\. Pages will load/)).toBeVisible();
  await page.getByRole('contentinfo').getByRole('link', { name: /about/i }).first().click();
  await expect(page.getByRole('heading', { name: 'You are offline' })).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByRole('heading', { name: 'You are offline' })).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  // A second time soon after, on another page: a failed download must not be remembered.
  await context.setOffline(true);
  await page.getByRole('contentinfo').getByRole('link', { name: /contact/i }).first().click();
  await expect(page.getByRole('heading', { name: 'You are offline' })).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByRole('heading', { level: 1, name: /contact/i })).toBeVisible();
});

test('after an update, an open tab reloads itself once to get the new files', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  let refused = 0;
  await page.route(/\/assets\/CartPage-.*\.js/, async (route) => {
    refused += 1;
    if (refused <= 2) await route.fulfill({ status: 404, body: '' });
    else await route.continue();
  });
  await page.getByRole('link', { name: /cart/i }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: /Your Cart/i })).toBeVisible();
});
