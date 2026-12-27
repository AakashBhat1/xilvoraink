import type { RecoveryCodes, TwoFactorSetup } from '@xilvoraink/contracts';
import { hashToken, type SecretBox } from '../auth/crypto';
import { matchTotpStep, newRecoveryCodes, newTotpSecret, totpUri } from '../auth/totp';
import { AppError, conflict, rateLimited, unauthorized } from '../http/errors';
import { messages } from '../mail/messages';
import type { AccountRepository, UserRecord } from '../repositories/accountRepository';
import type { SessionRepository } from '../repositories/sessionRepository';
import type { AccountService } from './accountService';
import type { ClientInfo, CurrentSession, SessionService, StartedSession } from './sessionService';

const CODE_ATTEMPTS = 5;
const CODE_WINDOW_SECONDS = 30 * 60;
const TOTP_CODE = /^\d{6}$/;

export interface TwoFactorServiceDeps {
  accounts: AccountRepository;
  sessions: SessionRepository;
  sessionService: SessionService;
  accountService: AccountService;
  box: SecretBox;
  origin: string;
  now?: () => number;
}

const wrongCode = (): AppError =>
  new AppError({
    status: 403,
    code: 'WRONG_CODE',
    message:
      'The code is not correct or was already used. Wait for the next one, and check that your phone sets its time automatically.',
    fields: { code: 'The code is not correct or was already used.' },
  });

export type TwoFactorService = ReturnType<typeof createTwoFactorService>;

export function createTwoFactorService(deps: TwoFactorServiceDeps) {
  const { accounts, sessions, sessionService, accountService, box, origin, now = Date.now } = deps;
  const record = (user: UserRecord, action: string, client: ClientInfo): Promise<void> =>
    accounts.audit({ action, actorId: user.id, targetUserId: user.id, ip: client.ip });

  const throttleKey = (userId: string): Buffer => hashToken(`two-factor:${userId}`);

  const takeAttempt = async (user: UserRecord, client: ClientInfo): Promise<void> => {
    const attempts = await accounts.takeAttempt(throttleKey(user.id), CODE_WINDOW_SECONDS);
    if (attempts <= CODE_ATTEMPTS) return;
    // Whoever gets here knows the password, so the owner should hear about it once.
    if (attempts === CODE_ATTEMPTS + 1 && user.twoFactorEnabled) {
      await record(user, 'two_factor.locked', client);
      await accountService.sendMail(
        'two_factor_locked',
        messages.twoFactorLocked(user.email, user.name, origin),
      );
    }
    throw rateLimited('Too many wrong codes. Please wait 30 minutes and try again.');
  };

  const acceptCode = async (user: UserRecord, code: string, client: ClientInfo): Promise<void> => {
    if (!user.twoFactorEnabled || !user.twoFactorSecret) {
      throw conflict('Two-factor sign-in is not turned on.', 'TWO_FACTOR_NOT_ENABLED');
    }
    await takeAttempt(user, client);
    let accepted: boolean;
    if (TOTP_CODE.test(code)) {
      const step = matchTotpStep(box.open(user.twoFactorSecret), code, now());
      accepted = step !== null && (await accounts.claimTwoFactorStep(user.id, step));
    } else {
      accepted = await accounts.useRecoveryCode(user.id, hashToken(code));
    }
    if (!accepted) {
      await record(user, 'two_factor.wrong_code', client);
      throw wrongCode();
    }
    await accounts.clearAttempts(throttleKey(user.id));
  };

  const recordChange = async (user: UserRecord, enabled: boolean, client: ClientInfo): Promise<void> => {
    await record(user, enabled ? 'two_factor.enabled' : 'two_factor.disabled', client);
    await accountService.sendMail(
      'two_factor_changed',
      messages.twoFactorChanged(user.email, user.name, enabled),
    );
  };

  return {
    /** Second step of signing in. The challenge survives a wrong code but works only once. */
    async completeSignIn(challengeToken: string, code: string, client: ClientInfo): Promise<StartedSession> {
      const hash = hashToken(challengeToken);
      const expired = (): AppError =>
        unauthorized('That took too long. Please enter your password again.', 'SIGN_IN_EXPIRED');
      const challenge = await sessions.findChallenge(hash);
      if (!challenge) throw expired();
      const user = await accounts.findById(challenge.userId);
      if (!user) throw expired();
      await acceptCode(user, code, client);
      if (!(await sessions.endChallenge(hash))) throw expired();
      return sessionService.start(user, { remember: challenge.remember, twoFactor: true, client });
    },

    async beginSetup({ user }: CurrentSession, password: string): Promise<TwoFactorSetup> {
      await accountService.confirmPassword(user, password);
      const secret = newTotpSecret();
      if (!(await accounts.startTwoFactorSetup(user.id, box.seal(secret)))) {
        throw conflict('Two-factor sign-in is already turned on.', 'TWO_FACTOR_ENABLED');
      }
      return { secret, otpauthUri: totpUri(secret, user.email) };
    },

    /** Turns two-factor on, signs other devices out and returns a fresh session for this one. */
    async confirmSetup(
      { user, remember }: CurrentSession,
      code: string,
      client: ClientInfo,
    ): Promise<RecoveryCodes & { session: StartedSession }> {
      if (user.twoFactorEnabled || !user.twoFactorSecret) {
        throw conflict('Start the two-factor setup first.', 'TWO_FACTOR_SETUP_MISSING');
      }
      await takeAttempt(user, client);
      const step = TOTP_CODE.test(code)
        ? matchTotpStep(box.open(user.twoFactorSecret), code, now())
        : null;
      if (step === null) throw wrongCode();
      const recoveryCodes = newRecoveryCodes();
      const enabled = await accounts.enableTwoFactor(
        user.id,
        user.twoFactorSecret,
        step,
        recoveryCodes.map(hashToken),
      );
      if (!enabled) throw conflict('The two-factor setup changed. Please start again.', 'TWO_FACTOR_SETUP_MISSING');
      await accounts.clearAttempts(throttleKey(user.id));
      await recordChange(user, true, client);
      const session = await sessionService.start(
        { ...user, twoFactorEnabled: true },
        { remember, twoFactor: true, client },
      );
      return { recoveryCodes, session };
    },

    async disable(
      { user, remember }: CurrentSession,
      confirmation: { password: string; code: string },
      client: ClientInfo,
    ): Promise<StartedSession> {
      await accountService.confirmPassword(user, confirmation.password);
      await acceptCode(user, confirmation.code, client);
      await accounts.disableTwoFactor(user.id);
      await recordChange(user, false, client);
      return sessionService.start(
        { ...user, twoFactorEnabled: false },
        { remember, twoFactor: false, client },
      );
    },
  };
}
