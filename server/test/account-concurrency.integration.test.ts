import { randomUUID } from 'node:crypto';
import path from 'node:path';
import type { SavedItemInput } from '@xilvoraink/contracts';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { issueToken } from '../src/auth/crypto';
import { runMigrations } from '../src/db/migrate';
import { createAccountRepository, type AccountRepository } from '../src/repositories/accountRepository';
import { createReaderRepository } from '../src/repositories/readerRepository';
import { startTestDatabase, type TestDatabase } from './support/testDatabase';

const ROUNDS = 25;

/** Two requests for the same person at the same moment must never block each other. */
describe('requests for one account at the same moment', () => {
  let database: TestDatabase;
  let accounts: AccountRepository;

  beforeAll(async () => {
    database = await startTestDatabase();
    await runMigrations(database.sql, { migrationsDir: path.resolve('migrations') });
    accounts = createAccountRepository(database.sql);
  }, 60_000);

  afterAll(async () => {
    await database.stop();
  });

  const newUser = async (): Promise<string> =>
    (await accounts.ensureUser(`${randomUUID()}@example.com`, 'Reader', 'hash')).id;

  it('confirms only one of two registrations', async () => {
    for (let round = 0; round < ROUNDS; round += 1) {
      const email = `${randomUUID()}@example.com`;
      const links = [issueToken(), issueToken()];
      for (const { hash } of links) {
        await database.sql`
          INSERT INTO pending_registrations (token_hash, email, name, password_hash, expires_at)
          VALUES (${hash}, ${email}, 'Reader', 'hash', now() + interval '1 hour')`;
      }
      const ids = await Promise.all(links.map(({ hash }) => accounts.activateRegistration(hash)));
      expect(ids.filter(Boolean)).toHaveLength(1);
      const [left] = await database.sql`
        SELECT count(*)::int AS n FROM pending_registrations WHERE email = ${email}`;
      expect(left?.n).toBe(0);
    }
  });

  it('accepts only one of two password reset links', async () => {
    for (let round = 0; round < ROUNDS; round += 1) {
      const userId = await newUser();
      const links = [issueToken(), issueToken()];
      for (const { hash } of links) await accounts.addPasswordReset(hash, userId, 3_600);
      const used = await Promise.all(
        links.map(({ hash }, index) => accounts.resetPassword(hash, `new hash ${String(index)}`)),
      );
      expect(used.filter(Boolean)).toEqual([userId]);
    }
  });

  it('adds the items of two browsers', async () => {
    const reader = createReaderRepository(database.sql);
    const items: SavedItemInput[] = Array.from({ length: 200 }, (_, index) => ({
      entityType: 'article',
      slug: `article-${String(index)}`,
      title: 'Title',
      url: '/articles/title',
      authorsLabel: '',
      year: 2026,
      sampleDoi: '',
    }));
    for (let round = 0; round < ROUNDS; round += 1) {
      const userId = await newUser();
      const outcomes = await Promise.all(
        [items, items.toReversed()].map((savedItems) =>
          reader.importGuest(userId, { guestId: randomUUID(), savedItems, history: [] }),
        ),
      );
      expect(outcomes).toEqual(['added', 'added']);
    }
  });
});
