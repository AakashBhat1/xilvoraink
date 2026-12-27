import type { NewsletterRequest, Subscriber } from '@xilvoraink/contracts';
import { hashToken, issueToken } from '../auth/crypto';
import { clientNetwork } from '../http/clientNetwork';
import { AppError, badRequest, notFound, serviceUnavailable } from '../http/errors';
import type { Logger } from '../log';
import { deskMessages } from '../mail/deskMessages';
import { addAuditEntry } from '../repositories/auditLog';
import type { NewsletterRepository } from '../repositories/newsletterRepository';
import type { Page } from '../repositories/orderRepository';
import type { EmailService } from './emailService';
import type { HumanCheck } from './humanCheck';
import { mailboxOf, tooManyFromNetwork, type FormThrottles } from './inquiryService';
import type { StaffActor } from './orderService';

export interface NewsletterServiceDeps {
  newsletter: NewsletterRepository;
  email: EmailService;
  throttles: FormThrottles;
  humanCheck: HumanCheck;
  origin: string;
  logger: Logger;
}

export type NewsletterService = ReturnType<typeof createNewsletterService>;

export function createNewsletterService(deps: NewsletterServiceDeps) {
  const { newsletter, email, throttles, humanCheck, origin, logger } = deps;

  return {
    /**
     * Emails a confirmation link. The answer never tells whether the address is already subscribed,
     * and nothing changes for the address until its owner opens the link.
     */
    async request(request: NewsletterRequest, ip: string): Promise<void> {
      const { subjectSlug } = request;
      const subject = subjectSlug ? await newsletter.findSubject(subjectSlug) : 'All disciplines';
      if (!subject) {
        throw badRequest('Choose a discipline from the list.', 'VALIDATION_ERROR', {
          subjectSlug: 'Choose a discipline from the list.',
        });
      }
      await humanCheck(request.turnstileToken, ip);
      if (!(await throttles.withinLimit('networkNewsletter', clientNetwork(ip)))) {
        throw tooManyFromNetwork();
      }
      if (!(await throttles.withinLimit('allNewsletterEmails', ''))) {
        logger.warn('hourly limit for newsletter emails used up');
        throw serviceUnavailable('We are very busy at the moment. Please try again in an hour.', 'BUSY');
      }
      // Silent, because anything else would tell strangers about this address. Its last link works.
      if (!(await throttles.withinLimit('newsletterEmail', mailboxOf(request.email)))) return;
      const { token, hash } = issueToken();
      await newsletter.inTransaction(async (tx) => {
        await newsletter.dropUnsentRequests(tx, request.email);
        const emailId = await email.enqueue(
          'newsletter_confirm',
          deskMessages.newsletterConfirm(request.email, origin, token, subject),
          tx,
        );
        await newsletter.addRequest(tx, { tokenHash: hash, email: request.email, subjectSlug, emailId });
      });
      email.runSoon();
    },

    async confirm(token: string): Promise<void> {
      const confirmed = await newsletter.inTransaction(async (tx) => {
        const unsubscribe = issueToken().token;
        const subscriber = await newsletter.confirm(tx, hashToken(token), unsubscribe);
        if (subscriber?.isNew) {
          await email.enqueue(
            'newsletter_welcome',
            deskMessages.newsletterWelcome(subscriber.email, origin, unsubscribe),
            tx,
          );
        }
        return subscriber;
      });
      if (!confirmed) {
        throw new AppError({
          status: 400,
          code: 'INVALID_LINK',
          message: 'This link was already used or is no longer valid. You can ask for a new one.',
        });
      }
      email.runSoon();
    },

    /** Succeeds for any link, so opening it twice is not an error. */
    unsubscribe: (token: string): Promise<void> =>
      newsletter.inTransaction((tx) => newsletter.unsubscribe(tx, token)),

    list: (q: string, page: Page): Promise<{ subscribers: Subscriber[]; total: number }> =>
      newsletter.list(q, page),

    async remove(actor: StaffActor, id: string): Promise<void> {
      await newsletter.inTransaction(async (tx) => {
        if (!(await newsletter.remove(tx, id))) {
          throw notFound('This subscriber was already removed.', 'SUBSCRIBER_NOT_FOUND');
        }
        await addAuditEntry(tx, {
          action: 'newsletter.removed',
          entityType: 'newsletter_subscriber',
          entityId: id,
          actorId: actor.id,
          ip: actor.client.ip,
        });
      });
    },

    count: (): Promise<number> => newsletter.count(),
  };
}
