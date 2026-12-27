import type { SecretBox } from '../auth/crypto';
import type { Sql, Tx } from '../db/client';
import type { Logger } from '../log';
import type { EmailKind, EmailMessage } from '../mail/messages';
import type { EmailOutboxRepository, OutboxEntry } from '../repositories/emailOutboxRepository';

const BATCH_SIZE = 10;
const LEASE_SECONDS = 120;
const MAX_ATTEMPTS = 8;
const FIRST_RETRY_SECONDS = 30;
const MAX_RETRY_SECONDS = 3_600;
const DEFER_SECONDS = 900;
const WAITING_EMAILS_PER_HOUR = 100;
const KEEP_FINISHED_DAYS = 30;

const ACCOUNT_EMAIL_LIFETIME_SECONDS = 24 * 3_600;
/** These stay useful, so they wait for as long as no email service is set up. */
const WAITING_KINDS: ReadonlySet<EmailKind> = new Set([
  'order_placed',
  'order_cancelled',
  'inquiry_received',
  'newsletter_confirm',
  'newsletter_welcome',
  'staff_notice',
]);

/** More unsent copies than this for one address would only be a flood once they go out. */
const MAX_WAITING = { inquiry_received: 3, staff_notice: 50 } as const satisfies Partial<
  Record<EmailKind, number>
>;

/** A failure that trying again cannot fix, such as a rejected address. */
export class PermanentEmailError extends Error {}

/** The provider is not taking messages for now. Waiting does not count as a failed attempt. */
export class EmailDeferredError extends Error {}

export interface EmailSender {
  send(message: EmailMessage, idempotencyKey: string): Promise<void>;
}

export interface EmailServiceDeps {
  outbox: EmailOutboxRepository;
  box: SecretBox;
  logger: Logger;
  /** Absent when no provider is configured: messages then wait in the outbox. */
  sender?: EmailSender;
}

export type EmailService = ReturnType<typeof createEmailService>;

export function createEmailService({ outbox, box, logger, sender }: EmailServiceDeps) {
  let running: Promise<void> | undefined;

  const read = (entry: OutboxEntry): EmailMessage =>
    JSON.parse(box.open(Buffer.from(entry.sealed, 'base64'))) as EmailMessage;

  const deliver = async (entry: OutboxEntry, target: EmailSender): Promise<void> => {
    try {
      await target.send(read(entry), entry.id);
      await outbox.markSent(entry.id);
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message : 'unknown error';
      if (error instanceof EmailDeferredError) {
        logger.warn('email provider asked to wait', { emailId: entry.id, reason });
        await outbox.defer(entry.id, DEFER_SECONDS, reason);
        return;
      }
      const final = error instanceof PermanentEmailError || entry.attempts >= MAX_ATTEMPTS;
      logger.error('email delivery failed', { emailId: entry.id, kind: entry.kind, final, error });
      if (final) {
        await outbox.markFailed(entry.id, reason);
      } else {
        const delay = Math.min(FIRST_RETRY_SECONDS * 2 ** (entry.attempts - 1), MAX_RETRY_SECONDS);
        await outbox.retryLater(entry.id, delay, reason);
      }
    }
  };

  const deliverDue = async (): Promise<void> => {
    await outbox.abandonStale();
    if (!sender) return;
    for (;;) {
      const due = await outbox.claimDue(BATCH_SIZE, LEASE_SECONDS, WAITING_EMAILS_PER_HOUR);
      for (const entry of due) {
        await deliver(entry, sender);
      }
      if (due.length < BATCH_SIZE) return;
    }
  };

  /** Sends everything that is due. Overlapping calls share one run. */
  const run = async (): Promise<void> => {
    running ??= deliverDue().finally(() => {
      running = undefined;
    });
    return running;
  };

  /** Saves a message for sending. Inside a transaction, pass it and call `runSoon` afterwards. */
  const enqueue = async (kind: EmailKind, message: EmailMessage, db?: Sql | Tx): Promise<string> =>
    outbox.add(
      {
        kind,
        recipient: message.to,
        subject: message.subject,
        sealed: box.seal(JSON.stringify(message)).toString('base64'),
        lifetimeSeconds: WAITING_KINDS.has(kind) ? null : ACCOUNT_EMAIL_LIFETIME_SECONDS,
      },
      db,
    );

  return {
    run,
    enqueue,

    /** For notices that are only a courtesy: left out while many are still waiting. */
    async enqueueIfRoom(kind: keyof typeof MAX_WAITING, message: EmailMessage, db: Tx): Promise<void> {
      if ((await outbox.countWaiting(kind, message.to, db)) >= MAX_WAITING[kind]) {
        logger.warn('too many emails waiting, one was left out', { kind });
        return;
      }
      await enqueue(kind, message, db);
    },

    removeFinished: (): Promise<void> => outbox.removeFinished(KEEP_FINISHED_DAYS),

    /** Starts sending without keeping the visitor waiting. */
    runSoon(): void {
      void run().catch((error: unknown) => logger.error('email run failed', { error }));
    },

    /** Unsent messages, newest first. Used by the mail command when no provider is set up. */
    async listWaiting(limit: number): Promise<EmailMessage[]> {
      return (await outbox.listPending(limit)).map(read);
    },
  };
}
