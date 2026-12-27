import { execFileSync } from 'node:child_process';
import { randomInt, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test as base, type Page } from '@playwright/test';
import { E2E_ENV_FILE } from './database.mjs';

/** Each test is a visitor from its own network, so together they stay below the request limits. */
export const test = base.extend({
  extraHTTPHeaders: async ({ extraHTTPHeaders }, provide) => {
    const address = `10.${[0, 0, 0].map(() => String(randomInt(256))).join('.')}`;
    await provide({ ...extraHTTPHeaders, 'CF-Connecting-IP': address });
  },
});

export const PASSWORD = 'correct horse battery';

const serverEnv = () => ({
  ...process.env,
  NODE_ENV: 'test',
  ...(JSON.parse(readFileSync(E2E_ENV_FILE, 'utf8')) as Record<string, string>),
});

/** Runs one of the server's own command-line tools, as an administrator would. */
export const serverTool = (tool: string, ...args: string[]) =>
  execFileSync(process.execPath, [`server/dist/${tool}.js`, ...args], { env: serverEnv(), encoding: 'utf8' });

export async function emailedLink(email: string, page: string): Promise<string> {
  let link = '';
  await expect
    .poll(() => {
      const message = serverTool('mail').split('\n---\n').find((text) => text.includes(`To: ${email}`) && text.includes(page));
      link = message?.match(/https?:\/\/\S+#token=\S+/)?.[0] ?? '';
      return link;
    })
    .not.toBe('');
  return link;
}

export const newEmail = () => `reader-${randomUUID().slice(0, 8)}@example.com`;

export async function register(page: Page, email: string, name = 'Test Reader') {
  await page.goto('/register');
  await page.getByLabel('Full name').fill(name);
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
  await page.goto(await emailedLink(email, '/verify-email'));
  await expect(page).toHaveURL(/\/verify-email$/);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Confirm and sign in' }).click();
  await expect(page.getByText('Signed in', { exact: true }).first()).toBeVisible();
}

export async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.goto('/login');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}

/** From the account page. Returns one recovery code. */
export async function turnOnTwoFactor(page: Page): Promise<string> {
  await page.getByRole('button', { name: 'Turn on' }).click();
  // The change-password form on the same page has its own labels.
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Continue' }).click();
  const secret = (await page.locator('code').textContent()) ?? '';
  const { Secret, TOTP } = await import('../server/node_modules/otpauth/dist/otpauth.node.mjs');
  const code = () => new TOTP({ secret: Secret.fromBase32(secret) });
  await page.getByLabel('6-digit code').fill(code().generate());
  await page.getByRole('button', { name: 'Turn on' }).click();
  await expect(page.getByRole('heading', { name: 'Save your recovery codes' })).toBeVisible();
  const recoveryCode = (await page.locator('ul.font-mono li').first().textContent()) ?? '';
  await page.getByRole('button', { name: 'I have saved them' }).click();
  return recoveryCode;
}
