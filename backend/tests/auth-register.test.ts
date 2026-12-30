import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import type { UserRepository } from '../src/types/auth.ts';
import { ApiError } from '../src/utils/api-error.ts';
import { hashPassword, verifyPassword } from '../src/utils/password.ts';

interface StoredUser {
  id: string;
  emailNormalized: string;
  passwordHash: string;
}

function createInMemoryUserRepository() {
  const users = new Map<string, StoredUser>();

  const repository: UserRepository = {
    async createUser(emailNormalized, passwordHash) {
      if (users.has(emailNormalized)) {
        throw new ApiError(409, 'CONFLICT', 'An account with this email already exists.');
      }
      const record: StoredUser = { id: randomUUID(), emailNormalized, passwordHash };
      users.set(emailNormalized, record);
      return { id: record.id, emailNormalized: record.emailNormalized };
    },
    async findUserByEmail(emailNormalized) {
      const record = users.get(emailNormalized);
      return record ? { ...record, name: null } : null;
    },
  };

  return { repository, users };
}

describe('password hashing', () => {
  it('hashes with a random salt and verifies matching passwords', async () => {
    const first = await hashPassword('CareerFlow2026!');
    const second = await hashPassword('CareerFlow2026!');

    expect(first).not.toBe(second);
    expect(first).toMatch(/^scrypt\$/);
    expect(await verifyPassword('CareerFlow2026!', first)).toBe(true);
    expect(await verifyPassword('WrongPassword123', first)).toBe(false);
  });
});

describe('POST /api/v1/auth/register', () => {
  it('registers a new account with a 12-character password and hides the hash', async () => {
    const { repository, users } = createInMemoryUserRepository();
    const log = vi.fn();
    const app = createApp(log, { userRepository: repository });

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: '  Student@Example.EDU ', password: 'TwelveChars!' });

    expect(res.status).toBe(201);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body).toEqual({
      data: {
        id: expect.any(String),
        email: 'student@example.edu',
        message: 'Account created. You can now sign in.',
      },
    });
    expect(JSON.stringify(res.body)).not.toContain('TwelveChars!');
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    expect(JSON.stringify(log.mock.calls)).not.toContain('TwelveChars!');

    const saved = users.get('student@example.edu');
    expect(saved).toBeDefined();
    expect(saved?.passwordHash).toMatch(/^scrypt\$/);
    expect(await verifyPassword('TwelveChars!', saved?.passwordHash ?? '')).toBe(true);
  });

  it('rejects duplicate registrations for the same normalized email', async () => {
    const { repository, users } = createInMemoryUserRepository();
    const app = createApp(vi.fn(), { userRepository: repository });

    const first = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'student@example.edu', password: 'ValidPassword12' });
    expect(first.status).toBe(201);

    const duplicate = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'STUDENT@EXAMPLE.EDU', password: 'AnotherPassword12' });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error).toMatchObject({
      code: 'CONFLICT',
      requestId: duplicate.headers['x-request-id'],
    });
    expect(users.size).toBe(1);
  });

  it('rejects an 11-character password and an invalid email with 422 field errors', async () => {
    const { repository, users } = createInMemoryUserRepository();
    const app = createApp(vi.fn(), { userRepository: repository });

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'not-an-email', password: 'ElevenChars' });

    expect(res.status).toBe(422);
    expect(res.body.error).toMatchObject({
      code: 'VALIDATION_FAILED',
      fields: [
        { path: 'email', message: 'Enter a valid email address.' },
        { path: 'password', message: 'Use at least 12 characters.' },
      ],
    });
    expect(users.size).toBe(0);
  });

  it('rejects unknown fields, malformed JSON, and non-JSON media types', async () => {
    const { repository } = createInMemoryUserRepository();
    const app = createApp(vi.fn(), { userRepository: repository });

    const unknownField = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'student@example.edu', password: 'ValidPassword12', role: 'admin' });
    expect(unknownField.status).toBe(422);
    expect(unknownField.body.error.fields).toEqual([
      { path: 'role', message: 'This field is not allowed.' },
    ]);

    const badJson = await request(app)
      .post('/api/v1/auth/register')
      .set('Content-Type', 'application/json')
      .send('{invalid');
    expect(badJson.status).toBe(400);
    expect(badJson.body.error.code).toBe('MALFORMED_REQUEST');

    const badMedia = await request(app)
      .post('/api/v1/auth/register')
      .set('Content-Type', 'text/plain')
      .send('email=a@b.com');
    expect(badMedia.status).toBe(415);
    expect(badMedia.body.error.code).toBe('UNSUPPORTED_MEDIA_TYPE');
  });
});
