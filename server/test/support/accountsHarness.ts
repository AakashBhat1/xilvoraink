import path from 'node:path';
import { createAccounts, type AccountsModule } from '../../src/accounts';
import { createApp } from '../../src/app';
import { runMigrations } from '../../src/db/migrate';
import { createLogger } from '../../src/log';
import type { EmailMessage } from '../../src/mail/messages';
import { startTestDatabase, type TestDatabase } from './testDatabase';

export const ORIGIN = 'https://xilvoraink.example';
export const PASSWORD = 'correct horse battery';
const SECRET = '9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f099887766';

export interface ApiAnswer {
  status: number;
  // Test code reads many different bodies; each assertion states what it expects.
  data: Record<string, unknown> & { [index: number]: unknown };
  error?: { code: string; message: string; fields?: Record<string, string> };
  headers: Headers;
}

export interface AccountsHarness {
  database: TestDatabase;
  accounts: AccountsModule;
  app: ReturnType<typeof createApp>;
  outbox: EmailMessage[];
  logs: string[];
  clock: { now: number };
  browser(ip?: string): TestBrowser;
  /** Registers, confirms and signs in. */
  signUp(email: string, browser?: TestBrowser): Promise<TestBrowser>;
  /** The token in the newest email to that address. */
  linkToken(email: string): string;
  stop(): Promise<void>;
}

/** A visitor with their own cookies and network address. */
export class TestBrowser {
  readonly cookies = new Map<string, string>();
  readonly #harness: { app: AccountsHarness['app']; accounts: AccountsModule };
  readonly #ip: string;

  constructor(harness: { app: AccountsHarness['app']; accounts: AccountsModule }, ip: string) {
    this.#harness = harness;
    this.#ip = ip;
  }

  async call(
    method: string,
    route: string,
    body?: unknown,
    headers: Record<string, string> = {},
  ): Promise<ApiAnswer> {
    const cookie = [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; ');
    const response = await this.#harness.app.request(`${ORIGIN}/api/v1${route}`, {
      method,
      headers: {
        'cf-connecting-ip': this.#ip,
        'user-agent': 'TestBrowser/1.0',
        ...(method === 'GET' ? {} : { origin: ORIGIN }),
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        ...(cookie ? { cookie } : {}),
        ...headers,
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    for (const line of response.headers.getSetCookie()) {
      const [pair = ''] = line.split(';');
      const separator = pair.indexOf('=');
      const name = pair.slice(0, separator);
      const value = pair.slice(separator + 1);
      if (value === '') this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
    await this.#harness.accounts.settle();
    await this.#harness.accounts.email.run();
    const payload = (await response.json()) as { data: ApiAnswer['data']; error?: ApiAnswer['error'] };
    return { status: response.status, data: payload.data, error: payload.error, headers: response.headers };
  }

  get = (route: string): Promise<ApiAnswer> => this.call('GET', route);
  post = (route: string, body: unknown = {}): Promise<ApiAnswer> => this.call('POST', route, body);

  signIn = (email: string, password = PASSWORD, remember = false): Promise<ApiAnswer> =>
    this.post('/auth/sign-in', { email, password, remember });
}

export async function startAccountsHarness(): Promise<AccountsHarness> {
  const database = await startTestDatabase();
  await runMigrations(database.sql, { migrationsDir: path.resolve('migrations') });
  const outbox: EmailMessage[] = [];
  const logs: string[] = [];
  const sink = { write: (chunk: string) => void logs.push(chunk) };
  const logger = createLogger({ stdout: sink, stderr: sink });
  const clock = { now: Date.now() };
  const accounts = createAccounts(database.sql, {
    sessionSecret: SECRET,
    publicOrigin: ORIGIN,
    logger,
    registrationOpen: true,
    emailSender: {
      send: async (message) => {
        outbox.push(message);
      },
    },
    now: () => clock.now,
  });
  const app = createApp({
    healthService: {} as never,
    accountRoutes: accounts.routes,
    publicOrigin: ORIGIN,
    logger,
    apiRateLimit: { limit: 100_000, windowMs: 60_000 },
  });

  let nextIp = 0;
  const browser = (ip?: string): TestBrowser => {
    nextIp += 1;
    return new TestBrowser({ app, accounts }, ip ?? `203.0.113.${String(nextIp)}`);
  };
  const linkToken = (email: string): string => {
    const message = outbox.findLast((entry) => entry.to === email && entry.text.includes('#token='));
    const token = message?.text.match(/#token=([\w-]+)/)?.[1];
    if (!token) throw new Error(`No link was emailed to ${email}.`);
    return token;
  };

  return {
    database,
    accounts,
    app,
    outbox,
    logs,
    clock,
    browser,
    linkToken,
    async signUp(email, visitor = browser()) {
      const registered = await visitor.post('/auth/register', { name: 'Test Person', email, password: PASSWORD });
      if (registered.status !== 202) throw new Error(`register answered ${String(registered.status)}`);
      const verified = await visitor.post('/auth/verify-email', {
        token: linkToken(email.trim().toLowerCase()),
        password: PASSWORD,
      });
      if (verified.status !== 201) throw new Error(`verify answered ${String(verified.status)}`);
      return visitor;
    },
    stop: () => database.stop(),
  };
}
