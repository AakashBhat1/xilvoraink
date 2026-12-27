import { EmailDeferredError, PermanentEmailError, type EmailSender } from '../services/emailService';

const RESEND_URL = 'https://api.resend.com/emails';
const TIMEOUT_MS = 10_000;

export function createResendSender(
  apiKey: string,
  from: string,
  fetchImpl: typeof fetch = fetch,
): EmailSender {
  return {
    async send(message, idempotencyKey) {
      const response = await fetchImpl(RESEND_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          from: `Xilvora Ink <${from}>`,
          to: [message.to],
          subject: message.subject,
          text: message.text,
          html: message.html,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) return;
      const reason = `Resend answered ${String(response.status)}`;
      if (response.status === 429) throw new EmailDeferredError(reason);
      // Only a refused message is final. A bad key or unverified domain can be fixed meanwhile.
      if (response.status === 400 || response.status === 422) {
        throw new PermanentEmailError(reason);
      }
      throw new Error(reason);
    },
  };
}
