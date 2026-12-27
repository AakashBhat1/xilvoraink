import type { Hono } from 'hono';
import type { Sql } from './db/client';
import type { Logger } from './log';
import type { SignedInVariables } from './middleware/session';
import type { AccountRepository } from './repositories/accountRepository';
import { createInquiryRepository } from './repositories/inquiryRepository';
import { createNewsletterRepository } from './repositories/newsletterRepository';
import { createOrderRepository } from './repositories/orderRepository';
import { createFormRoutes } from './routes/formRoutes';
import { createCartRoutes, createOrderRoutes } from './routes/orderRoutes';
import { createStaffRoutes } from './routes/staffRoutes';
import type { EmailService } from './services/emailService';
import type { HumanCheck } from './services/humanCheck';
import { createInquiryService, FORM_LIMITS, type InquiryService } from './services/inquiryService';
import { createNewsletterService } from './services/newsletterService';
import { createOrderService, type OrderService } from './services/orderService';
import { createThrottles } from './services/throttles';

export interface DeskDeps {
  accounts: AccountRepository;
  email: EmailService;
  humanCheck: HumanCheck;
  origin: string;
  throttleSecret: string;
  staffEmail?: string;
  logger: Logger;
}

export interface Desk {
  forms: Hono;
  cart: Hono;
  orders: Hono<{ Variables: SignedInVariables }>;
  staff: Hono<{ Variables: SignedInVariables }>;
  services: { orders: OrderService; inquiries: InquiryService };
}

/** Wires what visitors send to the publisher: orders, messages and newsletter sign-ups. */
export function createDesk(sql: Sql, deps: DeskDeps): Desk {
  const { accounts, email, humanCheck, origin, staffEmail, logger } = deps;
  const throttles = createThrottles(accounts, deps.throttleSecret, FORM_LIMITS);
  const orders = createOrderService({
    orders: createOrderRepository(sql),
    email,
    origin,
    staffEmail,
  });
  const inquiries = createInquiryService({
    inquiries: createInquiryRepository(sql),
    email,
    throttles,
    humanCheck,
    origin,
    staffEmail,
    logger,
  });
  const newsletter = createNewsletterService({
    newsletter: createNewsletterRepository(sql),
    email,
    throttles,
    humanCheck,
    origin,
    logger,
  });
  return {
    forms: createFormRoutes({ inquiries, newsletter }),
    cart: createCartRoutes(orders),
    orders: createOrderRoutes(orders),
    staff: createStaffRoutes({ orders, inquiries, newsletter }),
    services: { orders, inquiries },
  };
}
