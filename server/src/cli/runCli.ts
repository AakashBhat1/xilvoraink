import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createDbClient, type Sql } from '../db/client';
import { loadEnv, type Env } from '../env';
import { log, type Logger } from '../log';

export interface DbCliOptions {
  envSource?: Readonly<Record<string, string | undefined>>;
  logger?: Logger;
}

/** Runs one database job with a single connection and returns a process exit code. */
export async function runDbCli(
  failureMessage: string,
  job: (sql: Sql, logger: Logger, env: Env) => Promise<void>,
  options: DbCliOptions = {},
  prepare?: (env: Env) => Promise<void>,
): Promise<number> {
  const logger = options.logger ?? log;
  try {
    const env = loadEnv(options.envSource ?? process.env);
    if (env.SITE_MODE === 'demo') logger.warn('demo mode: this command works on the demo database');
    await prepare?.(env);
    const sql = createDbClient(env.DATABASE_URL, { max: 1, statementTimeoutMs: 0 });
    try {
      await job(sql, logger, env);
      return 0;
    } finally {
      await sql.end({ timeout: 5 });
    }
  } catch (error: unknown) {
    logger.error(failureMessage, { error });
    return 1;
  }
}

export function isDirectExecution(moduleUrl: string): boolean {
  const entryArg = process.argv[1];
  if (!entryArg) {
    return false;
  }
  try {
    return realpathSync(entryArg) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return false;
  }
}
