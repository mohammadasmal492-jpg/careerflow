import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import type {
  ApplicationRecord,
  ApplicationRepository,
  StageEventRecord,
} from '../src/types/application.ts';
import type { AuthUserRecord, UserRepository } from '../src/types/auth.ts';
import type { SessionRecord, SessionRepository } from '../src/types/session.ts';
import { ApiError } from '../src/utils/api-error.ts';

interface StoredApplication extends ApplicationRecord {
  userId: string;
}

function createInMemoryStores() {
  const usersByEmail = new Map<string, AuthUserRecord>();
  const usersById = new Map<string, AuthUserRecord>();
  const sessionsById = new Map<string, SessionRecord>();
  const sessionsByDigest = new Map<string, SessionRecord>();
  const applications = new Map<string, StoredApplication>();
  const historyByApp = new Map<string, StageEventRecord[]>();

  const userRepository: UserRepository = {
    async createUser(emailNormalized, passwordHash) {
      if (usersByEmail.has(emailNormalized)) {
        throw new ApiError(409, 'CONFLICT', 'An account with this email already exists.');
      }
      const user: AuthUserRecord = { id: randomUUID(), emailNormalized, passwordHash, name: null };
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

  function toPublic(app: StoredApplication): ApplicationRecord {
    const { userId: _userId, ...rest } = app;
    void _userId;
    return rest;
  }

  const applicationRepository: ApplicationRepository = {
    async listApplications(userId, query) {
      let items = Array.from(applications.values()).filter((item) => item.userId === userId);
      if (query.stage) {
        items = items.filter((item) => item.stage === query.stage);
      }
      if (query.q) {
        const needle = query.q.toLowerCase();
        items = items.filter(
          (item) =>
            item.company.toLowerCase().includes(needle) || item.role.toLowerCase().includes(needle),
        );
      }
      items.sort((a, b) => {
        if (a.appliedDate && b.appliedDate && a.appliedDate !== b.appliedDate) {
          return b.appliedDate.localeCompare(a.appliedDate);
        }
        if (a.appliedDate && !b.appliedDate) return -1;
        if (!a.appliedDate && b.appliedDate) return 1;
        return b.id.localeCompare(a.id);
      });
      return items.slice(0, query.limit).map(toPublic);
    },
    async findApplicationById(userId, applicationId) {
      const app = applications.get(applicationId);
      return app && app.userId === userId ? toPublic(app) : null;
    },
    async createApplication(userId, input, now) {
      const id = randomUUID();
      const iso = now.toISOString();
      const stored: StoredApplication = {
        id,
        userId,
        company: input.company,
        role: input.role,
        appliedDate: input.appliedDate,
        opportunityUrl: input.opportunityUrl,
        notes: input.notes,
        stage: input.stage,
        createdAt: iso,
        updatedAt: iso,
      };
      applications.set(id, stored);
      historyByApp.set(id, [
        { id: randomUUID(), fromStage: null, toStage: input.stage, changedAt: iso },
      ]);
      return toPublic(stored);
    },
    async updateApplication(userId, applicationId, patch) {
      const existing = applications.get(applicationId);
      if (!existing || existing.userId !== userId) return null;
      if (existing.stage !== 'SAVED' && patch.appliedDate === null) {
        throw new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', [
          {
            path: 'appliedDate',
            message: 'Applied date cannot be cleared for stages other than Saved.',
          },
        ]);
      }
      const updated: StoredApplication = {
        ...existing,
        ...(patch.company !== undefined ? { company: patch.company } : {}),
        ...(patch.role !== undefined ? { role: patch.role } : {}),
        ...(patch.appliedDate !== undefined ? { appliedDate: patch.appliedDate } : {}),
        ...(patch.opportunityUrl !== undefined ? { opportunityUrl: patch.opportunityUrl } : {}),
        ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
        updatedAt: new Date().toISOString(),
      };
      applications.set(applicationId, updated);
      return toPublic(updated);
    },
    async deleteApplication(userId, applicationId) {
      const existing = applications.get(applicationId);
      if (!existing || existing.userId !== userId) return false;
      applications.delete(applicationId);
      historyByApp.delete(applicationId);
      return true;
    },
    async updateApplicationStage(userId, applicationId, input, now) {
      const existing = applications.get(applicationId);
      if (!existing || existing.userId !== userId) return null;
      if (existing.stage === input.stage) {
        throw new ApiError(409, 'CONFLICT', 'Application is already in this stage.');
      }
      const effectiveDate = input.appliedDate ?? existing.appliedDate;
      if (input.stage !== 'SAVED' && !effectiveDate) {
        throw new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', [
          { path: 'appliedDate', message: 'Enter an applied date when moving out of Saved.' },
        ]);
      }
      const iso = now.toISOString();
      const updated: StoredApplication = {
        ...existing,
        stage: input.stage,
        appliedDate: effectiveDate,
        updatedAt: iso,
      };
      applications.set(applicationId, updated);
      const events = historyByApp.get(applicationId) ?? [];
      events.unshift({
        id: randomUUID(),
        fromStage: existing.stage,
        toStage: input.stage,
        changedAt: iso,
      });
      historyByApp.set(applicationId, events);
      return toPublic(updated);
    },
    async listStageHistory(userId, applicationId, limit) {
      const existing = applications.get(applicationId);
      if (!existing || existing.userId !== userId) return null;
      return (historyByApp.get(applicationId) ?? []).slice(0, limit);
    },
  };

  return { userRepository, sessionRepository, applicationRepository };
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

describe('internship applications CRUD, stage history, search, and isolation (CF-018 to CF-021)', () => {
  it('creates an undated Saved application, enforces appliedDate outside Saved, and records stage history', async () => {
    const stores = createInMemoryStores();
    let nowMs = Date.parse('2026-12-30T10:00:00.000Z');
    const app = createApp(vi.fn(), { ...stores, now: () => new Date(nowMs) });
    const user = await registerAndLogin(app, 'student@example.edu', 'ValidPassword12');

    const created = await request(app)
      .post('/api/v1/applications')
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ company: 'Example Studio', role: 'Frontend intern' });

    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({
      company: 'Example Studio',
      role: 'Frontend intern',
      appliedDate: null,
      stage: 'SAVED',
    });

    const appId = created.body.data.id as string;

    // Moving out of Saved without appliedDate fails with 422
    const missingDate = await request(app)
      .patch(`/api/v1/applications/${appId}/stage`)
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ stage: 'APPLIED' });
    expect(missingDate.status).toBe(422);

    // Providing appliedDate atomically succeeds and writes history
    nowMs += 60_000;
    const applied = await request(app)
      .patch(`/api/v1/applications/${appId}/stage`)
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ stage: 'APPLIED', appliedDate: '2026-12-30' });
    expect(applied.status).toBe(200);
    expect(applied.body.data).toMatchObject({ stage: 'APPLIED', appliedDate: '2026-12-30' });

    // Clearing appliedDate outside Saved fails with 422
    const clearDate = await request(app)
      .patch(`/api/v1/applications/${appId}`)
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ appliedDate: null });
    expect(clearDate.status).toBe(422);

    // History returns newest event first
    const history = await request(app)
      .get(`/api/v1/applications/${appId}/history`)
      .set('Cookie', user.cookie);
    expect(history.status).toBe(200);
    expect(history.body.data).toHaveLength(2);
    expect(history.body.data[0]).toMatchObject({ fromStage: 'SAVED', toStage: 'APPLIED' });
    expect(history.body.data[1]).toMatchObject({ fromStage: null, toStage: 'SAVED' });
  });

  it('supports combined search and stage filtering and validates URLs', async () => {
    const stores = createInMemoryStores();
    const app = createApp(vi.fn(), stores);
    const user = await registerAndLogin(app, 'student@example.edu', 'ValidPassword12');

    const badUrl = await request(app)
      .post('/api/v1/applications')
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({
        company: 'Sample Labs',
        role: 'Software intern',
        opportunityUrl: 'javascript:alert(1)',
      });
    expect(badUrl.status).toBe(422);

    await request(app)
      .post('/api/v1/applications')
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({
        company: 'Sample Labs',
        role: 'Backend intern',
        stage: 'APPLIED',
        appliedDate: '2026-12-28',
        opportunityUrl: 'https://sample.example/jobs/1',
      });

    await request(app)
      .post('/api/v1/applications')
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({
        company: 'Demo Analytics',
        role: 'Data intern',
        stage: 'SHORTLISTED',
        appliedDate: '2026-12-29',
      });

    const filtered = await request(app)
      .get('/api/v1/applications?q=backend&stage=APPLIED')
      .set('Cookie', user.cookie);
    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].company).toBe('Sample Labs');
  });

  it('denies cross-account access with 404 and supports owner deletion', async () => {
    const stores = createInMemoryStores();
    const app = createApp(vi.fn(), stores);
    const userA = await registerAndLogin(app, 'a@example.edu', 'ValidPassword12');
    const userB = await registerAndLogin(app, 'b@example.edu', 'ValidPassword12');

    const created = await request(app)
      .post('/api/v1/applications')
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({ company: 'Private Corp', role: 'Intern' });
    const appId = created.body.data.id as string;

    const bGet = await request(app)
      .get(`/api/v1/applications/${appId}`)
      .set('Cookie', userB.cookie);
    expect(bGet.status).toBe(404);

    const bDelete = await request(app)
      .delete(`/api/v1/applications/${appId}`)
      .set('Cookie', userB.cookie)
      .set('X-CSRF-Token', userB.csrf);
    expect(bDelete.status).toBe(404);

    const aDelete = await request(app)
      .delete(`/api/v1/applications/${appId}`)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf);
    expect(aDelete.status).toBe(204);

    const afterDelete = await request(app)
      .get(`/api/v1/applications/${appId}`)
      .set('Cookie', userA.cookie);
    expect(afterDelete.status).toBe(404);
  });
});
