import { execFileSync } from 'node:child_process';

export const E2E_DATABASE_CONTAINER = 'xilvoraink-e2e-db';
// Outside test-results: Playwright empties that folder when a run starts.
export const E2E_ENV_FILE = 'node_modules/.cache/xilvoraink-e2e.json';

/** Succeeds whether or not the container exists. */
export default function removeE2eDatabase() {
  execFileSync('docker', ['rm', '-f', E2E_DATABASE_CONTAINER], { stdio: 'ignore' });
}
