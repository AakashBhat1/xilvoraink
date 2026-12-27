import type {
  ContactRequest,
  InboxQuery,
  Inquiry,
  InquiryKind,
  InquiryReceipt,
  LibraryInquiryRequest,
} from '@xilvoraink/contracts';
import { clientNetwork } from '../http/clientNetwork';
import { notFound, rateLimited, serviceUnavailable } from '../http/errors';
import type { Logger } from '../log';
import { deskMessages } from '../mail/deskMessages';
import { addAuditEntry } from '../repositories/auditLog';
import type { InquiryRepository, NewInquiry, StoredReceipt } from '../repositories/inquiryRepository';
import type { Page } from '../repositories/orderRepository';
import { nextReference } from '../repositories/referenceNumbers';
import type { EmailService } from './emailService';
import type { HumanCheck } from './humanCheck';
import { contentHash, keyReused } from './idempotency';
import type { StaffActor } from './orderService';
import type { Throttles } from './throttles';

const HOUR_SECONDS = 3_600;

export const FORM_LIMITS = {
  // Far below the limits for everyone, so one network cannot close the forms for the others.
  networkInquiries: { attempts: 20, windowSeconds: HOUR_SECONDS },
  networkNewsletter: { attempts: 20, windowSeconds: HOUR_SECONDS },
  // Everyone together: keeps a flood from filling the database or the staff inbox.
  allInquiries: { attempts: 1_000, windowSeconds: HOUR_SECONDS },
  // Anyone can type any address, so one address gets few emails and strangers cannot flood it.
  inquiryEmail: { attempts: 3, windowSeconds: HOUR_SECONDS },
  allInquiryEmails: { attempts: 300, windowSeconds: HOUR_SECONDS },
  newsletterEmail: { attempts: 3, windowSeconds: HOUR_SECONDS },
  allNewsletterEmails: { attempts: 300, windowSeconds: HOUR_SECONDS },
} as const;

export type FormThrottles = Throttles<keyof typeof FORM_LIMITS>;

/** One mailbox for limits: `name+anything@` arrives at `name@`. */
export const mailboxOf = (address: string): string => address.replace(/\+[^@]*(?=@)/, '');

export const tooManyFromNetwork = () =>
  rateLimited('Many messages came from your network in the last hour. Please try again later.');

export interface InquiryServiceDeps {
  inquiries: InquiryRepository;
  email: EmailService;
  throttles: FormThrottles;
  humanCheck: HumanCheck;
  origin: string;
  staffEmail?: string;
  logger: Logger;
}

type InquiryContent = Omit<NewInquiry, 'kind' | 'reference' | 'idempotencyKey' | 'requestHash'>;

interface Submission {
  kind: InquiryKind;
  content: InquiryContent;
  idempotencyKey: string;
  turnstileToken?: string;
  ip: string;
}

const PREFIX = { contact: 'XLV-INQ', library: 'XLV-LIB' } as const;
const STAFF_LABEL = { contact: 'New message', library: 'New library inquiry' } as const;

export type InquiryService = ReturnType<typeof createInquiryService>;

export function createInquiryService(deps: InquiryServiceDeps) {
  const { inquiries, email, throttles, humanCheck, origin, staffEmail, logger } = deps;

  const receiptOf = (stored: StoredReceipt, requestHash: Buffer): InquiryReceipt => {
    if (!stored.requestHash.equals(requestHash)) throw keyReused();
    return { reference: stored.reference, receivedAt: stored.receivedAt.toISOString() };
  };

  const mayAcknowledge = async (address: string): Promise<boolean> =>
    (await throttles.withinLimit('inquiryEmail', mailboxOf(address))) &&
    (await throttles.withinLimit('allInquiryEmails', ''));

  const save = async (submission: Submission, requestHash: Buffer): Promise<StoredReceipt> => {
    const { kind, content, idempotencyKey } = submission;
    // Before the security check: its token works only once, so a repeated request would fail it.
    const earlier = await inquiries.findReceipt(idempotencyKey);
    if (earlier) return earlier;

    await humanCheck(submission.turnstileToken, submission.ip);
    if (!(await throttles.withinLimit('networkInquiries', clientNetwork(submission.ip)))) {
      throw tooManyFromNetwork();
    }
    if (!(await throttles.withinLimit('allInquiries', ''))) {
      logger.warn('hourly limit for inquiries used up');
      throw serviceUnavailable('We are very busy at the moment. Please try again in an hour.', 'BUSY');
    }
    const acknowledge = await mayAcknowledge(content.email);

    const stored = await inquiries.inTransaction(async (tx) => {
      await inquiries.lockKey(tx, idempotencyKey);
      const meanwhile = await inquiries.findReceipt(idempotencyKey, tx);
      if (meanwhile) return meanwhile;
      const reference = await nextReference(tx, PREFIX[kind]);
      const added = await inquiries.add(tx, { kind, reference, idempotencyKey, requestHash, ...content });
      if (acknowledge) {
        await email.enqueueIfRoom('inquiry_received', deskMessages.inquiryReceived(content.email, reference), tx);
      }
      if (staffEmail) {
        const path = `/staff/inbox?tab=${kind}&q=${reference}`;
        await email.enqueueIfRoom(
          'staff_notice',
          deskMessages.staffNotice(staffEmail, origin, STAFF_LABEL[kind], reference, path),
          tx,
        );
      }
      return added;
    });
    email.runSoon();
    return stored;
  };

  const saving = new Map<string, Promise<StoredReceipt>>();
  /**
   * Saves a message once per idempotency key, together with its emails. A copy that arrives
   * meanwhile waits for the first one, so it uses up neither the security check nor a limit.
   */
  const submit = async (submission: Submission): Promise<InquiryReceipt> => {
    const { kind, content, idempotencyKey } = submission;
    const requestHash = contentHash({ kind, ...content });
    const running =
      saving.get(idempotencyKey) ??
      save(submission, requestHash).finally(() => saving.delete(idempotencyKey));
    saving.set(idempotencyKey, running);
    return receiptOf(await running, requestHash);
  };

  return {
    contact: (request: ContactRequest, ip: string): Promise<InquiryReceipt> => {
      const { idempotencyKey, turnstileToken, affiliation, ...rest } = request;
      return submit({
        kind: 'contact',
        content: { ...rest, organisation: affiliation },
        idempotencyKey,
        turnstileToken,
        ip,
      });
    },

    library: (request: LibraryInquiryRequest, ip: string): Promise<InquiryReceipt> =>
      submit({
        kind: 'library',
        content: {
          name: request.name,
          email: request.email,
          organisation: request.institution,
          topic: request.package,
          subject: request.package,
          message: request.notes,
        },
        idempotencyKey: request.idempotencyKey,
        turnstileToken: request.turnstileToken,
        ip,
      }),

    list: (
      kind: InquiryKind,
      query: Pick<InboxQuery, 'state' | 'q'>,
      page: Page,
    ): Promise<{ inquiries: Inquiry[]; total: number }> => inquiries.list(kind, query, page),

    async setHandled(actor: StaffActor, id: string, handled: boolean): Promise<void> {
      await inquiries.inTransaction(async (tx) => {
        if (!(await inquiries.setHandled(tx, id, handled))) {
          throw notFound('This message no longer exists.', 'INQUIRY_NOT_FOUND');
        }
        await addAuditEntry(tx, {
          action: handled ? 'inquiry.handled' : 'inquiry.reopened',
          entityType: 'inquiry',
          entityId: id,
          actorId: actor.id,
          ip: actor.client.ip,
        });
      });
    },

    countOpen: (): Promise<Record<InquiryKind, number>> => inquiries.countOpen(),
  };
}
