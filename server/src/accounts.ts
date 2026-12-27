import { Hono } from 'hono';
import { createSecretBox } from './auth/crypto';
import { createDesk } from './desk';
import type { Sql } from './db/client';
import type { Logger } from './log';
import { createResendSender } from './mail/resendSender';
import { createAuthCookies, createSessionLoader, type SessionVariables } from './middleware/session';
import { createAccountRepository } from './repositories/accountRepository';
import { createDemoRepository } from './repositories/demoRepository';
import { createEmailOutboxRepository } from './repositories/emailOutboxRepository';
import { createReaderRepository } from './repositories/readerRepository';
import { createSessionRepository } from './repositories/sessionRepository';
import { createAuthRoutes } from './routes/authRoutes';
import { createMeRoutes } from './routes/meRoutes';
import { createAccountService } from './services/accountService';
import { createDemoService } from './services/demoService';
import { createEmailService, type EmailSender, type EmailService } from './services/emailService';
import { noHumanCheck, type HumanCheck } from './services/humanCheck';
import { createSessionService } from './services/sessionService';
import { createTwoFactorService } from './services/twoFactorService';

const EMAIL_INTERVAL_MS = 15_000;
const CLEANUP_INTERVAL_MS = 60 * 60_000;
const DEMO_RESET_CHECK_MS = 5 * 60_000;

export interface AccountsConfig {
  sessionSecret: string;
  publicOrigin: string;
  logger: Logger;
  emailSender?: EmailSender;
  /** Sign-up and password reset need working email. */
  registrationOpen: boolean;
  /** Set when public forms need a Cloudflare Turnstile check. */
  turnstile?: { siteKey: string; check: HumanCheck };
  /** Told about new orders and messages, besides the staff inbox. */
  staffEmail?: string;
  /** Visitors sign in with a button, and their data is deleted every night. Needs a demo database. */
  demo?: boolean;
  now?: () => number;
}

export interface AccountsModule {
  routes: Hono<{ Variables: SessionVariables }>;
  email: EmailService;
  /** Starts email delivery and hourly cleanup. Returns a function that stops both. */
  startJobs(): () => Promise<void>;
  settle(): Promise<void>;
}

export function createEmailServiceFor(
  sql: Sql,
  config: Pick<AccountsConfig, 'sessionSecret' | 'logger' | 'emailSender'>,
): EmailService {
  return createEmailService({
    outbox: createEmailOutboxRepository(sql),
    box: createSecretBox(config.sessionSecret, 'email'),
    logger: config.logger,
    sender: config.emailSender,
  });
}

export function createEmailSender(env: {
  EMAIL_MODE: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM: string;
}): EmailSender | undefined {
  return env.EMAIL_MODE === 'resend' && env.RESEND_API_KEY
    ? createResendSender(env.RESEND_API_KEY, env.EMAIL_FROM)
    : undefined;
}

/** Wires everything that depends on who is signed in, and what visitors send to the publisher. */
export function createAccounts(sql: Sql, config: AccountsConfig): AccountsModule {
  const { logger, publicOrigin, registrationOpen } = config;
  const accounts = createAccountRepository(sql);
  const sessions = createSessionRepository(sql);
  const email = createEmailServiceFor(sql, config);
  const sessionService = createSessionService({ accounts, sessions });
  const accountService = createAccountService({
    accounts,
    sessions,
    sessionService,
    email,
    origin: publicOrigin,
    throttleSecret: config.sessionSecret,
    registrationOpen,
    logger,
  });
  const twoFactorService = createTwoFactorService({
    accounts,
    sessions,
    sessionService,
    accountService,
    box: createSecretBox(config.sessionSecret, 'two-factor'),
    origin: publicOrigin,
    now: config.now,
  });
  const cookies = createAuthCookies(publicOrigin.startsWith('https://'));
  const desk = createDesk(sql, {
    accounts,
    email,
    humanCheck: config.turnstile?.check ?? noHumanCheck,
    origin: publicOrigin,
    throttleSecret: config.sessionSecret,
    staffEmail: config.staffEmail,
    logger,
  });

  const demoService = config.demo
    ? createDemoService({
        demo: createDemoRepository(sql),
        accounts,
        sessionService,
        ...desk.services,
        logger,
      })
    : undefined;

  const routes = new Hono<{ Variables: SessionVariables }>();
  for (const area of ['/auth/*', '/me/*', '/orders', '/orders/*', '/staff/*']) {
    routes.use(area, createSessionLoader(sessionService, cookies));
  }
  routes.route(
    '/auth',
    createAuthRoutes({
      accountService,
      sessionService,
      twoFactorService,
      cookies,
      demoService,
      site: {
        registrationOpen,
        emailDelayed: config.emailSender === undefined,
        turnstileSiteKey: config.turnstile?.siteKey ?? null,
        demo: demoService !== undefined,
      },
    }),
  );
  routes.route(
    '/me',
    createMeRoutes({
      accountService,
      sessionService,
      twoFactorService,
      reader: createReaderRepository(sql),
      cookies,
    }),
  );
  routes.route('/orders', desk.orders);
  routes.route('/staff', desk.staff);
  routes.route('/cart', desk.cart);
  routes.route('/', desk.forms);

  return {
    routes,
    email,
    settle: () => accountService.settle(),
    startJobs() {
      const every = (name: string, intervalMs: number, job: () => Promise<void>): NodeJS.Timeout => {
        const run = (): void => {
          void job().catch((error: unknown) => logger.error('scheduled job failed', { job: name, error }));
        };
        run();
        return setInterval(run, intervalMs);
      };
      const timers = [
        ...(demoService
          ? [every('demo reset', DEMO_RESET_CHECK_MS, () => demoService.resetIfDue())]
          : []),
        every('email', EMAIL_INTERVAL_MS, () => email.run()),
        every('cleanup', CLEANUP_INTERVAL_MS, async () => {
          await accounts.removeExpired();
          await email.removeFinished();
        }),
      ];
      return async () => {
        timers.forEach((timer) => clearInterval(timer));
        await accountService.settle();
        await email.run().catch((error: unknown) => logger.error('final email run failed', { error }));
      };
    },
  };
}
