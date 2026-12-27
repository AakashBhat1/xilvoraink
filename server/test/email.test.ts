import { describe, expect, it, vi } from 'vitest';
import { createSecretBox, hashPassword, verifyPassword } from '../src/auth/crypto';
import { clientNetwork } from '../src/http/clientNetwork';
import { createLogger } from '../src/log';
import { messages } from '../src/mail/messages';
import { createResendSender } from '../src/mail/resendSender';
import type { EmailOutboxRepository, OutboxEntry } from '../src/repositories/emailOutboxRepository';
import { createEmailService, EmailDeferredError, PermanentEmailError } from '../src/services/emailService';

const logger = createLogger({ stdout: { write: () => {} }, stderr: { write: () => {} } });
const message = messages.accountExists('a@example.com', 'Ada <script>', 'https://x.example');

describe('Resend sender', () => {
  const answer = (status: number) => vi.fn<typeof fetch>(async () => new Response('{}', { status }));

  it('sends the message with an idempotency key', async () => {
    const fetchImpl = answer(200);
    await createResendSender('re_key', 'noreply@x.example', fetchImpl).send(message, 'mail-1');
    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe('https://api.resend.com/emails');
    expect(new Headers(init?.headers).get('Idempotency-Key')).toBe('mail-1');
    expect(JSON.parse(String(init?.body))).toMatchObject({ to: ['a@example.com'], from: 'Xilvora Ink <noreply@x.example>' });
  });

  it('gives up only on refused messages', async () => {
    const send = (status: number) => createResendSender('k', 'n@x.example', answer(status)).send(message, 'id');
    await expect(send(422)).rejects.toBeInstanceOf(PermanentEmailError);
    await expect(send(429)).rejects.toBeInstanceOf(EmailDeferredError);
    for (const status of [401, 403, 409, 500]) {
      await expect(send(status)).rejects.not.toBeInstanceOf(PermanentEmailError);
    }
  });
});

describe('email service', () => {
  const box = createSecretBox('master secret', 'email');
  const setup = (attempts: number, failure?: Error) => {
    const entry: OutboxEntry = { id: '1', kind: 'k', attempts, sealed: box.seal(JSON.stringify(message)).toString('base64') };
    const outbox = {
      claimDue: vi.fn().mockResolvedValueOnce([entry]).mockResolvedValue([]),
      abandonStale: vi.fn().mockResolvedValue(undefined),
      markSent: vi.fn().mockResolvedValue(undefined),
      markFailed: vi.fn().mockResolvedValue(undefined),
      retryLater: vi.fn().mockResolvedValue(undefined),
      defer: vi.fn().mockResolvedValue(undefined),
    };
    const send = vi.fn(async () => {
      if (failure) throw failure;
    });
    const service = createEmailService({
      outbox: outbox as unknown as EmailOutboxRepository,
      box,
      logger,
      sender: { send },
    });
    return { outbox, send, service };
  };

  it('delivers once even when two runs overlap', async () => {
    const { outbox, send, service } = setup(1);
    await Promise.all([service.run(), service.run()]);
    expect(send).toHaveBeenCalledExactlyOnceWith(message, '1');
    expect(outbox.markSent).toHaveBeenCalledWith('1');
  });

  it('waits longer after each failure and stops after eight', async () => {
    const third = setup(3, new Error('down'));
    await third.service.run();
    expect(third.outbox.retryLater).toHaveBeenCalledWith('1', 120, 'down');
    const eighth = setup(8, new Error('down'));
    await eighth.service.run();
    expect(eighth.outbox.markFailed).toHaveBeenCalledWith('1', 'down');
  });

  it('waits without giving up when the provider is over its limit', async () => {
    const { outbox, service } = setup(8, new EmailDeferredError('429'));
    await service.run();
    expect(outbox.defer).toHaveBeenCalledWith('1', 900, '429');
    expect(outbox.markFailed).not.toHaveBeenCalled();
  });

  it('does not retry a refused message', async () => {
    const { outbox, service } = setup(1, new PermanentEmailError('refused'));
    await service.run();
    expect(outbox.markFailed).toHaveBeenCalledWith('1', 'refused');
  });
});

describe('client network', () => {
  it.each([
    ['203.0.113.9', '203.0.113.9'],
    ['::ffff:203.0.113.9', '203.0.113.9'],
    ['2001:DB8:0:1::5', '2001:db8:0:1::/64'],
    ['2001:db8:0:1:ffff:1:2:3', '2001:db8:0:1::/64'],
    ['2001:0db8::1', '2001:db8:0:0::/64'],
    ['::1', '0:0:0:0::/64'],
  ])('%s belongs to %s', (ip, network) => {
    expect(clientNetwork(ip)).toBe(network);
  });
});

describe('secrets', () => {
  it('escapes names in email HTML', () => {
    expect(message.html).toContain('Ada &lt;script&gt;');
  });

  it('opens a sealed value only with the same secret and purpose, and detects changes', () => {
    const sealed = createSecretBox('s', 'a').seal('hello');
    expect(createSecretBox('s', 'a').open(sealed)).toBe('hello');
    expect(() => createSecretBox('s', 'b').open(sealed)).toThrow();
    expect(() => createSecretBox('t', 'a').open(sealed)).toThrow();
    const changed = Buffer.from(sealed);
    changed[changed.length - 1] = (changed[changed.length - 1] ?? 0) ^ 1;
    expect(() => createSecretBox('s', 'a').open(changed)).toThrow();
  });

  it('salts password hashes and compares accented passwords however they are typed', async () => {
    const [first, second] = await Promise.all([hashPassword('caf\u00e9 au lait'), hashPassword('caf\u00e9 au lait')]);
    expect(first).not.toBe(second);
    expect(await verifyPassword('cafe\u0301 au lait', first)).toBe(true);
    expect(await verifyPassword('cafe au lait', first)).toBe(false);
    expect(await verifyPassword('anything', undefined)).toBe(false);
    await expect(verifyPassword('x', 'md5:abc')).rejects.toThrow('Unsupported');
  });
});
