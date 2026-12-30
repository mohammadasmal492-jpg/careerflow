import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import type { AuthUserRecord, UserRepository } from '../src/types/auth.ts';
import type {
  PasswordResetDelivery,
  PasswordResetRepository,
} from '../src/types/password-reset.ts';
import type { SessionRecord, SessionRepository } from '../src/types/session.ts';
import { ApiError } from '../src/utils/api-error.ts';

interface StoredResetToken {
  id: string;
  userId: string;
  tokenDigestHex: string;
  expiresAt: Date;
  consumedAt: Date | null;
  invalidatedAt: Date | null;
}

function createInMemoryStores() {
  const usersByEmail = new Map<string, AuthUserRecord>();
  const usersById = new Map<string, AuthUserRecord>();
  const sessionsById = new Map<string, SessionRecord>();
  const sessionsByDigest = new Map<string, SessionRecord>();
  const resetTokens: StoredResetToken[] = [];

  const userRepository: UserRepository = {
    async createUser(emailNormalized, passwordHash) {
      if (usersByEmail.has(emailNormalized)) {
        throw new ApiError(409, 'CONFLICT', 'An account with this email already exists.');
      }
      const record: AuthUserRecord = {
        id: randomUUID(),
        emailNormalized,
        passwordHash,
        name: null,
      };
      usersByEmail.set(emailNormalized, record);
      usersById.set(record.id, record);
      return { id: record.id, emailNormalized: record.emailNormalized };
    },
    async findUserByEmail(emailNormalized) {
      return usersByEmail.get(emailNormalized) ?? null;
    },
  };

  const sessionRepository: SessionRepository = {
    async createSession(input) {
      const id = randomUUID();
      const user = usersById.get(input.userId);
      if (!user) throw new Error('Missing user');
      const record: SessionRecord = {
        id,
        userId: input.userId,
        tokenDigest: input.tokenDigest,
        createdAt: input.createdAt,
        lastSeenAt: input.lastSeenAt,
        expiresAt: input.expiresAt,
        revokedAt: null,
        user: { id: user.id, name: user.name, email: user.emailNormalized },
      };
      sessionsById.set(id, record);
      sessionsByDigest.set(Buffer.from(input.tokenDigest).toString('hex'), record);
      return { id };
    },
    async findSessionByTokenDigest(tokenDigest) {
      return sessionsByDigest.get(Buffer.from(tokenDigest).toString('hex')) ?? null;
    },
    async touchSession(sessionId, lastSeenAt) {
      const existing = sessionsById.get(sessionId);
      if (existing) {
        const updated = { ...existing, lastSeenAt };
        sessionsById.set(sessionId, updated);
        sessionsByDigest.set(Buffer.from(updated.tokenDigest).toString('hex'), updated);
      }
    },
    async revokeSession(sessionId, revokedAt) {
      const existing = sessionsById.get(sessionId);
      if (existing) {
        const updated = { ...existing, revokedAt };
        sessionsById.set(sessionId, updated);
        sessionsByDigest.set(Buffer.from(updated.tokenDigest).toString('hex'), updated);
      }
    },
    async revokeAllUserSessions(userId, revokedAt) {
      for (const [id, existing] of sessionsById.entries()) {
        if (existing.userId === userId && existing.revokedAt === null) {
          const updated = { ...existing, revokedAt };
          sessionsById.set(id, updated);
          sessionsByDigest.set(Buffer.from(updated.tokenDigest).toString('hex'), updated);
        }
      }
    },
  };

  const passwordResetRepository: PasswordResetRepository = {
    async replaceUserResetToken(input) {
      for (const token of resetTokens) {
        if (
          token.userId === input.userId &&
          token.consumedAt === null &&
          token.invalidatedAt === null
        ) {
          token.invalidatedAt = input.createdAt;
        }
      }
      resetTokens.push({
        id: randomUUID(),
        userId: input.userId,
        tokenDigestHex: Buffer.from(input.tokenDigest).toString('hex'),
        expiresAt: input.expiresAt,
        consumedAt: null,
        invalidatedAt: null,
      });
    },
    async consumeResetTokenAndUpdatePassword({ tokenDigest, newPasswordHash, now }) {
      const hex = Buffer.from(tokenDigest).toString('hex');
      const record = resetTokens.find((item) => item.tokenDigestHex === hex);
      if (
        !record ||
        record.consumedAt !== null ||
        record.invalidatedAt !== null ||
        record.expiresAt.getTime() <= now.getTime()
      ) {
        return false;
      }

      record.consumedAt = now;
      const user = usersById.get(record.userId);
      if (!user) return false;

      const updatedUser: AuthUserRecord = { ...user, passwordHash: newPasswordHash };
      usersById.set(updatedUser.id, updatedUser);
      usersByEmail.set(updatedUser.emailNormalized, updatedUser);

      await sessionRepository.revokeAllUserSessions(record.userId, now);
      return true;
    },
  };

  return { userRepository, sessionRepository, passwordResetRepository };
}

function extractCookiePair(setCookieHeader: string[] | string | undefined): string {
  const first = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;
  return (first ?? '').split(';')[0] ?? '';
}

describe('password reset flow (CF-016)', () => {
  it('returns the same generic 202 response for known and unknown emails without exposing tokens', async () => {
    const stores = createInMemoryStores();
    const deliveries: PasswordResetDelivery[] = [];
    const app = createApp(vi.fn(), {
      ...stores,
      passwordResetNotifier: (delivery) => {
        deliveries.push(delivery);
      },
    });

    await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'student@example.edu', password: 'InitialPassword12' });

    const known = await request(app)
      .post('/api/v1/auth/password-reset/requests')
      .send({ email: 'student@example.edu' });
    const unknown = await request(app)
      .post('/api/v1/auth/password-reset/requests')
      .send({ email: 'nobody@example.edu' });

    expect(known.status).toBe(202);
    expect(unknown.status).toBe(202);
    expect(known.body).toEqual(unknown.body);
    expect(deliveries).toHaveLength(1);
    expect(deliveries[0]?.email).toBe('student@example.edu');
    expect(JSON.stringify(known.body)).not.toContain(deliveries[0]?.token ?? '');
  });

  it('allows single-use password reset within 15 minutes, revokes active sessions, and activates the new password', async () => {
    const stores = createInMemoryStores();
    let nowMs = Date.parse('2026-12-30T10:00:00.000Z');
    const deliveries: PasswordResetDelivery[] = [];
    const app = createApp(vi.fn(), {
      ...stores,
      now: () => new Date(nowMs),
      passwordResetNotifier: (delivery) => {
        deliveries.push(delivery);
      },
    });

    await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'student@example.edu', password: 'OldPassword123!' });

    const loginBefore = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@example.edu', password: 'OldPassword123!' });
    const oldCookie = extractCookiePair(loginBefore.headers['set-cookie']);

    await request(app)
      .post('/api/v1/auth/password-reset/requests')
      .send({ email: 'student@example.edu' });
    const token = deliveries[0]?.token ?? '';

    nowMs += 10 * 60 * 1000;
    const confirm = await request(app)
      .post('/api/v1/auth/password-reset/confirm')
      .send({ token, newPassword: 'NewPassword456!' });
    expect(confirm.status).toBe(204);

    // Active session must be revoked
    const oldSession = await request(app).get('/api/v1/auth/session').set('Cookie', oldCookie);
    expect(oldSession.status).toBe(401);

    // Reusing the same token must fail with identical 422
    const reuse = await request(app)
      .post('/api/v1/auth/password-reset/confirm')
      .send({ token, newPassword: 'AnotherPassword789!' });
    expect(reuse.status).toBe(422);

    // Old password fails, new password works
    const oldLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@example.edu', password: 'OldPassword123!' });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@example.edu', password: 'NewPassword456!' });
    expect(newLogin.status).toBe(200);
  });

  it('rejects expired and unknown tokens with the exact same 422 error', async () => {
    const stores = createInMemoryStores();
    let nowMs = Date.parse('2026-12-30T10:00:00.000Z');
    const deliveries: PasswordResetDelivery[] = [];
    const app = createApp(vi.fn(), {
      ...stores,
      now: () => new Date(nowMs),
      passwordResetNotifier: (delivery) => {
        deliveries.push(delivery);
      },
    });

    await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'student@example.edu', password: 'OldPassword123!' });

    await request(app)
      .post('/api/v1/auth/password-reset/requests')
      .send({ email: 'student@example.edu' });
    const expiredToken = deliveries[0]?.token ?? '';

    nowMs += 15 * 60 * 1000;
    const expiredRes = await request(app)
      .post('/api/v1/auth/password-reset/confirm')
      .send({ token: expiredToken, newPassword: 'NewPassword456!' });
    const unknownRes = await request(app)
      .post('/api/v1/auth/password-reset/confirm')
      .send({ token: 'completely-unknown-token', newPassword: 'NewPassword456!' });

    expect(expiredRes.status).toBe(422);
    expect(unknownRes.status).toBe(422);
    expect(expiredRes.body.error.message).toBe(unknownRes.body.error.message);
  });
});
