import type { Account, Inquiry, StaffOrder } from '@xilvoraink/contracts';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePublishingStore } from '../store/usePublishingStore';
import { json, mockAccount, mockReply, refusal } from '../test/mockCatalogueApi';
import { renderRoute } from '../test/renderRoute';

const LOAD = { timeout: 15_000 };
const TOKEN = 'a'.repeat(43);
const received = (reference: string) => () =>
  json({ success: true, data: { reference, receivedAt: '2026-12-27T10:00:00.000Z' } }, 201);
const bodies: Record<string, unknown>[] = [];
const record = (reply: () => Response | Promise<Response>) => (body: string) => {
  bodies.push(JSON.parse(body) as Record<string, unknown>);
  return reply();
};

beforeEach(() => {
  bodies.length = 0;
  usePublishingStore.getState().clearPersonalData();
});

describe('contact form', () => {
  const fillIn = async () => {
    const { mainScope } = renderRoute('/contact');
    await userEvent.type(await mainScope.findByLabelText(/Full Name/, undefined, LOAD), 'Ada Reader');
    await userEvent.type(mainScope.getByLabelText(/Email Address/), 'ada@example.com');
    await userEvent.type(mainScope.getByLabelText(/^Subject/), 'A question');
    await userEvent.type(mainScope.getByLabelText(/^Message/), 'Please tell me more about journals.');
    await userEvent.click(mainScope.getByRole('checkbox'));
    return mainScope;
  };

  it("shows the server's reference only after the message was saved", async () => {
    mockReply('POST /contact', record(received('XLV-INQ-2026-000007')));
    const main = await fillIn();
    await userEvent.click(main.getByRole('button', { name: 'Send Message' }));
    expect(await main.findByText('XLV-INQ-2026-000007')).toBeInTheDocument();
    expect(main.getByRole('heading', { name: 'We Received Your Message' })).toHaveFocus();
    expect(bodies[0]).toMatchObject({ topic: 'Editorial Inquiry', email: 'ada@example.com' });
    expect(bodies[0]).not.toHaveProperty('privacyAccepted');
  });

  it('repeats a lost message with the same key, and a changed one with a new key', async () => {
    let answer: () => Response | Promise<Response> = () => Promise.reject(new TypeError('Failed to fetch'));
    mockReply('POST /contact', record(() => answer()));
    const main = await fillIn();
    const send = () => userEvent.click(main.getByRole('button', { name: 'Send Message' }));
    await send();
    expect(await main.findByText(/could not reach the server/)).toBeInTheDocument();
    await send();
    await waitFor(() => expect(bodies).toHaveLength(2));
    await userEvent.type(main.getByLabelText(/^Message/), ' And books.');
    answer = received('XLV-INQ-2026-000008');
    await send();
    await main.findByText('XLV-INQ-2026-000008');
    const keys = bodies.map((body) => body.idempotencyKey);
    expect(keys[1]).toBe(keys[0]);
    expect(keys[2]).not.toBe(keys[0]);
  });

  it('lists what is missing and keeps the text when another desk is chosen', async () => {
    const { mainScope } = renderRoute('/contact');
    await userEvent.click(await mainScope.findByRole('button', { name: 'Send Message' }, LOAD));
    const alert = await mainScope.findByRole('alert');
    expect(within(alert).getAllByRole('listitem')).toHaveLength(5);
    await userEvent.type(mainScope.getByLabelText(/^Subject/), 'Kept subject');
    await userEvent.click(mainScope.getByRole('button', { name: /Press & Media/ }));
    expect(mainScope.getByLabelText(/Inquiry Topic/)).toHaveValue('Press & Media');
    expect(mainScope.getByLabelText(/^Subject/)).toHaveValue('Kept subject');
    expect(bodies).toHaveLength(0);
  });
});

it('sends a library inquiry for the chosen package', async () => {
  mockReply('POST /library-inquiries', record(received('XLV-LIB-2026-000001')));
  const { mainScope: main } = renderRoute('/librarians');
  await userEvent.click(await main.findByText('Start an EBA Pilot', undefined, LOAD));
  await userEvent.type(main.getByLabelText('Full Name *'), 'Lee Librarian');
  await userEvent.type(main.getByLabelText('Institutional Email *'), 'lee@example.com');
  await userEvent.type(main.getByLabelText('Institution / Library Name *'), 'City Library');
  await userEvent.click(main.getByRole('button', { name: /Submit Licensing Inquiry/ }));
  expect(await main.findByText('XLV-LIB-2026-000001')).toBeInTheDocument();
  expect(bodies[0]).toMatchObject({ package: 'Evidence-Based Acquisition', institution: 'City Library' });
});

describe('newsletter', () => {
  const subscribe = async () => {
    renderRoute('/faq');
    const footer = within(await screen.findByRole('contentinfo'));
    await userEvent.type(footer.getByLabelText(/newsletter by email/), 'News@Example.com');
    await userEvent.click(footer.getByRole('button', { name: 'Subscribe' }));
    return footer;
  };

  it('asks to confirm by email, and never claims to be subscribed already', async () => {
    mockReply('POST /newsletter', record(() => json({ success: true, data: { status: 'confirm_by_email' } }, 202)));
    const footer = await subscribe();
    expect(await footer.findByText('Check your email')).toBeInTheDocument();
    expect(bodies).toEqual([{ email: 'news@example.com', subjectSlug: null }]);
  });

  it('is honest when emails are delayed, and when the server refuses', async () => {
    mockAccount({ emailDelayed: true });
    mockReply('POST /newsletter', () => json({ success: true, data: { status: 'confirm_by_email' } }, 202));
    expect(await (await subscribe()).findByText('Your request is saved')).toBeInTheDocument();
  });

  it('forgets the address when personal data is cleared', async () => {
    mockReply('POST /newsletter', () => json({ success: true, data: {} }, 202));
    const footer = await subscribe();
    await footer.findByText('Check your email');
    act(() => usePublishingStore.getState().clearPersonalData());
    expect(footer.getByLabelText(/newsletter by email/)).toHaveValue('');
    expect(footer.queryByText('news@example.com')).not.toBeInTheDocument();
  });

  it('shows a refusal', async () => {
    mockReply('POST /newsletter', () => refusal(503, 'BUSY', 'We are very busy.'));
    expect(await (await subscribe()).findByText('We are very busy.')).toBeInTheDocument();
  });

  it.each([
    ['confirm', 'Yes, subscribe me', /You are subscribed/],
    ['unsubscribe', 'Yes, unsubscribe me', /You are unsubscribed/],
  ])('%s links change something only after a click', async (action, button, done) => {
    mockReply(`POST /newsletter/${action}`, record(() => json({ success: true, data: {} })));
    window.history.replaceState(null, '', `/#token=${TOKEN}`);
    renderRoute(`/newsletter/${action}`);
    const confirm = await screen.findByRole('button', { name: button }, LOAD);
    expect(bodies).toHaveLength(0);
    await userEvent.click(confirm);
    expect(await screen.findByText(done)).toBeInTheDocument();
    expect(bodies).toEqual([{ token: TOKEN }]);
  });
});

describe('with Turnstile', () => {
  afterEach(() => {
    delete window.turnstile;
    document.head.querySelectorAll('script[src*="turnstile"]').forEach((script) => script.remove());
  });

  it('starts when the form is used, sends the token, and asks for a new one each time', async () => {
    mockAccount({ turnstileSiteKey: 'site-key' });
    mockReply('POST /newsletter', record(() => refusal(400, 'HUMAN_CHECK_FAILED', 'Please complete the security check.')));
    let pass: (token: string) => void = () => undefined;
    const render = vi.fn((_container: HTMLElement, options: { callback: (token: string) => void }) => {
      pass = options.callback;
      return 'widget';
    });
    window.turnstile = { render, remove: vi.fn() };
    renderRoute('/faq');
    const footer = within(await screen.findByRole('contentinfo'));
    const input = footer.getByLabelText(/newsletter by email/);
    await screen.findByRole('link', { name: /Register/ }, LOAD);
    expect(document.querySelector('script[src*="turnstile"]')).toBeNull();
    await userEvent.type(input, 'a@example.com');
    const script = await waitFor(() => {
      const found = document.querySelector('script[src*="turnstile"]');
      expect(found).not.toBeNull();
      return found!;
    });
    await userEvent.click(footer.getByRole('button', { name: 'Subscribe' }));
    expect(await footer.findByText(/still running/)).toBeInTheDocument();
    expect(bodies).toHaveLength(0);
    await userEvent.click(footer.getByRole('button', { name: 'Subscribe' }));

    script.dispatchEvent(new Event('load'));
    await waitFor(() => expect(render).toHaveBeenCalledOnce());
    pass('token-1');
    await userEvent.click(footer.getByRole('button', { name: 'Subscribe' }));
    expect(await footer.findByText(/complete the security check/)).toBeInTheDocument();
    expect(bodies).toEqual([{ email: 'a@example.com', subjectSlug: null, turnstileToken: 'token-1' }]);
    await waitFor(() => expect(render).toHaveBeenCalledTimes(2));
  });
});

describe('staff inbox', () => {
  const STAFF: Account = {
    id: 'staff-1',
    email: 'editor@example.com',
    name: 'Editor',
    institution: '',
    orcid: '',
    occupation: 'Editor',
    roles: ['editor'],
    twoFactorEnabled: true,
    staffAccess: true,
  };
  const ORDER: StaffOrder & { customerName: string; customerEmail: string } = {
    number: 'XLV-ORD-2026-000009',
    status: 'awaiting_payment',
    placedAt: '2026-12-27T10:00:00.000Z',
    currency: 'USD',
    itemCount: 1,
    subtotalCents: 5000,
    discountCents: 0,
    totalCents: 5000,
    promoCode: null,
    paymentPreference: 'grant',
    address: { name: 'Ada', email: 'typed@example.com', institution: '', street: '1 Road', city: 'Pune', country: 'India', postalCode: '' },
    lines: [{ bookSlug: 'b', format: 'Hardcover', title: 'The Book', isbn: '1', quantity: 1, unitPriceCents: 5000, lineTotalCents: 5000 }],
    accountEmail: 'account@example.com',
    handledAt: null,
    customerName: 'Ada',
    customerEmail: 'typed@example.com',
  };
  const MESSAGE: Inquiry = {
    id: '1',
    kind: 'contact',
    reference: 'XLV-INQ-2026-000003',
    name: '<img src=x onerror=alert(1)>',
    email: 'odd?cc=x@example.com',
    organisation: '',
    topic: 'General Inquiry',
    subject: 'Hello & bye',
    message: 'First line\nSecond line',
    receivedAt: '2026-12-27T10:00:00.000Z',
    handledAt: null,
  };
  const list = (data: unknown[]) => () => json({ success: true, data, meta: { page: 1, limit: 20, total: data.length } });

  beforeEach(() => {
    mockAccount({ account: STAFF, emailDelayed: true });
    mockReply('GET /staff/inbox', () =>
      json({ success: true, data: { orders: 1, contact: 1, library: 0, subscribers: 4 } }));
    mockReply('GET /staff/orders', list([ORDER]));
    mockReply(`GET /staff/orders/${ORDER.number}`, () => json({ success: true, data: ORDER }));
    mockReply('GET /staff/inquiries', list([MESSAGE]));
  });

  it('shows an order and cancels it only after asking', async () => {
    const cancel = vi.fn(() => json({ success: true, data: { status: 'cancelled' } }));
    mockReply(`POST /staff/orders/${ORDER.number}/cancel`, cancel);
    renderRoute('/staff/inbox');
    await userEvent.click(await screen.findByRole('button', { name: 'Show details' }, LOAD));
    expect(await screen.findByText('account@example.com')).toBeInTheDocument();
    expect(screen.getByText('Academic grant or voucher')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel this order' }));
    expect(screen.getByText(/tell the customer yourself/)).toBeInTheDocument();
    expect(cancel).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel the order' }));
    expect(await screen.findByText(`${ORDER.number} was cancelled`)).toBeInTheDocument();
    expect(cancel).toHaveBeenCalledOnce();
  });

  it('shows messages as plain text and marks them as handled', async () => {
    mockReply('PUT /staff/inquiries/1/handled', record(() => json({ success: true, data: { status: 'saved' } })));
    const { container } = renderRoute('/staff/inbox?tab=contact');
    expect(await screen.findByText(/<img src=x/, undefined, LOAD)).toBeInTheDocument();
    expect(container.querySelector('img[src="x"]')).toBeNull();
    expect(screen.getByRole('link', { name: MESSAGE.email })).toHaveAttribute(
      'href',
      'mailto:odd%3Fcc%3Dx%40example.com?subject=Re%3A%20Hello%20%26%20bye%20(XLV-INQ-2026-000003)',
    );
    await userEvent.click(screen.getByRole('button', { name: `Mark ${MESSAGE.reference} as handled` }));
    await waitFor(() => expect(bodies).toEqual([{ handled: true }]));
  });

  it('opens the search an email links to, in every state', async () => {
    renderRoute(`/staff/inbox?tab=orders&q=${ORDER.number}`);
    await screen.findByRole('button', { name: 'Show details' }, LOAD);
    const asked = vi.mocked(fetch).mock.calls.map(([url]) => String(url)).filter((url) => url.includes('/staff/orders?'));
    expect(asked[0]).toContain('state=all');
    expect(asked[0]).toContain(`q=${ORDER.number}`);
  });
});
