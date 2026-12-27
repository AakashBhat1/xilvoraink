import { createDbClient, type Sql, type Tx } from './client';

const SUFFIX = '_demo';

const nameOf = (databaseUrl: string): string => decodeURIComponent(new URL(databaseUrl).pathname.slice(1));

const withName = (databaseUrl: string, name: string): string => {
  const url = new URL(databaseUrl);
  url.pathname = `/${encodeURIComponent(name)}`;
  // The driver would prefer these over the path.
  url.searchParams.delete('dbname');
  url.searchParams.delete('database');
  return url.toString();
};

/** Demo mode never opens the live database: it has its own, next to it on the same server. */
export function demoDatabaseUrl(databaseUrl: string): string {
  return withName(databaseUrl, `${nameOf(databaseUrl)}${SUFFIX}`);
}

/** Asks the server, so no form of address can bring demo mode to the live database. */
export async function assertDemoDatabase(db: Sql | Tx): Promise<void> {
  const [row] = await db<{ name: string }[]>`SELECT current_database() AS name`;
  if (!row?.name.endsWith(SUFFIX)) {
    throw new Error('Refused: this is not the demo database.');
  }
}

/** Creates the demo database the first time. */
export async function ensureDatabase(databaseUrl: string): Promise<void> {
  const name = nameOf(databaseUrl);
  const sql = createDbClient(withName(databaseUrl, 'postgres'), { max: 1, statementTimeoutMs: 0 });
  try {
    const existing = await sql`SELECT 1 FROM pg_database WHERE datname = ${name}`;
    if (existing.length === 0) await sql`CREATE DATABASE ${sql(name)}`;
  } finally {
    await sql.end({ timeout: 5 });
  }
}
