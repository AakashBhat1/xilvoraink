import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Sql } from './client';

export interface MigrationFile {
  id: string;
  fileName: string;
  checksum: string;
  sql: string;
}

export interface RunMigrationsOptions {
  migrationsDir?: string;
}

export class MigrationIntegrityError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = 'MigrationIntegrityError';
  }
}

export function computeMigrationChecksum(sqlContent: string): string {
  const normalized = sqlContent.replace(/\r\n/g, '\n');
  return createHash('sha256').update(normalized, 'utf8').digest('hex');
}

export function resolveDefaultMigrationsDir(): string {
  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(moduleDir, 'migrations'),
    path.resolve(moduleDir, '../../migrations'),
    path.resolve(moduleDir, '../migrations'),
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error(
    `Could not locate SQL migrations directory. Checked: ${candidates.join(', ')}`,
  );
}

export function loadMigrationFiles(migrationsDir: string): MigrationFile[] {
  if (!existsSync(migrationsDir)) {
    throw new Error(`Migrations directory does not exist: ${migrationsDir}`);
  }

  const sqlFileNames = readdirSync(migrationsDir)
    .filter((fileName) => fileName.toLowerCase().endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b, 'en'));

  return sqlFileNames.map((fileName) => {
    const fullPath = path.join(migrationsDir, fileName);
    const rawSql = readFileSync(fullPath, 'utf8');
    const normalizedSql = rawSql.replace(/\r\n/g, '\n');

    return {
      id: fileName.replace(/\.sql$/i, ''),
      fileName,
      checksum: computeMigrationChecksum(normalizedSql),
      sql: normalizedSql,
    };
  });
}

interface AppliedMigrationRow {
  id: string;
  checksum: string;
}

export async function runMigrations(
  sql: Sql,
  options: RunMigrationsOptions = {},
): Promise<string[]> {
  const migrationsDir = options.migrationsDir ?? resolveDefaultMigrationsDir();
  const migrationFiles = loadMigrationFiles(migrationsDir);

  await sql`
    CREATE TABLE IF NOT EXISTS public.schema_migrations (
      id text PRIMARY KEY,
      checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  const appliedRows = await sql<AppliedMigrationRow[]>`
    SELECT id, checksum
    FROM public.schema_migrations
    ORDER BY id ASC
  `;

  const appliedById = new Map<string, string>(
    appliedRows.map((row) => [row.id, row.checksum]),
  );
  const diskIds = new Set<string>(migrationFiles.map((file) => file.id));

  for (const appliedRow of appliedRows) {
    if (!diskIds.has(appliedRow.id)) {
      throw new MigrationIntegrityError(
        `Applied migration "${appliedRow.id}" is missing from directory "${migrationsDir}".`,
      );
    }
  }

  const newlyApplied: string[] = [];

  for (const migration of migrationFiles) {
    const existingChecksum = appliedById.get(migration.id);
    if (existingChecksum !== undefined) {
      if (existingChecksum !== migration.checksum) {
        throw new MigrationIntegrityError(
          `Migration checksum mismatch for "${migration.id}": applied checksum ${existingChecksum} does not match current file checksum ${migration.checksum}.`,
        );
      }
      continue;
    }

    await sql.begin(async (tx) => {
      await tx.unsafe(migration.sql);
      await tx`
        INSERT INTO public.schema_migrations (id, checksum)
        VALUES (${migration.id}, ${migration.checksum})
      `;
    });

    newlyApplied.push(migration.id);
  }

  return newlyApplied;
}
