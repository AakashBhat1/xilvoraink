import { execFileSync } from 'node:child_process';

export const E2E_DATABASE_CONTAINER = 'xilvoraink-e2e-db';

/** Succeeds whether or not the container exists. */
export default function removeE2eDatabase() {
  execFileSync('docker', ['rm', '-f', E2E_DATABASE_CONTAINER], { stdio: 'ignore' });
}
