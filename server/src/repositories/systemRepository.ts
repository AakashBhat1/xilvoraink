import type { Sql } from '../db/client';

export interface DatabasePingResult {
  ok: boolean;
  migrationsTableExists: boolean;
  migrationsApplied: number;
}

export interface SystemRepository {
  pingDatabase(): Promise<DatabasePingResult>;
}

interface PingProbeRow {
  ok: number;
  has_migrations_table: boolean;
}

interface MigrationCountRow {
  count: number;
}

export function createSystemRepository(sql: Sql): SystemRepository {
  return {
    async pingDatabase(): Promise<DatabasePingResult> {
      const [probe] = await sql<PingProbeRow[]>`
        SELECT
          1 AS ok,
          (to_regclass('public.schema_migrations') IS NOT NULL) AS has_migrations_table
      `;

      const ok = probe?.ok === 1;
      const migrationsTableExists = Boolean(probe?.has_migrations_table);

      if (!migrationsTableExists) {
        return {
          ok,
          migrationsTableExists: false,
          migrationsApplied: 0,
        };
      }

      const [countRow] = await sql<MigrationCountRow[]>`
        SELECT count(*)::int AS count
        FROM public.schema_migrations
      `;

      return {
        ok,
        migrationsTableExists: true,
        migrationsApplied: countRow?.count ?? 0,
      };
    },
  };
}
