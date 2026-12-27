import { runMigrations } from '../db/migrate';
import { isDirectExecution, runDbCli, type DbCliOptions } from './runCli';

export interface RunMigrateCliOptions extends DbCliOptions {
  migrationsDir?: string;
}

export async function runMigrateCli(options: RunMigrateCliOptions = {}): Promise<number> {
  return runDbCli(
    'database migration failed',
    async (sql, logger) => {
      const applied = await runMigrations(sql, { migrationsDir: options.migrationsDir });
      logger.info('database migrations completed', { appliedCount: applied.length, applied });
    },
    options,
  );
}

if (isDirectExecution(import.meta.url)) {
  process.exit(await runMigrateCli());
}
