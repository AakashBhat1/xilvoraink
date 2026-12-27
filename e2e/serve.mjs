// Serves the production build for Playwright: disposable PostgreSQL 18, migrations, demo seed, API + SPA.
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import removeE2eDatabase, { E2E_DATABASE_CONTAINER, E2E_ENV_FILE } from './database.mjs';

const PORT = '4173';
const DB_READY_ATTEMPTS = 60;
const container = E2E_DATABASE_CONTAINER;
const password = randomBytes(16).toString('hex');

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();

// A previous run that was killed may have left its database behind.
removeE2eDatabase();
docker(
  'run',
  '-d',
  '--rm',
  '--name',
  container,
  '-p',
  '127.0.0.1::5432',
  '-e',
  'POSTGRES_USER=xilvoraink',
  '-e',
  'POSTGRES_DB=xilvoraink',
  '-e',
  `POSTGRES_PASSWORD=${password}`,
  'postgres:18-alpine',
);

let server;
const stop = () => {
  server?.kill();
  removeE2eDatabase();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

try {
  for (let attempt = 1; ; attempt += 1) {
    try {
      docker('exec', container, 'pg_isready', '-q', '-h', '127.0.0.1', '-U', 'xilvoraink');
      break;
    } catch (error) {
      if (attempt >= DB_READY_ATTEMPTS) throw error;
      await sleep(500);
    }
  }

  const env = {
    ...process.env,
    NODE_ENV: 'test',
    HOST: '127.0.0.1',
    PORT,
    PUBLIC_ORIGIN: `http://127.0.0.1:${PORT}`,
    DATABASE_URL: `postgres://xilvoraink:${password}@${docker('port', container, '5432/tcp')}/xilvoraink`,
    SESSION_SECRET: randomBytes(32).toString('hex'),
    WEB_DIST_DIR: 'web/dist',
    UPLOADS_DIR: 'test-results/uploads',
  };
  // Lets the tests read the emails this server would have sent.
  mkdirSync('node_modules/.cache', { recursive: true });
  writeFileSync(E2E_ENV_FILE, JSON.stringify({ DATABASE_URL: env.DATABASE_URL, SESSION_SECRET: env.SESSION_SECRET }));
  for (const job of ['migrate', 'seed']) {
    execFileSync(process.execPath, [`server/dist/${job}.js`], { env, stdio: 'inherit' });
  }
  server = spawn(process.execPath, ['server/dist/index.js'], { env, stdio: 'inherit' });
  server.on('exit', (code) => {
    removeE2eDatabase();
    process.exit(code ?? 1);
  });
} catch (error) {
  removeE2eDatabase();
  throw error;
}
