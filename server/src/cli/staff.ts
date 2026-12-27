import { parseArgs } from 'node:util';
import { emailSchema, USER_ROLES, type UserRole } from '@xilvoraink/contracts';
import { hashPassword, issueToken } from '../auth/crypto';
import { loadEnv } from '../env';
import { createAccountRepository, type AccountRepository } from '../repositories/accountRepository';
import { isDirectExecution, runDbCli, type DbCliOptions } from './runCli';

const LINK_TTL_SECONDS = 60 * 60;

const USAGE = `Usage: node dist/staff.js <command> --email <address>
  grant  --role <role> [--name <full name>]   give a role; --name creates the account if needed
  revoke --role <role>                        remove a role
  password-link                               print a link to choose a password, valid for 1 hour
  reset-two-factor                            turn two-factor sign-in off after a lost phone`;

const COMMANDS = ['grant', 'revoke', 'password-link', 'reset-two-factor'] as const;
type Command = (typeof COMMANDS)[number];

export interface StaffCliOptions extends DbCliOptions {
  print?: (text: string) => void;
}

const isCommand = (value: string | undefined): value is Command =>
  (COMMANDS as readonly string[]).includes(value ?? '');
const isRole = (value: string | undefined): value is UserRole =>
  (USER_ROLES as readonly string[]).includes(value ?? '');

async function createAccount(accounts: AccountRepository, email: string, name: string): Promise<string> {
  // Nobody knows this password: the owner chooses one through a link.
  const unusable = await hashPassword(issueToken().token);
  return (await accounts.ensureUser(email, name, unusable)).id;
}

/** Account work that has no web page on purpose. Every change is written to the audit log. */
export async function runStaffCli(args: string[], options: StaffCliOptions = {}): Promise<number> {
  const print = options.print ?? ((text: string) => process.stdout.write(text));
  return runDbCli(
    'staff command failed',
    async (sql, logger) => {
      const { values, positionals } = parseArgs({
        args,
        allowPositionals: true,
        options: { email: { type: 'string' }, role: { type: 'string' }, name: { type: 'string' } },
      });
      const [command] = positionals;
      if (!isCommand(command) || !values.email) throw new Error(USAGE);

      const email = emailSchema.parse(values.email);
      const accounts = createAccountRepository(sql);
      const existing = await accounts.findByEmail(email);
      const audit = (userId: string, details: Record<string, string> = {}): Promise<void> =>
        accounts.audit({ action: `staff.${command}`, targetUserId: userId, details: { ...details, via: 'cli' } });

      if (command === 'grant' || command === 'revoke') {
        const { role } = values;
        const name = values.name?.trim();
        if (!isRole(role)) throw new Error(USAGE);
        if (!existing && (command === 'revoke' || !name)) {
          throw new Error('No account has that address. To create one, use grant with --name.');
        }
        const userId = existing?.id ?? (await createAccount(accounts, email, name ?? ''));
        await accounts.setRole(userId, role, command === 'grant');
        await audit(userId, { role });
        logger.info(`role ${command === 'grant' ? 'granted' : 'revoked'}`, { userId, role, created: !existing });
        return;
      }

      if (!existing) throw new Error('No account has that address.');
      if (command === 'reset-two-factor') {
        await accounts.disableTwoFactor(existing.id);
      } else {
        const { PUBLIC_ORIGIN } = loadEnv(options.envSource ?? process.env);
        const { token, hash } = issueToken();
        await accounts.addPasswordReset(hash, existing.id, LINK_TTL_SECONDS);
        // To standard output only: the link must never reach the log.
        print(`${PUBLIC_ORIGIN}/reset-password#token=${token}\n`);
      }
      await audit(existing.id);
      logger.info(`${command} done`, { userId: existing.id });
    },
    options,
  );
}

if (isDirectExecution(import.meta.url)) {
  process.exit(await runStaffCli(process.argv.slice(2)));
}
