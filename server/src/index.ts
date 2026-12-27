import { mkdirSync, realpathSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, type ServerType } from '@hono/node-server';
import { createAccounts, createEmailSender } from './accounts';
import { createApp } from './app';
import { assertDemoDatabase } from './db/demoDatabase';
import { createDbClient, type Sql } from './db/client';
import { loadEnv, resolveWebDistDir, type Env } from './env';
import type { Logger } from './log';
import { log } from './log';
import { createCatalogueRepository } from './repositories/catalogueRepository';
import { createSearchRepository } from './repositories/searchRepository';
import { createSystemRepository } from './repositories/systemRepository';
import { createTurnstileCheck } from './services/humanCheck';
import { createCatalogueService } from './services/catalogueService';
import { createHealthService } from './services/healthService';
import { createPageMetaService } from './services/pageMetaService';
import { createSitemapService } from './services/sitemapService';

export interface RunningServer {
  server: ServerType;
  sql: Sql;
  env: Env;
  port: number;
  close(): Promise<void>;
}

export interface StartServerOptions {
  envSource?: Readonly<Record<string, string | undefined>>;
  logger?: Logger;
  portOverride?: number;
}

export async function startServer(
  options: StartServerOptions = {},
): Promise<RunningServer> {
  const logger = options.logger ?? log;
  const env = loadEnv(options.envSource ?? process.env);

  mkdirSync(path.resolve(env.UPLOADS_DIR), { recursive: true });

  const demo = env.SITE_MODE === 'demo';
  if (demo) {
    logger.warn('demo mode: own database, no email, and visitor data is deleted every night');
  }
  if (!demo && env.NODE_ENV === 'production' && env.TURNSTILE_MODE !== 'enforce') {
    logger.warn('Turnstile is off: only rate limits protect the public forms from robots');
  }

  const sql = createDbClient(env.DATABASE_URL, {
    max: 10,
    statementTimeoutMs: 5_000,
  });

  if (demo) {
    try {
      await assertDemoDatabase(sql);
    } catch (error: unknown) {
      await sql.end({ timeout: 5 });
      throw error;
    }
  }

  const webDistDir = resolveWebDistDir(env.WEB_DIST_DIR);
  const systemRepository = createSystemRepository(sql);
  const healthService = createHealthService({
    systemRepository,
    logger,
  });

  const catalogueRepository = createCatalogueRepository(sql);
  const catalogueService = createCatalogueService({
    catalogueRepository,
    searchRepository: createSearchRepository(sql),
  });
  const pageMetaService = createPageMetaService({ catalogue: catalogueService, logger });

  const emailSender = createEmailSender(env);
  const accounts = createAccounts(sql, {
    sessionSecret: env.SESSION_SECRET,
    publicOrigin: env.PUBLIC_ORIGIN,
    logger,
    emailSender,
    registrationOpen: !demo && (emailSender !== undefined || env.NODE_ENV !== 'production'),
    demo,
    turnstile:
      env.TURNSTILE_MODE === 'enforce' && env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY
        ? {
            siteKey: env.TURNSTILE_SITE_KEY,
            check: createTurnstileCheck(env.TURNSTILE_SECRET_KEY, logger),
          }
        : undefined,
    staffEmail: env.STAFF_NOTIFY_EMAIL,
  });
  if (!emailSender && !demo) {
    logger.warn('email is not configured: messages stay in the outbox', {
      registrationOpen: env.NODE_ENV !== 'production',
    });
  }

  const listenPort = options.portOverride ?? env.PORT;
  const app = createApp({
    healthService,
    catalogueService,
    sitemapService: createSitemapService({
      catalogueRepository,
      publicOrigin: env.PUBLIC_ORIGIN,
    }),
    accountRoutes: accounts.routes,
    headMetaResolver: (requestPath) => pageMetaService.resolve(requestPath),
    publicOrigin: env.PUBLIC_ORIGIN,
    nodeEnv: env.NODE_ENV,
    port: listenPort,
    webDistDir,
    logger,
    hiddenFromSearch: demo,
  });

  return await new Promise<RunningServer>((resolve, reject) => {
    const server = serve(
      {
        fetch: app.fetch,
        hostname: env.HOST,
        port: listenPort,
      },
      (info: AddressInfo) => {
        logger.info('xilvoraink server listening', {
          host: env.HOST,
          port: info.port,
          nodeEnv: env.NODE_ENV,
          publicOrigin: env.PUBLIC_ORIGIN,
          webDistDir: webDistDir ?? null,
        });

        const stopJobs = accounts.startJobs();
        const close = async (): Promise<void> => {
          await new Promise<void>((closeResolve, closeReject) => {
            server.close((closeErr) => {
              if (closeErr) {
                closeReject(closeErr);
                return;
              }
              closeResolve();
            });
          });
          await stopJobs();
          await sql.end({ timeout: 5 });
        };

        resolve({
          server,
          sql,
          env,
          port: info.port,
          close,
        });
      },
    );

    server.once('error', async (err) => {
      await sql.end({ timeout: 5 });
      reject(err);
    });
  });
}

function isDirectExecution(): boolean {
  const entryArg = process.argv[1];
  if (!entryArg) {
    return false;
  }
  try {
    return (
      realpathSync(entryArg) === realpathSync(fileURLToPath(import.meta.url))
    );
  } catch {
    return false;
  }
}

if (isDirectExecution()) {
  const running = await startServer();

  let shuttingDown = false;
  const handleSignal = (signal: string): void => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    log.info('shutting down server', { signal });
    running
      .close()
      .then(() => {
        process.exit(0);
      })
      .catch((error: unknown) => {
        log.error('graceful shutdown failed', { error });
        process.exit(1);
      });
  };

  process.on('SIGINT', () => handleSignal('SIGINT'));
  process.on('SIGTERM', () => handleSignal('SIGTERM'));
}
