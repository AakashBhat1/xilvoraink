import {
  contactRequestSchema,
  libraryInquiryRequestSchema,
  newsletterLinkSchema,
  newsletterRequestSchema,
} from '@xilvoraink/contracts';
import { Hono } from 'hono';
import { ok } from '../http/envelope';
import { validateRequest } from '../http/validate';
import { createRateLimiter, resolveClientIp } from '../middleware/rateLimit';
import type { InquiryService } from '../services/inquiryService';
import type { NewsletterService } from '../services/newsletterService';

const WINDOW_MS = 15 * 60_000;

/** Public forms: contact, library inquiries and the newsletter. */
export function createFormRoutes(deps: {
  inquiries: InquiryService;
  newsletter: NewsletterService;
}): Hono {
  const { inquiries, newsletter } = deps;
  const router = new Hono();
  const limitTo = (keyPrefix: string, limit: number) =>
    createRateLimiter({ keyPrefix, limit, windowMs: WINDOW_MS }).middleware;
  // One limit for both message forms.
  const messageLimit = limitTo('inquiry', 20);

  router.post('/contact', messageLimit, validateRequest('json', contactRequestSchema), async (c) =>
    ok(c, await inquiries.contact(c.req.valid('json'), resolveClientIp(c)), 201),
  );

  router.post(
    '/library-inquiries',
    messageLimit,
    validateRequest('json', libraryInquiryRequestSchema),
    async (c) => ok(c, await inquiries.library(c.req.valid('json'), resolveClientIp(c)), 201),
  );

  router.post(
    '/newsletter',
    limitTo('newsletter', 20),
    validateRequest('json', newsletterRequestSchema),
    async (c) => {
      await newsletter.request(c.req.valid('json'), resolveClientIp(c));
      return ok(c, { status: 'confirm_by_email' }, 202);
    },
  );

  const linkLimit = limitTo('newsletter-link', 30);
  router.post('/newsletter/confirm', linkLimit, validateRequest('json', newsletterLinkSchema), async (c) => {
    await newsletter.confirm(c.req.valid('json').token);
    return ok(c, { status: 'subscribed' });
  });
  router.post('/newsletter/unsubscribe', linkLimit, validateRequest('json', newsletterLinkSchema), async (c) => {
    await newsletter.unsubscribe(c.req.valid('json').token);
    return ok(c, { status: 'unsubscribed' });
  });

  return router;
}
