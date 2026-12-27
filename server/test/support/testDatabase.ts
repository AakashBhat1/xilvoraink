import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:net';
import { createDbClient, type Sql } from '../../src/db/client';

export interface TestDatabase {
  url: string;
  sql: Sql;
  stop(): Promise<void>;
}

export async function getFreeLocalPort(): Promise<number> {
  return await new Promise<number>((resolve, reject) => {
    const srv = createServer();
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      if (!addr || typeof addr === 'string') {
        srv.close(() => reject(new Error('Could not allocate TCP port')));
        return;
      }
      const { port } = addr;
      srv.close((err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(port);
      });
    });
  });
}

async function waitForPostgresReady(sql: Sql, timeoutMs = 40_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let lastError: unknown;

  while (Date.now() < deadline) {
    try {
      await sql`SELECT 1`;
      return;
    } catch (error: unknown) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }

  throw new Error(
    `PostgreSQL 18 container did not become ready within ${String(timeoutMs)}ms: ${String(lastError)}`,
  );
}

/** Starts a disposable PostgreSQL 18 container on a random loopback port. */
export async function startTestDatabase(): Promise<TestDatabase> {
  const containerName = `xilvoraink-pg18-test-${randomBytes(4).toString('hex')}`;
  const hostPort = await getFreeLocalPort();
  const user = 'xilvoraink_test';
  const password = 'pg18_test_password_secure';
  const database = 'xilvoraink_test';

  execFileSync(
    'docker',
    [
      'run',
      '-d',
      '--rm',
      '--name',
      containerName,
      '-p',
      `127.0.0.1:${String(hostPort)}:5432`,
      '-e',
      `POSTGRES_DB=${database}`,
      '-e',
      `POSTGRES_USER=${user}`,
      '-e',
      `POSTGRES_PASSWORD=${password}`,
      'postgres:18-alpine',
    ],
    { stdio: 'pipe' },
  );

  const url = `postgres://${user}:${password}@127.0.0.1:${String(hostPort)}/${database}`;
  const sql = createDbClient(url, { max: 4, statementTimeoutMs: 5_000 });
  const stop = async (): Promise<void> => {
    await sql.end({ timeout: 5 });
    execFileSync('docker', ['rm', '-f', containerName], { stdio: 'pipe' });
  };

  try {
    await waitForPostgresReady(sql);
  } catch (error: unknown) {
    await stop();
    throw error;
  }
  return { url, sql, stop };
}
