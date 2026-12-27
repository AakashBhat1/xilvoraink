import { randomBytes, randomUUID } from 'node:crypto';
import type { DemoRole, OrderItemInput } from '@xilvoraink/contracts';
import { hashPassword, issueToken } from '../auth/crypto';
import { serviceUnavailable } from '../http/errors';
import type { Logger } from '../log';
import type { AccountRepository, UserRecord } from '../repositories/accountRepository';
import type { DemoRepository } from '../repositories/demoRepository';
import { DEMO_CATALOGUE } from '../seed/catalogueSeedData';
import type { InquiryService } from './inquiryService';
import type { OrderService } from './orderService';
import type { ClientInfo, SessionService, StartedSession } from './sessionService';

/** A limit for one day, so a robot cannot fill the database. */
const MAX_VISITORS = 5_000;
const SAMPLE_IP = '127.0.0.1';

const SAMPLE_CUSTOMERS = [
  { name: 'Meera Nair', email: 'meera.nair@example.com', city: 'Kochi', country: 'India', quantity: 1 },
  { name: 'James Okafor', email: 'james.okafor@example.com', city: 'Leeds', country: 'United Kingdom', quantity: 3 },
] as const;

export interface DemoServiceDeps {
  demo: DemoRepository;
  accounts: AccountRepository;
  sessionService: SessionService;
  orders: OrderService;
  inquiries: InquiryService;
  logger: Logger;
}

export type DemoService = ReturnType<typeof createDemoService>;

/** Lets visitors try the whole site without email. Exists only in demo mode. */
export function createDemoService(deps: DemoServiceDeps) {
  const { demo, accounts, sessionService, orders, inquiries, logger } = deps;
  // Nobody knows this password, so demo accounts can only be opened by the demo buttons.
  let unusable: Promise<string> | undefined;

  const addUser = async (email: string, name: string): Promise<UserRecord> => {
    unusable ??= hashPassword(issueToken().token);
    const user = await accounts.findById(await demo.addUser(email, name, await unusable));
    if (!user) throw new Error('The demo account disappeared.');
    return user;
  };

  const addSampleOrders = async (): Promise<void> => {
    const books = DEMO_CATALOGUE.books.filter((book) => (book.formats[0]?.samplePriceUsd ?? 0) > 0);
    for (const [index, { name, email, city, country, quantity }] of SAMPLE_CUSTOMERS.entries()) {
      const book = books[index];
      const format = book?.formats[0];
      if (!book || !format) continue;
      const items: OrderItemInput[] = [{ bookSlug: book.slug, format: format.format, quantity }];
      const { totalCents } = await orders.quote({ items, promoCode: '' });
      await orders.place(await addUser(email, name), {
        idempotencyKey: randomUUID(),
        items,
        promoCode: '',
        expectedTotalCents: totalCents,
        paymentPreference: 'purchase_order',
        address: { name, email, institution: 'Sample University', street: '1 Sample Road', city, country, postalCode: '' },
      });
    }
  };

  const addSamples = async (): Promise<void> => {
    await addSampleOrders();
    await inquiries.contact(
      {
        idempotencyKey: randomUUID(),
        name: 'Lena Fischer',
        email: 'lena.fischer@example.com',
        affiliation: 'Sample Institute',
        topic: 'Editorial Inquiry',
        subject: 'Scope of the mathematics journal',
        message: 'Does the journal accept review articles? This is a sample message.',
      },
      SAMPLE_IP,
    );
    await inquiries.library(
      {
        idempotencyKey: randomUUID(),
        name: 'Omar Haddad',
        email: 'omar.haddad@example.com',
        institution: 'Sample City Library',
        package: 'Subject Collections',
        notes: 'About 12,000 readers. This is a sample inquiry.',
      },
      SAMPLE_IP,
    );
    await demo.addSubscriber('reader.one@example.com', null, issueToken().token);
    await demo.addSubscriber('reader.two@example.com', DEMO_CATALOGUE.subjects[0]?.slug ?? null, issueToken().token);
  };

  return {
    /**
     * Signs a visitor in as a customer or as staff. Someone already in the demo keeps their account
     * and changes sides, so they can place an order and then handle it.
     */
    async signIn(role: DemoRole, current: UserRecord | undefined, client: ClientInfo): Promise<StartedSession> {
      if (!current && (await demo.countUsers()) >= MAX_VISITORS) {
        throw serviceUnavailable('The demo is very busy today. Please try again tomorrow.', 'BUSY');
      }
      const id = randomBytes(4).toString('hex');
      const { id: userId } = current ?? (await addUser(`visitor-${id}@example.com`, `Demo Visitor ${id}`));
      const staff = role === 'staff';
      await demo.setStaff(userId, staff, randomBytes(20));
      const user = await accounts.findById(userId);
      if (!user) throw serviceUnavailable('The demo is being cleaned up. Please try again.', 'BUSY');
      return sessionService.start(user, { remember: false, twoFactor: staff, client });
    },

    /** Every night: removes what visitors made and puts the samples back. */
    async resetIfDue(): Promise<void> {
      if (!(await demo.isResetDue())) return;
      await demo.clear();
      await addSamples();
      await demo.markReset();
      logger.info('demo data was reset');
    },
  };
}
