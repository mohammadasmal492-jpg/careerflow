import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { buildEmptyStageCounts } from '../src/services/interview.ts';
import type { ApplicationRecord, ApplicationRepository } from '../src/types/application.ts';
import type { AuthUserRecord, UserRepository } from '../src/types/auth.ts';
import type {
  InterviewRecord,
  InterviewRepository,
  StatisticsRepository,
} from '../src/types/interview.ts';
import type { SessionRecord, SessionRepository } from '../src/types/session.ts';
import { ApiError } from '../src/utils/api-error.ts';

interface StoredApp extends ApplicationRecord {
  userId: string;
}

interface StoredInterview extends InterviewRecord {
  userId: string;
}

function createInMemoryStores() {
  const usersByEmail = new Map<string, AuthUserRecord>();
  const usersById = new Map<string, AuthUserRecord>();
  const sessionsById = new Map<string, SessionRecord>();
  const sessionsByDigest = new Map<string, SessionRecord>();
  const apps = new Map<string, StoredApp>();
  const interviews = new Map<string, StoredInterview>();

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

  const applicationRepository: ApplicationRepository = {
    async listApplications() {
      return [];
    },
    async findApplicationById(userId, applicationId) {
      const item = apps.get(applicationId);
      if (!item || item.userId !== userId) return null;
      const { userId: _u, ...rest } = item;
      void _u;
      return rest;
    },
    async createApplication(userId, input, now) {
      const id = randomUUID();
      const iso = now.toISOString();
      const stored: StoredApp = {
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
      apps.set(id, stored);
      const { userId: _u, ...rest } = stored;
      void _u;
      return rest;
    },
    async updateApplication() {
      return null;
    },
    async deleteApplication() {
      return false;
    },
    async updateApplicationStage() {
      return null;
    },
    async listStageHistory() {
      return [];
    },
  };

  const statisticsRepository: StatisticsRepository = {
    async getApplicationStatistics(userId, query) {
      const byStage = buildEmptyStageCounts();
      const hasDateBounds = Boolean(query.from || query.to);
      let total = 0;

      for (const app of apps.values()) {
        if (app.userId !== userId) continue;
        if (hasDateBounds) {
          if (!app.appliedDate) continue;
          if (query.from && app.appliedDate < query.from) continue;
          if (query.to && app.appliedDate > query.to) continue;
        }
        byStage[app.stage] += 1;
        total += 1;
      }

      return { total, byStage };
    },
  };

  function toPublicInterview(item: StoredInterview): InterviewRecord {
    const { userId: _u, ...rest } = item;
    void _u;
    return rest;
  }

  const interviewRepository: InterviewRepository = {
    async listInterviews(userId, query) {
      let items = Array.from(interviews.values()).filter(
        (item) => item.userId === userId && item.canceledAt === null,
      );
      if (query.applicationId) {
        items = items.filter((item) => item.applicationId === query.applicationId);
      }
      if (query.from && query.to) {
        const fromMs = Date.parse(query.from);
        const toMs = Date.parse(query.to);
        items = items.filter((item) => {
          const ts = Date.parse(item.scheduledAt);
          return ts >= fromMs && ts < toMs;
        });
      }
      items.sort(
        (a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt) || a.id.localeCompare(b.id),
      );
      return items.slice(0, query.limit).map(toPublicInterview);
    },
    async findInterviewById(userId, interviewId) {
      const item = interviews.get(interviewId);
      return item && item.userId === userId ? toPublicInterview(item) : null;
    },
    async createInterview(userId, applicationId, input) {
      const app = apps.get(applicationId);
      if (!app || app.userId !== userId) return null;
      const id = randomUUID();
      const stored: StoredInterview = {
        id,
        userId,
        applicationId,
        company: app.company,
        role: app.role,
        scheduledAt: input.scheduledAt,
        notes: input.notes,
        canceledAt: null,
      };
      interviews.set(id, stored);
      return toPublicInterview(stored);
    },
    async updateInterview(userId, interviewId, patch) {
      const existing = interviews.get(interviewId);
      if (!existing || existing.userId !== userId) return null;
      if (existing.canceledAt !== null) {
        throw new ApiError(409, 'CONFLICT', 'Canceled interviews cannot be edited.');
      }
      const updated: StoredInterview = {
        ...existing,
        ...(patch.scheduledAt !== undefined ? { scheduledAt: patch.scheduledAt } : {}),
        ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
      };
      interviews.set(interviewId, updated);
      return toPublicInterview(updated);
    },
    async cancelInterview(userId, interviewId, now) {
      const existing = interviews.get(interviewId);
      if (!existing || existing.userId !== userId) return false;
      if (existing.canceledAt === null) {
        interviews.set(interviewId, { ...existing, canceledAt: now.toISOString() });
      }
      return true;
    },
  };

  return {
    userRepository,
    sessionRepository,
    applicationRepository,
    statisticsRepository,
    interviewRepository,
  };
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

describe('application statistics API (CF-022)', () => {
  it('returns totals and all 7 stages, includes undated Saved when unfiltered, and excludes them when date-filtered', async () => {
    const stores = createInMemoryStores();
    const app = createApp(vi.fn(), stores);
    const user = await registerAndLogin(app, 'student@example.edu', 'ValidPassword12');

    await request(app)
      .post('/api/v1/applications')
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ company: 'Undated Co', role: 'Intern' });

    await request(app)
      .post('/api/v1/applications')
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({
        company: 'Applied Co',
        role: 'Backend Intern',
        stage: 'APPLIED',
        appliedDate: '2026-12-20',
      });

    await request(app)
      .post('/api/v1/applications')
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({
        company: 'Offer Co',
        role: 'Frontend Intern',
        stage: 'OFFER_RECEIVED',
        appliedDate: '2026-12-28',
      });

    const allStats = await request(app)
      .get('/api/v1/statistics/applications')
      .set('Cookie', user.cookie);
    expect(allStats.status).toBe(200);
    expect(allStats.body.data).toEqual({
      total: 3,
      byStage: {
        SAVED: 1,
        APPLIED: 1,
        SHORTLISTED: 0,
        INTERVIEW_SCHEDULED: 0,
        OFFER_RECEIVED: 1,
        REJECTED: 0,
        WITHDRAWN: 0,
      },
    });

    const datedStats = await request(app)
      .get('/api/v1/statistics/applications?from=2026-12-25&to=2026-12-31')
      .set('Cookie', user.cookie);
    expect(datedStats.status).toBe(200);
    expect(datedStats.body.data.total).toBe(1);
    expect(datedStats.body.data.byStage.OFFER_RECEIVED).toBe(1);
    expect(datedStats.body.data.byStage.SAVED).toBe(0);

    const reversed = await request(app)
      .get('/api/v1/statistics/applications?from=2026-12-31&to=2026-12-01')
      .set('Cookie', user.cookie);
    expect(reversed.status).toBe(400);
  });
});

describe('interview scheduling and calendar API (CF-024 & CF-025)', () => {
  it('schedules, lists in chronological order, edits, cancels, rejects edits to canceled items, and enforces ownership', async () => {
    const stores = createInMemoryStores();
    const app = createApp(vi.fn(), stores);
    const userA = await registerAndLogin(app, 'a@example.edu', 'ValidPassword12');
    const userB = await registerAndLogin(app, 'b@example.edu', 'ValidPassword12');

    const createdApp = await request(app)
      .post('/api/v1/applications')
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        company: 'Sample Labs',
        role: 'Software intern',
        stage: 'APPLIED',
        appliedDate: '2026-12-20',
      });
    const appId = createdApp.body.data.id as string;

    // Schedule two interviews (second earlier than first to verify ASC sorting)
    const i1 = await request(app)
      .post(`/api/v1/applications/${appId}/interviews`)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({ scheduledAt: '2027-01-10T10:00:00+05:30', notes: 'Technical round' });
    expect(i1.status).toBe(201);

    const i2 = await request(app)
      .post(`/api/v1/applications/${appId}/interviews`)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({ scheduledAt: '2027-01-05T09:00:00+05:30', notes: 'HR screening' });
    expect(i2.status).toBe(201);

    const calendar = await request(app)
      .get('/api/v1/interviews?from=2027-01-01T00:00:00Z&to=2027-02-01T00:00:00Z')
      .set('Cookie', userA.cookie);
    expect(calendar.status).toBe(200);
    expect(calendar.body.data).toHaveLength(2);
    expect(calendar.body.data[0].notes).toBe('HR screening');
    expect(calendar.body.data[1].notes).toBe('Technical round');

    // Range > 93 days is rejected
    const tooWide = await request(app)
      .get('/api/v1/interviews?from=2027-01-01T00:00:00Z&to=2027-06-01T00:00:00Z')
      .set('Cookie', userA.cookie);
    expect(tooWide.status).toBe(400);

    // User B cannot access User A's interview
    const interviewId = i1.body.data.id as string;
    const bGet = await request(app)
      .get(`/api/v1/interviews/${interviewId}`)
      .set('Cookie', userB.cookie);
    expect(bGet.status).toBe(404);

    // Owner can edit
    const edited = await request(app)
      .patch(`/api/v1/interviews/${interviewId}`)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({ notes: 'System design + coding round' });
    expect(edited.status).toBe(200);
    expect(edited.body.data.notes).toBe('System design + coding round');

    // Cancel omits from calendar and blocks further edits
    const canceled = await request(app)
      .delete(`/api/v1/interviews/${interviewId}`)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf);
    expect(canceled.status).toBe(204);

    const afterCancelCal = await request(app)
      .get('/api/v1/interviews?from=2027-01-01T00:00:00Z&to=2027-02-01T00:00:00Z')
      .set('Cookie', userA.cookie);
    expect(afterCancelCal.body.data).toHaveLength(1);

    const editCanceled = await request(app)
      .patch(`/api/v1/interviews/${interviewId}`)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({ notes: 'Should fail' });
    expect(editCanceled.status).toBe(409);
  });
});
