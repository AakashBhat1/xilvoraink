import { escapeHtml } from '../spa/headInjector';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export type EmailKind =
  | 'verify_email'
  | 'account_exists'
  | 'reset_password'
  | 'password_changed'
  | 'two_factor_changed'
  | 'two_factor_locked'
  | 'order_placed'
  | 'order_cancelled'
  | 'inquiry_received'
  | 'newsletter_confirm'
  | 'newsletter_welcome'
  | 'staff_notice';

interface MessageContent {
  subject: string;
  paragraphs: string[];
  action?: { label: string; url: string };
}

export function compose(to: string, name: string | undefined, content: MessageContent): EmailMessage {
  const greeting = name ? `Hello ${name},` : 'Hello,';
  const { subject, paragraphs, action } = content;
  const text = [
    greeting,
    ...paragraphs,
    ...(action ? [`${action.label}:\n${action.url}`] : []),
    'Xilvora Ink',
  ].join('\n\n');
  const html = [
    `<p>${escapeHtml(greeting)}</p>`,
    ...paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`),
    ...(action
      ? [
          `<p><a href="${escapeHtml(action.url)}">${escapeHtml(action.label)}</a></p>`,
          `<p>If the link does not open, copy this address into your browser:<br>${escapeHtml(action.url)}</p>`,
        ]
      : []),
    '<p>Xilvora Ink</p>',
  ].join('\n');
  return { to, subject, text, html };
}

const IGNORE = 'If this was not you, you can ignore this email. Nothing will change.';

// Links carry their token after `#`, which browsers never send to servers or proxies.
export const messages = {
  // No name: until the address is confirmed, a stranger may have typed it.
  verifyEmail: (to: string, origin: string, token: string): EmailMessage =>
    compose(to, undefined, {
      subject: 'Confirm your Xilvora Ink account',
      paragraphs: [
        'Confirm your email address to finish creating your account. You will be asked for the password you chose. The link works for 24 hours.',
        IGNORE,
      ],
      action: { label: 'Confirm my email address', url: `${origin}/verify-email#token=${token}` },
    }),

  accountExists: (to: string, name: string, origin: string): EmailMessage =>
    compose(to, name, {
      subject: 'You already have a Xilvora Ink account',
      paragraphs: [
        'Someone tried to create an account with this email address, but you already have one. You can sign in, or choose "Forgot password?" on the sign-in page.',
        IGNORE,
      ],
      action: { label: 'Sign in', url: `${origin}/login` },
    }),

  resetPassword: (to: string, name: string, origin: string, token: string): EmailMessage =>
    compose(to, name, {
      subject: 'Reset your Xilvora Ink password',
      paragraphs: [
        'Use this link to choose a new password. It works once, for 1 hour. Every device will be signed out.',
        IGNORE,
      ],
      action: { label: 'Choose a new password', url: `${origin}/reset-password#token=${token}` },
    }),

  passwordChanged: (to: string, name: string, origin: string): EmailMessage =>
    compose(to, name, {
      subject: 'Your Xilvora Ink password was changed',
      paragraphs: [
        'The password for your account was just changed, and other devices were signed out.',
        'If this was not you, reset your password now.',
      ],
      action: { label: 'Go to sign in', url: `${origin}/login` },
    }),

  twoFactorChanged: (to: string, name: string, enabled: boolean): EmailMessage =>
    compose(to, name, {
      subject: `Two-factor sign-in was turned ${enabled ? 'on' : 'off'}`,
      paragraphs: [
        `Two-factor sign-in for your Xilvora Ink account was just turned ${enabled ? 'on' : 'off'}.`,
        'If this was not you, reset your password now from the sign-in page and then contact Xilvora Ink, who can restore your sign-in.',
      ],
    }),

  twoFactorLocked: (to: string, name: string, origin: string): EmailMessage =>
    compose(to, name, {
      subject: 'Someone may know your Xilvora Ink password',
      paragraphs: [
        'Your correct password was entered, followed by several wrong two-factor codes. We are refusing codes for 30 minutes.',
        'If this was not you, choose a new password now. Your account has not been opened.',
      ],
      action: { label: 'Go to sign in', url: `${origin}/login` },
    }),
};
