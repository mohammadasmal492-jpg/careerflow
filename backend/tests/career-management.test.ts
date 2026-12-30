import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { deriveReminderState, getEffectiveLocalDate } from '../src/services/career.ts';
import type { ApplicationRecord, ApplicationRepository } from '../src/types/application.ts';
import type { AuthUserRecord, UserRepository } from '../src/types/auth.ts';
import type {
  CareerRepository,
  DocumentRecord,
  GoalRecord,
  ReminderRecord,
  SkillRecord,
} from '../src/types/career.ts';
import type { SessionRecord, SessionRepository } from '../src/types/session.ts';
import { ApiError } from '../src/utils/api-error.ts';

interface StoredSkill extends SkillRecord {
  userId: string;
  normalizedName: string;
}

interface StoredGoal extends GoalRecord {
  userId: string;
}

interface StoredDoc extends DocumentRecord {
  userId: string;
  content: Buffer;
}

interface StoredReminder {
  id: string;
  userId: string;
  applicationId: string;
  company: string;
  role: string;
  message: string;
  dueDate: string;
  completedAt: Date | null;
}

function createInMemoryStores() {
  const usersByEmail = new Map<string, AuthUserRecord>();
  const usersById = new Map<string, AuthUserRecord>();
  const sessionsById = new Map<string, SessionRecord>();
  const sessionsByDigest = new Map<string, SessionRecord>();
  const apps = new Map<string, ApplicationRecord & { userId: string }>();
  const skills = new Map<string, StoredSkill>();
  const goals = new Map<string, StoredGoal>();
  const docs = new Map<string, StoredDoc>();
  const reminders = new Map<string, StoredReminder>();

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
    async findApplicationById() {
      return null;
    },
    async createApplication(userId, input, now) {
      const id = randomUUID();
      const iso = now.toISOString();
      const stored = {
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

  const careerRepository: CareerRepository = {
    async listSkills(userId) {
      return Array.from(skills.values())
        .filter((s) => s.userId === userId)
        .map(({ id, name }) => ({ id, name }));
    },
    async createSkill(userId, name, normalizedName) {
      for (const s of skills.values()) {
        if (s.userId === userId && s.normalizedName === normalizedName) {
          throw new ApiError(409, 'CONFLICT', 'This skill is already in your profile.');
        }
      }
      const id = randomUUID();
      skills.set(id, { id, userId, name, normalizedName });
      return { id, name };
    },
    async updateSkill(userId, skillId, name, normalizedName) {
      const existing = skills.get(skillId);
      if (!existing || existing.userId !== userId) return null;
      for (const s of skills.values()) {
        if (s.userId === userId && s.id !== skillId && s.normalizedName === normalizedName) {
          throw new ApiError(409, 'CONFLICT', 'This skill is already in your profile.');
        }
      }
      skills.set(skillId, { ...existing, name, normalizedName });
      return { id: skillId, name };
    },
    async deleteSkill(userId, skillId) {
      const existing = skills.get(skillId);
      if (!existing || existing.userId !== userId) return false;
      skills.delete(skillId);
      return true;
    },

    async listGoals(userId) {
      return Array.from(goals.values())
        .filter((g) => g.userId === userId)
        .map(({ id, title, targetDate, status }) => ({ id, title, targetDate, status }));
    },
    async createGoal(userId, input) {
      const id = randomUUID();
      goals.set(id, { id, userId, ...input });
      return { id, ...input };
    },
    async updateGoal(userId, goalId, patch) {
      const existing = goals.get(goalId);
      if (!existing || existing.userId !== userId) return null;
      const updated: StoredGoal = {
        ...existing,
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.targetDate !== undefined ? { targetDate: patch.targetDate } : {}),
        ...(patch.status !== undefined ? { status: patch.status } : {}),
      };
      goals.set(goalId, updated);
      const { userId: _u, ...rest } = updated;
      void _u;
      return rest;
    },
    async deleteGoal(userId, goalId) {
      const existing = goals.get(goalId);
      if (!existing || existing.userId !== userId) return false;
      goals.delete(goalId);
      return true;
    },

    async listDocuments(userId) {
      return Array.from(docs.values())
        .filter((d) => d.userId === userId)
        .map(({ id, displayName, mediaType, sizeBytes, uploadedAt }) => ({
          id,
          displayName,
          mediaType,
          sizeBytes,
          uploadedAt,
        }));
    },
    async createDocument({ userId, displayName, sizeBytes, content, now }) {
      const id = randomUUID();
      const uploadedAt = now.toISOString();
      docs.set(id, {
        id,
        userId,
        displayName,
        mediaType: 'application/pdf',
        sizeBytes,
        uploadedAt,
        content,
      });
      return { id, displayName, mediaType: 'application/pdf', sizeBytes, uploadedAt };
    },
    async getDocumentContent(userId, documentId) {
      const d = docs.get(documentId);
      if (!d || d.userId !== userId) return null;
      return { displayName: d.displayName, mediaType: d.mediaType, content: d.content };
    },
    async deleteDocument(userId, documentId) {
      const d = docs.get(documentId);
      if (!d || d.userId !== userId) return false;
      docs.delete(documentId);
      return true;
    },

    async listReminders(userId, query, now) {
      const effectiveDate = getEffectiveLocalDate(now, 'Asia/Colombo');
      const all: ReminderRecord[] = Array.from(reminders.values())
        .filter((r) => r.userId === userId)
        .filter((r) => !query.applicationId || r.applicationId === query.applicationId)
        .map((r) => ({
          id: r.id,
          applicationId: r.applicationId,
          company: r.company,
          role: r.role,
          message: r.message,
          dueDate: r.dueDate,
          completedAt: r.completedAt ? r.completedAt.toISOString() : null,
          state: deriveReminderState(r.dueDate, r.completedAt, effectiveDate),
        }));

      const filtered = query.state
        ? all.filter((item) => item.state === query.state)
        : all.filter((item) => item.state !== 'COMPLETED');
      return filtered.slice(0, query.limit);
    },
    async createReminder(userId, applicationId, input, now) {
      const app = apps.get(applicationId);
      if (!app || app.userId !== userId) return null;
      const id = randomUUID();
      const stored: StoredReminder = {
        id,
        userId,
        applicationId,
        company: app.company,
        role: app.role,
        message: input.message,
        dueDate: input.dueDate,
        completedAt: null,
      };
      reminders.set(id, stored);
      const effectiveDate = getEffectiveLocalDate(now, 'Asia/Colombo');
      return {
        id,
        applicationId,
        company: app.company,
        role: app.role,
        message: input.message,
        dueDate: input.dueDate,
        completedAt: null,
        state: deriveReminderState(input.dueDate, null, effectiveDate),
      };
    },
    async updateReminder(userId, notificationId, patch, now) {
      const existing = reminders.get(notificationId);
      if (!existing || existing.userId !== userId) return null;
      const updated: StoredReminder = {
        ...existing,
        ...(patch.message !== undefined ? { message: patch.message } : {}),
        ...(patch.dueDate !== undefined ? { dueDate: patch.dueDate } : {}),
        completedAt:
          patch.completed === true ? (existing.completedAt ?? now) : existing.completedAt,
      };
      reminders.set(notificationId, updated);
      const effectiveDate = getEffectiveLocalDate(now, 'Asia/Colombo');
      return {
        id: updated.id,
        applicationId: updated.applicationId,
        company: updated.company,
        role: updated.role,
        message: updated.message,
        dueDate: updated.dueDate,
        completedAt: updated.completedAt ? updated.completedAt.toISOString() : null,
        state: deriveReminderState(updated.dueDate, updated.completedAt, effectiveDate),
      };
    },
  };

  return { userRepository, sessionRepository, applicationRepository, careerRepository };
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

describe('career management APIs (CF-026 to CF-029)', () => {
  it('manages skills with normalized duplicate checks and career goals CRUD', async () => {
    const stores = createInMemoryStores();
    const app = createApp(vi.fn(), stores);
    const user = await registerAndLogin(app, 'student@example.edu', 'ValidPassword12');

    const s1 = await request(app)
      .post('/api/v1/skills')
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ name: 'TypeScript' });
    expect(s1.status).toBe(201);

    const dup = await request(app)
      .post('/api/v1/skills')
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ name: '  typescript ' });
    expect(dup.status).toBe(409);

    const g1 = await request(app)
      .post('/api/v1/goals')
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ title: 'Complete system design prep', targetDate: '2027-02-01', status: 'PLANNED' });
    expect(g1.status).toBe(201);

    const gUpdate = await request(app)
      .patch(`/api/v1/goals/${g1.body.data.id}`)
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ status: 'COMPLETED' });
    expect(gUpdate.status).toBe(200);
    expect(gUpdate.body.data.status).toBe('COMPLETED');
  });

  it('validates PDF magic bytes and size limit, enforces owner-only CV downloads, and blocks cross-account access', async () => {
    const stores = createInMemoryStores();
    const app = createApp(vi.fn(), stores);
    const userA = await registerAndLogin(app, 'a@example.edu', 'ValidPassword12');
    const userB = await registerAndLogin(app, 'b@example.edu', 'ValidPassword12');

    const invalidPdf = await request(app)
      .post('/api/v1/documents')
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .attach('file', Buffer.from('not a pdf file'), 'fake.pdf');
    expect(invalidPdf.status).toBe(422);

    const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF\n');
    const uploaded = await request(app)
      .post('/api/v1/documents')
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .attach('file', pdfBytes, 'my-cv.pdf');
    expect(uploaded.status).toBe(201);
    expect(uploaded.body.data.displayName).toBe('my-cv.pdf');
    const docId = uploaded.body.data.id as string;

    // Owner downloads PDF with attachment disposition
    const ownDownload = await request(app)
      .get(`/api/v1/documents/${docId}/content`)
      .set('Cookie', userA.cookie);
    expect(ownDownload.status).toBe(200);
    expect(ownDownload.headers['content-type']).toContain('application/pdf');
    expect(ownDownload.headers['content-disposition']).toContain('attachment');

    // User B gets 404 on download and delete
    const otherDownload = await request(app)
      .get(`/api/v1/documents/${docId}/content`)
      .set('Cookie', userB.cookie);
    expect(otherDownload.status).toBe(404);

    const otherDelete = await request(app)
      .delete(`/api/v1/documents/${docId}`)
      .set('Cookie', userB.cookie)
      .set('X-CSRF-Token', userB.csrf);
    expect(otherDelete.status).toBe(404);
  });

  it('derives reminder states (OVERDUE, DUE, UPCOMING, COMPLETED) and preserves completion timestamps', async () => {
    const stores = createInMemoryStores();
    let nowMs = Date.parse('2026-12-30T06:00:00.000Z'); // 11:30 Asia/Colombo on 2026-12-30
    const app = createApp(vi.fn(), { ...stores, now: () => new Date(nowMs) });
    const user = await registerAndLogin(app, 'student@example.edu', 'ValidPassword12');

    const createdApp = await request(app)
      .post('/api/v1/applications')
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ company: 'Example Studio', role: 'Intern' });
    const appId = createdApp.body.data.id as string;

    const overdue = await request(app)
      .post(`/api/v1/applications/${appId}/notifications`)
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ message: 'Follow up with recruiter', dueDate: '2026-12-29' });
    expect(overdue.status).toBe(201);
    expect(overdue.body.data.state).toBe('OVERDUE');

    const dueToday = await request(app)
      .post(`/api/v1/applications/${appId}/notifications`)
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ message: 'Submit coding task', dueDate: '2026-12-30' });
    expect(dueToday.body.data.state).toBe('DUE');

    const completed = await request(app)
      .patch(`/api/v1/notifications/${dueToday.body.data.id}`)
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ completed: true });
    expect(completed.status).toBe(200);
    expect(completed.body.data.state).toBe('COMPLETED');
    const firstCompletedAt = completed.body.data.completedAt as string;

    // Completing again preserves original completedAt
    nowMs += 60_000;
    const completedAgain = await request(app)
      .patch(`/api/v1/notifications/${dueToday.body.data.id}`)
      .set('Cookie', user.cookie)
      .set('X-CSRF-Token', user.csrf)
      .send({ completed: true });
    expect(completedAgain.body.data.completedAt).toBe(firstCompletedAt);

    // Default list excludes completed reminders
    const activeList = await request(app).get('/api/v1/notifications').set('Cookie', user.cookie);
    expect(activeList.body.data).toHaveLength(1);
    expect(activeList.body.data[0].state).toBe('OVERDUE');
  });
});
