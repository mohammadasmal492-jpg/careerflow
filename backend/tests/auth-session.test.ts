import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import type { AuthUserRecord, UserRepository } from '../src/types/auth.ts';
import type { SessionRecord, SessionRepository } from '../src/types/session.ts';
import { ApiError } from '../src/utils/api-error.ts';

function createInMemoryAuthStores() {
  const usersByEmail = new Map<string, AuthUserRecord>();
  const usersById = new Map<string, AuthUserRecord>();
  const sessionsById = new Map<string, SessionRecord>();
  const sessionsByDigest = new Map<string, SessionRecord>();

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
      if (!user) throw new Error('User not found in memory store');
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
        const updated: SessionRecord = { ...existing, lastSeenAt };
        sessionsById.set(sessionId, updated);
        sessionsByDigest.set(Buffer.from(updated.tokenDigest).toString('hex'), updated);
      }
    },
    async revokeSession(sessionId, revokedAt) {
      const existing = sessionsById.get(sessionId);
      if (existing) {
        const updated: SessionRecord = { ...existing, revokedAt };
        sessionsById.set(sessionId, updated);
        sessionsByDigest.set(Buffer.from(updated.tokenDigest).toString('hex'), updated);
      }
    },
    async revokeAllUserSessions(userId, revokedAt) {
      for (const [id, existing] of sessionsById.entries()) {
        if (existing.userId === userId && existing.revokedAt === null) {
          const updated: SessionRecord = { ...existing, revokedAt };
          sessionsById.set(id, updated);
          sessionsByDigest.set(Buffer.from(updated.tokenDigest).toString('hex'), updated);
        }
      }
    },
  };

  return { userRepository, sessionRepository };
}

function extractCookiePair(setCookieHeader: string[] | string | undefined): string {
  const first = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;
  return (first ?? '').split(';')[0] ?? '';
}

describe('secure sessions, login, and logout (CF-013 & CF-014)', () => {
  it('signs in with valid credentials, sets Secure/HttpOnly cookies in production, and validates session', async () => {
    const stores = createInMemoryAuthStores();
    const log = vi.fn();
    const current = new Date('2026-12-30T10:00:00.000Z');
    const app = createApp(log, {
      ...stores,
      now: () => current,
      secureCookies: true,
    });

    await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'student@example.edu', password: 'ValidPassword12' });

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'STUDENT@example.edu', password: 'ValidPassword12' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.headers['cache-control']).toBe('no-store');
    const rawSetCookie = loginRes.headers['set-cookie'];
    const cookieHeader = Array.isArray(rawSetCookie) ? rawSetCookie[0] : rawSetCookie;
    expect(cookieHeader).toContain('cf_session=');
    expect(cookieHeader).toContain('HttpOnly');
    expect(cookieHeader).toContain('SameSite=Lax');
    expect(cookieHeader).toContain('Secure');

    expect(loginRes.body).toEqual({
      data: {
        user: { id: expect.any(String), name: null, email: 'student@example.edu' },
        csrfToken: expect.any(String),
        absoluteExpiresAt: '2026-12-31T10:00:00.000Z',
      },
    });

    const cookiePair = extractCookiePair(rawSetCookie);
    expect(cookiePair).not.toContain(loginRes.body.data.csrfToken);

    const sessionRes = await request(app).get('/api/v1/auth/session').set('Cookie', cookiePair);
    expect(sessionRes.status).toBe(200);
    expect(sessionRes.body.data.user.email).toBe('student@example.edu');
    expect(sessionRes.body.data.csrfToken).toBe(loginRes.body.data.csrfToken);
    expect(JSON.stringify(log.mock.calls)).not.toContain('ValidPassword12');
    expect(JSON.stringify(log.mock.calls)).not.toContain(cookiePair);
  });

  it('returns identical generic errors for wrong password and unknown email', async () => {
    const stores = createInMemoryAuthStores();
    const app = createApp(vi.fn(), stores);

    await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'student@example.edu', password: 'ValidPassword12' });

    const wrongPass = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@example.edu', password: 'WrongPassword12' });
    const unknownUser = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@example.edu', password: 'WrongPassword12' });

    expect(wrongPass.status).toBe(401);
    expect(unknownUser.status).toBe(401);
    expect(wrongPass.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(unknownUser.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(wrongPass.body.error.message).toBe(unknownUser.body.error.message);
  });

  it('enforces 30-minute idle timeout and 24-hour absolute limit even with recent activity', async () => {
    const stores = createInMemoryAuthStores();
    let nowMs = Date.parse('2026-12-30T10:00:00.000Z');
    const app = createApp(vi.fn(), { ...stores, now: () => new Date(nowMs) });

    await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'student@example.edu', password: 'ValidPassword12' });

    // Session 1: verify idle timeout after 30 minutes of inactivity on a young session
    const login1 = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@example.edu', password: 'ValidPassword12' });
    const cookie1 = extractCookiePair(login1.headers['set-cookie']);

    nowMs += 29 * 60 * 1000;
    const activeBeforeIdle = await request(app).get('/api/v1/auth/session').set('Cookie', cookie1);
    expect(activeBeforeIdle.status).toBe(200);

    nowMs += 30 * 60 * 1000;
    const expiredByIdle = await request(app).get('/api/v1/auth/session').set('Cookie', cookie1);
    expect(expiredByIdle.status).toBe(401);
    expect(expiredByIdle.body.error.code).toBe('AUTH_REQUIRED');

    // Session 2: verify 24-hour absolute limit cannot be extended by recent activity
    const login2 = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@example.edu', password: 'ValidPassword12' });
    const cookie2 = extractCookiePair(login2.headers['set-cookie']);

    // Keep touching every 20 minutes up to 23h40m
    for (let step = 0; step < 71; step += 1) {
      nowMs += 20 * 60 * 1000;
      const touch = await request(app).get('/api/v1/auth/session').set('Cookie', cookie2);
      expect(touch.status).toBe(200);
    }

    // Advance 20 more minutes -> exactly 24h00m (despite activity 20m ago)
    nowMs += 20 * 60 * 1000;
    const expiredByAbsolute = await request(app).get('/api/v1/auth/session').set('Cookie', cookie2);
    expect(expiredByAbsolute.status).toBe(401);
    expect(expiredByAbsolute.body.error.code).toBe('AUTH_REQUIRED');
  });

  it('requires CSRF token on logout, revokes the session, and clears the cookie', async () => {
    const stores = createInMemoryAuthStores();
    const app = createApp(vi.fn(), stores);

    await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'student@example.edu', password: 'ValidPassword12' });

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@example.edu', password: 'ValidPassword12' });
    const cookie = extractCookiePair(loginRes.headers['set-cookie']);
    const csrfToken = loginRes.body.data.csrfToken as string;

    const missingCsrf = await request(app).post('/api/v1/auth/logout').set('Cookie', cookie);
    expect(missingCsrf.status).toBe(403);
    expect(missingCsrf.body.error.code).toBe('REQUEST_FORBIDDEN');

    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    expect(logoutRes.status).toBe(204);
    const clearCookie = Array.isArray(logoutRes.headers['set-cookie'])
      ? logoutRes.headers['set-cookie'][0]
      : logoutRes.headers['set-cookie'];
    expect(clearCookie).toContain('Max-Age=0');

    const afterLogout = await request(app).get('/api/v1/auth/session').set('Cookie', cookie);
    expect(afterLogout.status).toBe(401);
  });
});
