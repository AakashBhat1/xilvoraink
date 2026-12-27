import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  apiSuccessEnvelopeSchema,
  healthStatusSchema,
  readyStatusSchema,
} from '@xilvoraink/contracts';
import { createApp } from '../src/app';
import { runMigrateCli } from '../src/cli/migrate';
import { createDbClient, type Sql } from '../src/db/client';
import {
  loadMigrationFiles,
  MigrationIntegrityError,
  resolveDefaultMigrationsDir,
  runMigrations,
} from '../src/db/migrate';
import type { ApiErrorEnvelope, ApiSuccessEnvelope } from '../src/http/envelope';
import { startServer } from '../src/index';
import { createLogger } from '../src/log';
import { createSystemRepository } from '../src/repositories/systemRepository';
import { createHealthService } from '../src/services/healthService';
import { getFreeLocalPort, startTestDatabase, type TestDatabase } from './support/testDatabase';

const TEST_SESSION_SECRET = '9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f099887766';

const ALL_MIGRATIONS = loadMigrationFiles(resolveDefaultMigrationsDir()).map(({ id }) => id);

describe('PostgreSQL 18 migrations, system tables & /ready integration', () => {
  let database: TestDatabase | undefined;
  const tempDirs: string[] = [];
  let databaseUrl = '';
  let sql!: Sql;

  const silentLogger = createLogger({
    stdout: { write: () => {} },
    stderr: { write: () => {} },
  });

  beforeAll(async () => {
    database = await startTestDatabase();
    databaseUrl = database.url;
    sql = database.sql;
  });

  afterAll(async () => {
    for (const dir of tempDirs.splice(0)) {
      rmSync(dir, { recursive: true, force: true });
    }
    await database?.stop();
  });

  it('reports 503 MIGRATIONS_PENDING on /ready before migrations run, while /health returns 200', async () => {
    const systemRepository = createSystemRepository(sql);
    const healthService = createHealthService({
      systemRepository,
      logger: silentLogger,
    });
    const app = createApp({ healthService, logger: silentLogger });

    const prePing = await systemRepository.pingDatabase();
    expect(prePing).toEqual({
      ok: true,
      migrationsTableExists: false,
      migrationsApplied: 0,
    });

    const healthRes = await app.request('/health');
    expect(healthRes.status).toBe(200);
    const healthJson = await healthRes.json();
    const parsedHealth = apiSuccessEnvelopeSchema(healthStatusSchema).parse(healthJson);
    expect(parsedHealth.data.status).toBe('ok');

    const readyRes = await app.request('/ready');
    expect(readyRes.status).toBe(503);
    const readyJson = (await readyRes.json()) as ApiErrorEnvelope;
    expect(readyJson.error.code).toBe('MIGRATIONS_PENDING');
  });

  it('applies 001_system_baseline once, is idempotent on second run, and detects tampered or missing migrations', async () => {
    const firstRun = await runMigrations(sql);
    expect(firstRun).toEqual(ALL_MIGRATIONS);

    const secondRun = await runMigrations(sql);
    expect(secondRun).toEqual([]);

    // Tampered migration checksum throws MigrationIntegrityError
    const realMigrationsDir = resolveDefaultMigrationsDir();
    const tamperedDir = mkdtempSync(path.join(tmpdir(), 'xilvora-mig-tamper-'));
    tempDirs.push(tamperedDir);

    const baselinePath = path.join(realMigrationsDir, '001_system_baseline.sql');
    const tamperedPath = path.join(tamperedDir, '001_system_baseline.sql');
    cpSync(baselinePath, tamperedPath);
    writeFileSync(
      tamperedPath,
      `${readFileSync(tamperedPath, 'utf8')}\n-- unauthorized edit\n`,
      'utf8',
    );

    await expect(
      runMigrations(sql, { migrationsDir: tamperedDir }),
    ).rejects.toThrow(MigrationIntegrityError);

    // Missing applied migration file throws MigrationIntegrityError
    const emptyDir = mkdtempSync(path.join(tmpdir(), 'xilvora-mig-empty-'));
    tempDirs.push(emptyDir);
    await expect(
      runMigrations(sql, { migrationsDir: emptyDir }),
    ).rejects.toThrow(MigrationIntegrityError);
  });

  it('supports audit_log writes and concurrent email_outbox FOR UPDATE SKIP LOCKED polling on PostgreSQL 18', async () => {
    const [auditRow] = await sql<
      Array<{ id: string; action: string; metadata: Record<string, unknown> }>
    >`
      INSERT INTO public.audit_log (
        actor_role,
        action,
        entity_type,
        entity_id,
        request_id,
        ip_address,
        metadata
      )
      VALUES (
        ${'editor'},
        ${'submission.triaged'},
        ${'submission'},
        ${'sub-001'},
        ${'req-integration-1'},
        ${'127.0.0.1'},
        ${sql.json({ journal: 'formal-ai' })}
      )
      RETURNING id, action, metadata
    `;

    expect(auditRow.action).toBe('submission.triaged');
    expect(auditRow.metadata).toEqual({ journal: 'formal-ai' });

    // Invalid status check constraint enforcement on email_outbox
    await expect(
      sql`
        INSERT INTO public.email_outbox (recipient_email, subject, template_key, status)
        VALUES (${'bad@example.edu'}, ${'Test'}, ${'welcome'}, ${'invalid_state'})
      `,
    ).rejects.toThrow();

    const [job1] = await sql<Array<{ id: string }>>`
      INSERT INTO public.email_outbox (recipient_email, subject, template_key, payload)
      VALUES (
        ${'author1@university.edu'},
        ${'Submission Received #1'},
        ${'submission_received'},
        ${sql.json({ ref: 'XIL-001' })}
      )
      RETURNING id
    `;
    const [job2] = await sql<Array<{ id: string }>>`
      INSERT INTO public.email_outbox (recipient_email, subject, template_key, payload)
      VALUES (
        ${'author2@university.edu'},
        ${'Submission Received #2'},
        ${'submission_received'},
        ${sql.json({ ref: 'XIL-002' })}
      )
      RETURNING id
    `;

    // Concurrent SKIP LOCKED verification across two reserved transactions
    const claimedIds = await sql.begin(async (tx1) => {
      const [firstClaim] = await tx1<Array<{ id: string }>>`
        SELECT id
        FROM public.email_outbox
        WHERE status = 'pending' AND next_attempt_at <= now()
        ORDER BY created_at ASC
        LIMIT 1
        FOR UPDATE SKIP LOCKED
      `;

      const secondClaimId = await sql.begin(async (tx2) => {
        const [secondClaim] = await tx2<Array<{ id: string }>>`
          SELECT id
          FROM public.email_outbox
          WHERE status = 'pending' AND next_attempt_at <= now()
          ORDER BY created_at ASC
          LIMIT 1
          FOR UPDATE SKIP LOCKED
        `;
        return secondClaim?.id;
      });

      return [firstClaim?.id, secondClaimId];
    });

    expect(claimedIds).toEqual([job1.id, job2.id]);
  });

  it('returns 200 on /ready and /api/v1/ready after migrations, and 503 DATABASE_UNAVAILABLE when DB fails', async () => {
    const systemRepository = createSystemRepository(sql);
    const healthService = createHealthService({
      systemRepository,
      logger: silentLogger,
    });
    const app = createApp({ healthService, logger: silentLogger });

    for (const endpoint of ['/ready', '/api/v1/ready']) {
      const readyRes = await app.request(endpoint);
      expect(readyRes.status).toBe(200);
      const readyBody = apiSuccessEnvelopeSchema(readyStatusSchema).parse(
        await readyRes.json(),
      );
      expect(readyBody.success).toBe(true);
      expect(readyBody.data.status).toBe('ready');
      expect(readyBody.data.database).toBe('ok');
      expect(readyBody.data.migrationsApplied).toBeGreaterThanOrEqual(1);
    }

    // Broken DB connection returns 503 DATABASE_UNAVAILABLE envelope
    const closedPort = await getFreeLocalPort();
    const brokenSql = createDbClient(
      `postgres://nobody:wrong@127.0.0.1:${String(closedPort)}/missing`,
      { max: 1, connectTimeoutSeconds: 1 },
    );
    try {
      const brokenApp = createApp({
        healthService: createHealthService({
          systemRepository: createSystemRepository(brokenSql),
          logger: silentLogger,
        }),
        logger: silentLogger,
      });

      const brokenRes = await brokenApp.request('/ready');
      expect(brokenRes.status).toBe(503);
      const brokenJson = (await brokenRes.json()) as ApiErrorEnvelope;
      expect(brokenJson.success).toBe(false);
      expect(brokenJson.error.code).toBe('DATABASE_UNAVAILABLE');
    } finally {
      await brokenSql.end({ timeout: 1 });
    }
  });

  it('executes runMigrateCli and boots startServer over real HTTP loopback', async () => {
    const uploadsDir = mkdtempSync(path.join(tmpdir(), 'xilvora-uploads-'));
    tempDirs.push(uploadsDir);

    const okExit = await runMigrateCli({
      envSource: {
        DATABASE_URL: databaseUrl,
        SESSION_SECRET: TEST_SESSION_SECRET,
      },
      logger: silentLogger,
    });
    expect(okExit).toBe(0);

    const failExit = await runMigrateCli({
      envSource: {
        DATABASE_URL: 'invalid-url',
        SESSION_SECRET: 'short',
      },
      logger: silentLogger,
    });
    expect(failExit).toBe(1);

    const running = await startServer({
      envSource: {
        NODE_ENV: 'test',
        HOST: '127.0.0.1',
        PORT: '8787',
        DATABASE_URL: databaseUrl,
        SESSION_SECRET: TEST_SESSION_SECRET,
        UPLOADS_DIR: uploadsDir,
      },
      portOverride: 0,
      logger: silentLogger,
    });

    try {
      const liveResponse = await fetch(
        `http://127.0.0.1:${String(running.port)}/api/v1/ready`,
      );
      expect(liveResponse.status).toBe(200);
      const liveBody = (await liveResponse.json()) as ApiSuccessEnvelope<{
        migrationsApplied: number;
      }>;
      expect(liveBody.success).toBe(true);
      expect(liveBody.data.migrationsApplied).toBe(ALL_MIGRATIONS.length);
    } finally {
      await running.close();
    }
  });

  it('has an index for every foreign key, so changes to a parent row never scan whole tables', async () => {
    await runMigrations(sql);
    const missing = await sql<{ key: string }[]>`
      SELECT c.conrelid::regclass || '.' || a.attname AS key
      FROM pg_constraint c
      JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
      WHERE c.contype = 'f' AND NOT EXISTS (
        SELECT 1 FROM pg_index i WHERE i.indrelid = c.conrelid AND i.indkey[0] = c.conkey[1])`;
    expect(missing.map(({ key }) => key)).toEqual([]);
  });
});
