import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import type { AuthUserRecord, UserRepository } from '../src/types/auth.ts';
import type { EmailChangeDelivery, ProfileRepository, UserProfile } from '../src/types/profile.ts';
import type { SessionRecord, SessionRepository } from '../src/types/session.ts';
import { ApiError } from '../src/utils/api-error.ts';

interface FullUser extends AuthUserRecord {
  university: string | null;
  degree: string | null;
  careerInterests: string | null;
  timeZone: string;
}

interface StoredEmailChangeToken {
  userId: string;
  newEmailNormalized: string;
  tokenDigestHex: string;
  expiresAt: Date;
  consumedAt: Date | null;
  invalidatedAt: Date | null;
}

function toProfile(user: FullUser): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.emailNormalized,
    university: user.university,
    degree: user.degree,
    careerInterests: user.careerInterests,
    timeZone: user.timeZone,
  };
}

function createInMemoryStores() {
  const usersByEmail = new Map<string, FullUser>();
  const usersById = new Map<string, FullUser>();
  const sessionsById = new Map<string, SessionRecord>();
  const sessionsByDigest = new Map<string, SessionRecord>();
  const emailTokens: StoredEmailChangeToken[] = [];

  const userRepository: UserRepository = {
    async createUser(emailNormalized, passwordHash) {
      if (usersByEmail.has(emailNormalized)) {
        throw new ApiError(409, 'CONFLICT', 'An account with this email already exists.');
      }
      const user: FullUser = {
        id: randomUUID(),
        emailNormalized,
        passwordHash,
        name: null,
        university: null,
        degree: null,
        careerInterests: null,
        timeZone: 'Asia/Colombo',
      };
      usersByEmail.set(emailNormalized, user);
      usersById.set(user.id, user);
      return { id: user.id, emailNormalized: user.emailNormalized };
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
      const record = sessionsByDigest.get(Buffer.from(tokenDigest).toString('hex')) ?? null;
      if (!record) return null;
      const user = usersById.get(record.userId);
      if (!user) return null;
      return {
        ...record,
        user: { id: user.id, name: user.name, email: user.emailNormalized },
      };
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

  const profileRepository: ProfileRepository = {
    async findProfileById(userId) {
      const user = usersById.get(userId);
      return user ? toProfile(user) : null;
    },
    async updateProfile(userId, patch) {
      const user = usersById.get(userId);
      if (!user) return null;
      const updated: FullUser = {
        ...user,
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.university !== undefined ? { university: patch.university } : {}),
        ...(patch.degree !== undefined ? { degree: patch.degree } : {}),
        ...(patch.careerInterests !== undefined ? { careerInterests: patch.careerInterests } : {}),
        ...(patch.timeZone !== undefined ? { timeZone: patch.timeZone } : {}),
      };
      usersById.set(userId, updated);
      usersByEmail.set(updated.emailNormalized, updated);
      return toProfile(updated);
    },
    async findPasswordHashById(userId) {
      return usersById.get(userId)?.passwordHash ?? null;
    },
    async replaceEmailChangeToken(input) {
      for (const token of emailTokens) {
        if (
          token.userId === input.userId &&
          token.consumedAt === null &&
          token.invalidatedAt === null
        ) {
          token.invalidatedAt = input.createdAt;
        }
      }
      emailTokens.push({
        userId: input.userId,
        newEmailNormalized: input.newEmailNormalized,
        tokenDigestHex: Buffer.from(input.tokenDigest).toString('hex'),
        expiresAt: input.expiresAt,
        consumedAt: null,
        invalidatedAt: null,
      });
    },
    async confirmEmailChange({ userId, tokenDigest, now }) {
      const hex = Buffer.from(tokenDigest).toString('hex');
      const token = emailTokens.find((item) => item.tokenDigestHex === hex);
      if (
        !token ||
        token.userId !== userId ||
        token.consumedAt !== null ||
        token.invalidatedAt !== null ||
        token.expiresAt.getTime() <= now.getTime()
      ) {
        return { status: 'invalid' };
      }

      const occupied = usersByEmail.get(token.newEmailNormalized);
      if (occupied && occupied.id !== userId) {
        return { status: 'conflict' };
      }

      const user = usersById.get(userId);
      if (!user) return { status: 'invalid' };

      token.consumedAt = now;
      usersByEmail.delete(user.emailNormalized);
      const updated: FullUser = { ...user, emailNormalized: token.newEmailNormalized };
      usersById.set(userId, updated);
      usersByEmail.set(updated.emailNormalized, updated);
      return { status: 'updated', profile: toProfile(updated) };
    },
    async deleteAccount(userId, deletedAt) {
      const user = usersById.get(userId);
      if (!user) return false;
      await sessionRepository.revokeAllUserSessions(userId, deletedAt);
      usersByEmail.delete(user.emailNormalized);
      usersById.delete(userId);
      return true;
    },
  };

  return { userRepository, sessionRepository, profileRepository };
}

function extractCookiePair(setCookieHeader: string[] | string | undefined): string {
  const first = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;
  return (first ?? '').split(';')[0] ?? '';
}

async function registerAndLogin(
  app: ReturnType<typeof createApp>,
  email: string,
  password: string,
) {
  await request(app).post('/api/v1/auth/register').send({ email, password });
  const login = await request(app).post('/api/v1/auth/login').send({ email, password });
  return {
    cookie: extractCookiePair(login.headers['set-cookie']),
    csrf: login.body.data.csrfToken as string,
  };
}

describe('profile management, verified email change, and account deletion (CF-017)', () => {
  it('reads and updates authenticated user profile fields and rejects invalid time zones or unknown fields', async () => {
    const stores = createInMemoryStores();
    const app = createApp(vi.fn(), stores);
    const session = await registerAndLogin(app, 'student@example.edu', 'ValidPassword12');

    const anon = await request(app).get('/api/v1/profile');
    expect(anon.status).toBe(401);

    const initial = await request(app).get('/api/v1/profile').set('Cookie', session.cookie);
    expect(initial.status).toBe(200);
    expect(initial.body.data).toMatchObject({
      email: 'student@example.edu',
      name: null,
      timeZone: 'Asia/Colombo',
    });

    const patch = await request(app)
      .patch('/api/v1/profile')
      .set('Cookie', session.cookie)
      .set('X-CSRF-Token', session.csrf)
      .send({
        name: 'Asha Perera',
        university: 'University of Moratuwa',
        degree: 'BSc Computer Science',
        careerInterests: 'Backend engineering and distributed systems',
        timeZone: 'UTC',
      });
    expect(patch.status).toBe(200);
    expect(patch.body.data).toMatchObject({
      name: 'Asha Perera',
      university: 'University of Moratuwa',
      degree: 'BSc Computer Science',
      careerInterests: 'Backend engineering and distributed systems',
      timeZone: 'UTC',
    });

    const badTz = await request(app)
      .patch('/api/v1/profile')
      .set('Cookie', session.cookie)
      .set('X-CSRF-Token', session.csrf)
      .send({ timeZone: 'Mars/Olympus' });
    expect(badTz.status).toBe(422);

    const unknownField = await request(app)
      .patch('/api/v1/profile')
      .set('Cookie', session.cookie)
      .set('X-CSRF-Token', session.csrf)
      .send({ email: 'bypass@example.edu' });
    expect(unknownField.status).toBe(422);
  });

  it('requires verification before changing email and enforces owner-bound tokens across accounts', async () => {
    const stores = createInMemoryStores();
    const deliveries: EmailChangeDelivery[] = [];
    const app = createApp(vi.fn(), {
      ...stores,
      emailChangeNotifier: (delivery) => {
        deliveries.push(delivery);
      },
    });

    const userA = await registerAndLogin(app, 'usera@example.edu', 'ValidPassword12');
    const userB = await registerAndLogin(app, 'userb@example.edu', 'ValidPassword12');

    const reqRes = await request(app)
      .post('/api/v1/profile/email-change/requests')
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({ newEmail: 'new-usera@example.edu' });
    expect(reqRes.status).toBe(202);
    expect(deliveries).toHaveLength(1);

    // Current email stays active until verified
    const beforeConfirm = await request(app).get('/api/v1/profile').set('Cookie', userA.cookie);
    expect(beforeConfirm.body.data.email).toBe('usera@example.edu');

    // User B cannot confirm User A's token
    const token = deliveries[0]?.token ?? '';
    const crossAccount = await request(app)
      .post('/api/v1/profile/email-change/confirm')
      .set('Cookie', userB.cookie)
      .set('X-CSRF-Token', userB.csrf)
      .send({ token });
    expect(crossAccount.status).toBe(422);

    // User A confirms and email updates
    const confirm = await request(app)
      .post('/api/v1/profile/email-change/confirm')
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({ token });
    expect(confirm.status).toBe(200);
    expect(confirm.body.data.email).toBe('new-usera@example.edu');

    // Token is single-use
    const reuse = await request(app)
      .post('/api/v1/profile/email-change/confirm')
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({ token });
    expect(reuse.status).toBe(422);
  });

  it('requires re-authentication and explicit confirmation for self-service account deletion', async () => {
    const stores = createInMemoryStores();
    const app = createApp(vi.fn(), stores);
    const session = await registerAndLogin(app, 'delete-me@example.edu', 'ValidPassword12');

    const unconfirmed = await request(app)
      .post('/api/v1/profile/deletion')
      .set('Cookie', session.cookie)
      .set('X-CSRF-Token', session.csrf)
      .send({ currentPassword: 'ValidPassword12', confirmDeletion: false });
    expect(unconfirmed.status).toBe(422);

    const wrongPass = await request(app)
      .post('/api/v1/profile/deletion')
      .set('Cookie', session.cookie)
      .set('X-CSRF-Token', session.csrf)
      .send({ currentPassword: 'WrongPassword12', confirmDeletion: true });
    expect(wrongPass.status).toBe(401);

    const deleted = await request(app)
      .post('/api/v1/profile/deletion')
      .set('Cookie', session.cookie)
      .set('X-CSRF-Token', session.csrf)
      .send({ currentPassword: 'ValidPassword12', confirmDeletion: true });
    expect(deleted.status).toBe(204);

    // Session is revoked and account is inaccessible
    const afterProfile = await request(app).get('/api/v1/profile').set('Cookie', session.cookie);
    expect(afterProfile.status).toBe(401);
  });
});
