import { createHmac } from 'node:crypto';
import type { AccountRepository } from '../repositories/accountRepository';

export interface Limit {
  attempts: number;
  windowSeconds: number;
}

export interface Throttles<Purpose extends string> {
  /** Counts one attempt. False once `subject` has used up the limit for `purpose`. */
  withinLimit(purpose: Purpose, subject: string): Promise<boolean>;
  clearAttempts(purpose: Purpose, subject: string): Promise<void>;
}

/** Limits that hold across restarts. Keyed with the secret, so the table does not list who tried. */
export function createThrottles<Purpose extends string>(
  counters: Pick<AccountRepository, 'takeAttempt' | 'clearAttempts'>,
  secret: string,
  limits: Record<Purpose, Limit>,
): Throttles<Purpose> {
  const keyFor = (purpose: Purpose, subject: string): Buffer =>
    createHmac('sha256', secret).update(`${purpose}:${subject}`).digest();
  return {
    async withinLimit(purpose, subject) {
      const { attempts, windowSeconds } = limits[purpose];
      return (await counters.takeAttempt(keyFor(purpose, subject), windowSeconds)) <= attempts;
    },
    clearAttempts: (purpose, subject) => counters.clearAttempts(keyFor(purpose, subject)),
  };
}
