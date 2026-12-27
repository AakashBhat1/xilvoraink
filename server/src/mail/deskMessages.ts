import type { Order } from '@xilvoraink/contracts';
import { compose, type EmailMessage } from './messages';

const money = (cents: number, currency: string): string => `${currency} ${(cents / 100).toFixed(2)}`;

type OrderedLine = Pick<Order['lines'][number], 'title' | 'format' | 'quantity' | 'lineTotalCents'>;

export interface PlacedOrder {
  number: string;
  currency: string;
  totalCents: number;
  lines: readonly OrderedLine[];
}

/** Emails about orders, messages to the publisher and the newsletter. */
export const deskMessages = {
  orderPlaced: (to: string, name: string, origin: string, order: PlacedOrder): EmailMessage =>
    compose(to, name, {
      subject: `We received your order ${order.number}`,
      paragraphs: [
        ...order.lines.map(
          (line) =>
            `${String(line.quantity)} × ${line.title} (${line.format}): ${money(line.lineTotalCents, order.currency)}`,
        ),
        `Total: ${money(order.totalCents, order.currency)}`,
        order.totalCents > 0
          ? 'Your order is awaiting payment. Nothing has been charged. We will contact you about payment and delivery.'
          : 'There is nothing to pay for this order. We will contact you about delivery.',
      ],
      action: { label: 'See your order', url: `${origin}/order-confirmation/${order.number}` },
    }),

  orderCancelled: (to: string, name: string, origin: string, number: string): EmailMessage =>
    compose(to, name, {
      subject: `Your order ${number} was cancelled`,
      paragraphs: [
        `Order ${number} was cancelled by Xilvora Ink. You do not need to pay for it.`,
        'If you did not expect this, please write to us through the contact page.',
      ],
      action: { label: 'Contact us', url: `${origin}/contact` },
    }),

  // No name and nothing the sender wrote: anyone can type any address into a form.
  inquiryReceived: (to: string, reference: string): EmailMessage =>
    compose(to, undefined, {
      subject: `We received your message (${reference})`,
      paragraphs: [
        `Thank you for writing to Xilvora Ink. Your message was saved with the reference ${reference}.`,
        'If you did not write to us, you can ignore this email.',
      ],
    }),

  newsletterConfirm: (to: string, origin: string, token: string, subject: string): EmailMessage =>
    compose(to, undefined, {
      subject: 'Confirm your Xilvora Ink newsletter',
      paragraphs: [
        'Someone asked for the Xilvora Ink newsletter with this email address. Confirm to receive it, or to change what you receive.',
        `Discipline: ${subject}`,
        'If this was not you, you can ignore this email. You will not be subscribed.',
      ],
      action: { label: 'Confirm the newsletter', url: `${origin}/newsletter/confirm#token=${token}` },
    }),

  newsletterWelcome: (to: string, origin: string, unsubscribeToken: string): EmailMessage =>
    compose(to, undefined, {
      subject: 'You are subscribed to Xilvora Ink',
      paragraphs: ['Your newsletter is confirmed. You can stop it at any time with this link.'],
      action: { label: 'Unsubscribe', url: `${origin}/newsletter/unsubscribe#token=${unsubscribeToken}` },
    }),

  staffNotice: (to: string, origin: string, what: string, reference: string, path: string): EmailMessage =>
    compose(to, undefined, {
      subject: `${what}: ${reference}`,
      paragraphs: [`${what} ${reference} is waiting in the staff inbox.`],
      action: { label: 'Open the staff inbox', url: `${origin}${path}` },
    }),
};
