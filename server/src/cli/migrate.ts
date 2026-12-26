import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createDbClient } from '../db/client';
import { runMigrations } from '../db/migrate';
import { loadEnv } from '../env';
import type { Logger } from '../log';
import { log } from '../log';

export interface RunMigrateCliOptions {
  envSource?: Readonly<Record<string, string | undefined>>;
  migrationsDir?: string;
  logger?: Logger;
}

export async function runMigrateCli(
  options: RunMigrateCliOptions = {},
): Promise<number> {
  const logger = options.logger ?? log;

  try {
    const env = loadEnv(options.envSource ?? process.env);
    const sql = createDbClient(env.DATABASE_URL, {
      max: 1,
      statementTimeoutMs: 0,
    });

    try {
      const applied = await runMigrations(sql, {
        migrationsDir: options.migrationsDir,
      });
      logger.info('database migrations completed', {
        appliedCount: applied.length,
        applied,
      });
      return 0;
    } finally {
      await sql.end({ timeout: 5 });
    }
  } catch (error: unknown) {
    logger.error('database migration failed', { error });
    return 1;
  }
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
  const exitCode = await runMigrateCli();
  process.exit(exitCode);
}
