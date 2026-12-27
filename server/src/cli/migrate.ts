import { assertDemoDatabase, ensureDatabase } from '../db/demoDatabase';
import { runMigrations } from '../db/migrate';
import { seedDemoCatalogue } from '../repositories/catalogueSeedRepository';
import { DEMO_CATALOGUE } from '../seed/catalogueSeedData';
import { isDirectExecution, runDbCli, type DbCliOptions } from './runCli';

export interface RunMigrateCliOptions extends DbCliOptions {
  migrationsDir?: string;
}

/** In demo mode it also makes the demo database and fills its catalogue. */
export async function runMigrateCli(options: RunMigrateCliOptions = {}): Promise<number> {
  return runDbCli(
    'database migration failed',
    async (sql, logger, env) => {
      if (env.SITE_MODE === 'demo') await assertDemoDatabase(sql);
      const applied = await runMigrations(sql, { migrationsDir: options.migrationsDir });
      logger.info('database migrations completed', { appliedCount: applied.length, applied });
      if (env.SITE_MODE === 'demo') {
        await seedDemoCatalogue(sql, DEMO_CATALOGUE);
        logger.info('demo database is ready');
      }
    },
    options,
    async (env) => {
      if (env.SITE_MODE === 'demo') await ensureDatabase(env.DATABASE_URL);
    },
  );
}

if (isDirectExecution(import.meta.url)) {
  process.exit(await runMigrateCli());
}
