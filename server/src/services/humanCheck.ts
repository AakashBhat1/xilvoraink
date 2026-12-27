import * as z from 'zod';
import { badRequest, serviceUnavailable } from '../http/errors';
import type { Logger } from '../log';

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TIMEOUT_MS = 8_000;

const answerSchema = z.object({
  success: z.boolean(),
  'error-codes': z.array(z.string()).default([]),
});

/** Codes that mean our set-up is wrong or Cloudflare has a fault, not that the visitor failed. */
const SERVICE_FAULTS = new Set([
  'missing-input-secret',
  'invalid-input-secret',
  'bad-request',
  'internal-error',
]);

/** Throws unless the visitor passed the check. */
export type HumanCheck = (token: string | undefined, ip: string) => Promise<void>;

/** Used while Turnstile is turned off. Rate limits still apply. */
export const noHumanCheck: HumanCheck = async () => {};

export function createTurnstileCheck(
  secret: string,
  logger: Logger,
  fetchImpl: typeof fetch = fetch,
): HumanCheck {
  const unavailable = () =>
    serviceUnavailable(
      'We could not run the security check. Please try again in a moment.',
      'HUMAN_CHECK_UNAVAILABLE',
    );
  const failed = () =>
    badRequest('Please complete the security check and send the form again.', 'HUMAN_CHECK_FAILED');

  const askCloudflare = async (token: string, ip: string): Promise<z.infer<typeof answerSchema>> => {
    try {
      const response = await fetchImpl(SITEVERIFY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret, response: token, remoteip: ip }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      return answerSchema.parse(await response.json());
    } catch (error: unknown) {
      logger.error('Turnstile could not be reached', { error });
      throw unavailable();
    }
  };

  return async (token, ip) => {
    if (!token) throw failed();
    const answer = await askCloudflare(token, ip);
    if (answer.success) return;
    const codes = answer['error-codes'];
    if (codes.some((code) => SERVICE_FAULTS.has(code))) {
      logger.error('Turnstile refused our request', { codes });
      throw unavailable();
    }
    throw failed();
  };
}
