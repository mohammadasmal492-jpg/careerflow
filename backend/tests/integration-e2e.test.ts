import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';

if (existsSync('.env') && !process.env.DATABASE_URL) {
  loadEnvFile('.env');
}

const hasDatabase = Boolean(process.env.DATABASE_URL);

function extractCookiePair(setCookieHeader: string[] | string | undefined): string {
  const first = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;
  return (first ?? '').split(';')[0] ?? '';
}

describe.runIf(hasDatabase)('full-stack PostgreSQL integration journey (CF-031)', () => {
  it('verifies registration, login, profile, applications, stats, interviews, skills, goals, CVs, reminders, cross-account isolation, and account deletion', async () => {
    const app = createApp(vi.fn());
    const suffix = randomUUID().slice(0, 8);
    const emailA = `e2e-a-${suffix}@example.edu`;
    const emailB = `e2e-b-${suffix}@example.edu`;
    const password = 'SyntheticPassword2026!';

    let cookieA = '';
    let csrfA = '';
    let cookieB = '';
    let csrfB = '';

    try {
      // 1. Register & sign in User A and User B
      expect(
        (await request(app).post('/api/v1/auth/register').send({ email: emailA, password })).status,
      ).toBe(201);
      expect(
        (await request(app).post('/api/v1/auth/register').send({ email: emailB, password })).status,
      ).toBe(201);

      const loginA = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: emailA, password });
      expect(loginA.status).toBe(200);
      cookieA = extractCookiePair(loginA.headers['set-cookie']);
      csrfA = loginA.body.data.csrfToken as string;

      const loginB = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: emailB, password });
      expect(loginB.status).toBe(200);
      cookieB = extractCookiePair(loginB.headers['set-cookie']);
      csrfB = loginB.body.data.csrfToken as string;

      // 2. Update User A profile
      const profileRes = await request(app)
        .patch('/api/v1/profile')
        .set('Cookie', cookieA)
        .set('X-CSRF-Token', csrfA)
        .send({ name: 'E2E Student', university: 'Demo University', timeZone: 'Asia/Colombo' });
      expect(profileRes.status).toBe(200);
      expect(profileRes.body.data.name).toBe('E2E Student');

      // 3. Create undated Saved application and transition to APPLIED with date
      const createdApp = await request(app)
        .post('/api/v1/applications')
        .set('Cookie', cookieA)
        .set('X-CSRF-Token', csrfA)
        .send({ company: 'Example Studio', role: 'Software Intern' });
      expect(createdApp.status).toBe(201);
      const appId = createdApp.body.data.id as string;

      const stageRes = await request(app)
        .patch(`/api/v1/applications/${appId}/stage`)
        .set('Cookie', cookieA)
        .set('X-CSRF-Token', csrfA)
        .send({ stage: 'APPLIED', appliedDate: '2026-12-30' });
      expect(stageRes.status).toBe(200);

      const historyRes = await request(app)
        .get(`/api/v1/applications/${appId}/history`)
        .set('Cookie', cookieA);
      expect(historyRes.status).toBe(200);
      expect(historyRes.body.data).toHaveLength(2);

      // 4. Verify statistics API matches
      const statsRes = await request(app)
        .get('/api/v1/statistics/applications')
        .set('Cookie', cookieA);
      expect(statsRes.status).toBe(200);
      expect(statsRes.body.data.total).toBe(1);
      expect(statsRes.body.data.byStage.APPLIED).toBe(1);

      // 5. Schedule an interview
      const interviewRes = await request(app)
        .post(`/api/v1/applications/${appId}/interviews`)
        .set('Cookie', cookieA)
        .set('X-CSRF-Token', csrfA)
        .send({ scheduledAt: '2027-01-15T09:30:00+05:30', notes: 'Technical interview' });
      expect(interviewRes.status).toBe(201);
      const interviewId = interviewRes.body.data.id as string;

      // 6. Add skill, goal, private PDF CV, and reminder
      expect(
        (
          await request(app)
            .post('/api/v1/skills')
            .set('Cookie', cookieA)
            .set('X-CSRF-Token', csrfA)
            .send({ name: 'PostgreSQL' })
        ).status,
      ).toBe(201);

      expect(
        (
          await request(app)
            .post('/api/v1/goals')
            .set('Cookie', cookieA)
            .set('X-CSRF-Token', csrfA)
            .send({
              title: 'Land summer internship',
              targetDate: '2027-03-01',
              status: 'IN_PROGRESS',
            })
        ).status,
      ).toBe(201);

      const pdfRes = await request(app)
        .post('/api/v1/documents')
        .set('Cookie', cookieA)
        .set('X-CSRF-Token', csrfA)
        .attach('file', Buffer.from('%PDF-1.4\n%%EOF\n'), 'e2e-resume.pdf');
      expect(pdfRes.status).toBe(201);
      const docId = pdfRes.body.data.id as string;

      const reminderRes = await request(app)
        .post(`/api/v1/applications/${appId}/notifications`)
        .set('Cookie', cookieA)
        .set('X-CSRF-Token', csrfA)
        .send({ message: 'Send thank-you note', dueDate: '2027-01-16' });
      expect(reminderRes.status).toBe(201);
      const reminderId = reminderRes.body.data.id as string;

      // 7. Cross-account isolation against live PostgreSQL: User B gets 404 on every resource
      expect(
        (await request(app).get(`/api/v1/applications/${appId}`).set('Cookie', cookieB)).status,
      ).toBe(404);
      expect(
        (await request(app).get(`/api/v1/interviews/${interviewId}`).set('Cookie', cookieB)).status,
      ).toBe(404);
      expect(
        (await request(app).get(`/api/v1/documents/${docId}/content`).set('Cookie', cookieB))
          .status,
      ).toBe(404);
      expect(
        (
          await request(app)
            .patch(`/api/v1/notifications/${reminderId}`)
            .set('Cookie', cookieB)
            .set('X-CSRF-Token', csrfB)
            .send({ completed: true })
        ).status,
      ).toBe(404);

      // Clean up uploaded PDF file before account deletion
      expect(
        (
          await request(app)
            .delete(`/api/v1/documents/${docId}`)
            .set('Cookie', cookieA)
            .set('X-CSRF-Token', csrfA)
        ).status,
      ).toBe(204);
    } finally {
      if (cookieA && csrfA) {
        const delA = await request(app)
          .post('/api/v1/profile/deletion')
          .set('Cookie', cookieA)
          .set('X-CSRF-Token', csrfA)
          .send({ currentPassword: password, confirmDeletion: true });
        expect(delA.status).toBe(204);
        const revoked = await request(app).get('/api/v1/auth/session').set('Cookie', cookieA);
        expect(revoked.status).toBe(401);
      }
      if (cookieB && csrfB) {
        await request(app)
          .post('/api/v1/profile/deletion')
          .set('Cookie', cookieB)
          .set('X-CSRF-Token', csrfB)
          .send({ currentPassword: password, confirmDeletion: true });
      }
    }
  }, 15_000);
});
