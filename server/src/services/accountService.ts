import { createHmac } from 'node:crypto';
import type { RegisterRequest, SignInRequest, UpdateProfileRequest } from '@xilvoraink/contracts';
import { hashPassword, hashToken, issueToken, verifyPassword } from '../auth/crypto';
import { AppError, rateLimited, serviceUnavailable, unauthorized } from '../http/errors';
import { clientNetwork } from '../http/clientNetwork';
import type { Logger } from '../log';
import { messages } from '../mail/messages';
import type { AccountRepository, UserRecord } from '../repositories/accountRepository';
import type { SessionRepository } from '../repositories/sessionRepository';
import type { EmailService } from './emailService';
import {
  checkedCredentials,
  type ClientInfo,
  type CurrentSession,
  type SessionService,
  type StartedSession,
} from './sessionService';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const REGISTRATION_TTL_SECONDS = 24 * HOUR;
const RESET_TTL_SECONDS = HOUR;
const CHALLENGE_TTL_SECONDS = 5 * MINUTE;

/** Limits per account or link, on top of the per-visitor limits on the routes. */
const LIMITS = {
  signIn: { attempts: 10, windowSeconds: 15 * MINUTE },
  // Across all networks. High, so that a stranger cannot easily lock the owner out.
  signInAnywhere: { attempts: 100, windowSeconds: 15 * MINUTE },
  password: { attempts: 10, windowSeconds: 15 * MINUTE },
  verify: { attempts: 10, windowSeconds: HOUR },
  // Apart from each other, so unwanted sign-ups cannot use up someone's password resets.
  registrationEmail: { attempts: 3, windowSeconds: HOUR },
  resetEmail: { attempts: 3, windowSeconds: HOUR },
  // Everyone together: protects the sending domain when many addresses are abused.
  allRegistrations: { attempts: 60, windowSeconds: HOUR },
  allResets: { attempts: 60, windowSeconds: HOUR },
} as const;

export type SignInOutcome =
  | { kind: 'signed_in'; session: StartedSession }
  | { kind: 'two_factor_required'; challengeToken: string; maxAgeSeconds: number };

export interface AccountServiceDeps {
  accounts: AccountRepository;
  sessions: SessionRepository;
  sessionService: SessionService;
  email: EmailService;
  origin: string;
  /** Keys the attempt counters, so the table does not list who tried to sign in. */
  throttleSecret: string;
  registrationOpen: boolean;
  logger: Logger;
}

const invalidLink = (): AppError =>
  new AppError({
    status: 400,
    code: 'INVALID_LINK',
    message: 'This link is no longer valid. Please ask for a new one.',
  });

const invalidCredentials = (): AppError =>
  unauthorized('The email address or password is not correct.', 'INVALID_CREDENTIALS');

export type AccountService = ReturnType<typeof createAccountService>;

export function createAccountService(deps: AccountServiceDeps) {
  const { accounts, sessions, sessionService, email, origin, logger } = deps;
  const background = new Set<Promise<void>>();

  const throttleKey = (purpose: keyof typeof LIMITS, subject: string): Buffer =>
    createHmac('sha256', deps.throttleSecret).update(`${purpose}:${subject}`).digest();

  const withinLimit = async (purpose: keyof typeof LIMITS, subject: string): Promise<boolean> => {
    const { attempts, windowSeconds } = LIMITS[purpose];
    return (await accounts.takeAttempt(throttleKey(purpose, subject), windowSeconds)) <= attempts;
  };

  const requireWithinLimit = async (purpose: keyof typeof LIMITS, subject: string): Promise<void> => {
    if (!(await withinLimit(purpose, subject))) {
      throw rateLimited('Too many attempts. Please wait 15 minutes and try again.');
    }
  };

  const requireRegistrationOpen = (): void => {
    if (!deps.registrationOpen) {
      throw serviceUnavailable(
        'We cannot send email at the moment, so this is not available. Please try again later.',
        'EMAIL_UNAVAILABLE',
      );
    }
  };

  const requireMailBudget = async (purpose: 'allRegistrations' | 'allResets'): Promise<void> => {
    if (!(await withinLimit(purpose, ''))) {
      logger.warn('hourly email budget used up', { purpose });
      throw serviceUnavailable('We are very busy at the moment. Please try again in an hour.', 'BUSY');
    }
  };

  /** Runs after the response, so its duration cannot reveal whether an account exists. */
  const inBackground = (task: string, work: () => Promise<void>): void => {
    const job = work()
      .catch((error: unknown) => logger.error('background account task failed', { task, error }))
      .finally(() => background.delete(job));
    background.add(job);
  };

  const sendMail = async (...args: Parameters<EmailService['enqueue']>): Promise<void> => {
    await email.enqueue(...args);
    void email.run().catch((error: unknown) => logger.error('email run failed', { error }));
  };

  /** Checks the signed-in person's own password before a sensitive change. */
  const confirmPassword = async (user: UserRecord, password: string): Promise<void> => {
    await requireWithinLimit('password', user.id);
    if (!(await verifyPassword(password, user.passwordHash))) {
      throw new AppError({
        status: 403,
        code: 'WRONG_PASSWORD',
        message: 'The password is not correct.',
        fields: { password: 'The password is not correct.' },
      });
    }
    await accounts.clearAttempts(throttleKey('password', user.id));
  };

  return {
    confirmPassword,
    sendMail,

    /** Waits for work started after a response. Used at shutdown and in tests. */
    async settle(): Promise<void> {
      await Promise.all(background);
    },

    /** Answers the same way whether or not the address already has an account. */
    async register(request: RegisterRequest): Promise<void> {
      requireRegistrationOpen();
      await requireMailBudget('allRegistrations');
      const passwordHash = await hashPassword(request.password);
      inBackground('register', async () => {
        if (!(await withinLimit('registrationEmail', request.email))) return;
        const existing = await accounts.findByEmail(request.email);
        if (existing) {
          await sendMail(
            'account_exists',
            messages.accountExists(existing.email, existing.name, origin),
          );
          return;
        }
        const { token, hash } = issueToken();
        await accounts.addPendingRegistration({
          tokenHash: hash,
          ttlSeconds: REGISTRATION_TTL_SECONDS,
          email: request.email,
          name: request.name,
          institution: request.institution,
          passwordHash,
        });
        await sendMail('verify_email', messages.verifyEmail(request.email, origin, token));
      });
    },

    /**
     * Needs both the emailed link and the password chosen at sign-up. A stranger who registers
     * someone else's address has only the password; the address owner has only the link.
     */
    async verifyEmail(token: string, password: string, client: ClientInfo): Promise<StartedSession> {
      const hash = hashToken(token);
      const pending = await accounts.findPendingRegistration(hash);
      if (!pending) throw invalidLink();
      await requireWithinLimit('verify', hash.toString('hex'));
      if (!(await verifyPassword(password, pending.passwordHash))) {
        throw new AppError({
          status: 403,
          code: 'WRONG_PASSWORD',
          message: 'This is not the password chosen when the account was created.',
          fields: { password: 'This is not the password chosen when the account was created.' },
        });
      }
      const userId = await accounts.activateRegistration(hash);
      const user = userId ? await accounts.findById(userId) : undefined;
      if (!userId || !user) throw invalidLink();
      await accounts.audit({ action: 'account.created', actorId: userId, targetUserId: userId, ip: client.ip });
      return sessionService.start(user, { remember: false, twoFactor: false, client });
    },

    async signIn(request: SignInRequest, client: ClientInfo): Promise<SignInOutcome> {
      const visitor = `${request.email} ${clientNetwork(client.ip)}`;
      await requireWithinLimit('signIn', visitor);
      await requireWithinLimit('signInAnywhere', request.email);
      const user = await accounts.findByEmail(request.email);
      const correct = await verifyPassword(request.password, user?.passwordHash);
      if (!user || !correct) throw invalidCredentials();
      await accounts.clearAttempts(throttleKey('signIn', visitor));

      if (user.twoFactorEnabled) {
        const { token, hash } = issueToken();
        const added = await sessions.addChallenge(
          hash,
          checkedCredentials(user),
          request.remember,
          CHALLENGE_TTL_SECONDS,
        );
        if (!added) throw invalidCredentials();
        return { kind: 'two_factor_required', challengeToken: token, maxAgeSeconds: CHALLENGE_TTL_SECONDS };
      }
      const session = await sessionService.start(user, {
        remember: request.remember,
        twoFactor: false,
        client,
      });
      return { kind: 'signed_in', session };
    },

    async forgotPassword(address: string): Promise<void> {
      requireRegistrationOpen();
      await requireMailBudget('allResets');
      inBackground('forgot password', async () => {
        if (!(await withinLimit('resetEmail', address))) return;
        const user = await accounts.findByEmail(address);
        if (!user) return;
        const { token, hash } = issueToken();
        await accounts.addPasswordReset(hash, user.id, RESET_TTL_SECONDS);
        await sendMail('reset_password', messages.resetPassword(user.email, user.name, origin, token));
      });
    },

    async resetPassword(token: string, newPassword: string, client: ClientInfo): Promise<void> {
      const passwordHash = await hashPassword(newPassword);
      const userId = await accounts.resetPassword(hashToken(token), passwordHash);
      if (!userId) throw invalidLink();
      await accounts.audit({ action: 'password.reset', actorId: userId, targetUserId: userId, ip: client.ip });
      const user = await accounts.findById(userId);
      if (!user) return;
      await accounts.clearAttempts(throttleKey('signInAnywhere', user.email));
      await sendMail('password_changed', messages.passwordChanged(user.email, user.name, origin));
    },

    /** Ends every session, then returns a fresh one for this device. */
    async changePassword(
      current: CurrentSession,
      passwords: { currentPassword: string; newPassword: string },
      client: ClientInfo,
    ): Promise<StartedSession> {
      const { user, remember, twoFactor } = current;
      await confirmPassword(user, passwords.currentPassword);
      const newHash = await hashPassword(passwords.newPassword);
      if (!(await accounts.changePassword(user.id, user.passwordHash, newHash))) {
        throw AppError.conflict('Your password was changed somewhere else. Please sign in again.');
      }
      await accounts.audit({ action: 'password.changed', actorId: user.id, targetUserId: user.id, ip: client.ip });
      await sendMail('password_changed', messages.passwordChanged(user.email, user.name, origin));
      return sessionService.start({ ...user, passwordHash: newHash }, { remember, twoFactor, client });
    },

    async updateProfile(current: CurrentSession, profile: UpdateProfileRequest): Promise<void> {
      await accounts.updateProfile(current.user.id, profile);
    },
  };
}
