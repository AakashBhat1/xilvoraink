import { seedDemoCatalogue } from '../repositories/catalogueSeedRepository';
import { DEMO_CATALOGUE } from '../seed/catalogueSeedData';
import { isDirectExecution, runDbCli, type DbCliOptions } from './runCli';

/** Loads the demonstration catalogue. Run explicitly: it never runs as part of a deploy. */
export async function runSeedCli(options: DbCliOptions = {}): Promise<number> {
  return runDbCli(
    'demo catalogue seed failed',
    async (sql, logger) => {
      await seedDemoCatalogue(sql, DEMO_CATALOGUE);
      logger.info('demo catalogue seeded', {
        records: Object.fromEntries(
          Object.entries(DEMO_CATALOGUE).map(([resource, records]) => [resource, records.length]),
        ),
      });
    },
    options,
  );
}

if (isDirectExecution(import.meta.url)) {
  process.exit(await runSeedCli());
}
