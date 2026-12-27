import { createEmailServiceFor } from '../accounts';
import { loadEnv } from '../env';
import { isDirectExecution, runDbCli, type DbCliOptions } from './runCli';

const MAX_MESSAGES = 20;

/**
 * Prints emails that were not sent because no provider is configured, newest first. The messages
 * contain live links, so they go to standard output only and never to the log.
 */
export async function runMailCli(
  options: DbCliOptions & { print?: (text: string) => void } = {},
): Promise<number> {
  const print = options.print ?? ((text: string) => process.stdout.write(text));
  return runDbCli(
    'mail command failed',
    async (sql, logger) => {
      const { SESSION_SECRET } = loadEnv(options.envSource ?? process.env);
      const email = createEmailServiceFor(sql, { sessionSecret: SESSION_SECRET, logger });
      for (const message of await email.listWaiting(MAX_MESSAGES)) {
        print(`To: ${message.to}\nSubject: ${message.subject}\n\n${message.text}\n\n---\n`);
      }
    },
    options,
  );
}

if (isDirectExecution(import.meta.url)) {
  process.exit(await runMailCli());
}
