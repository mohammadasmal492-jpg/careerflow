import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';

describe('Auth brute-force rate limiting', () => {
  it('blocks excessive login attempts with 429 TOO_MANY_REQUESTS and resets after the window', async () => {
    let currentTime = new Date('2026-12-31T10:00:00.000Z');
    const app = createApp(vi.fn(), {
      now: () => currentTime,
      authRateLimitMax: 2,
      userRepository: {
        createUser: vi.fn(),
        findUserByEmail: vi.fn().mockResolvedValue(null),
      },
    });

    const first = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@example.test', password: 'WrongPassword123!' });
    expect(first.status).toBe(401);
    expect(first.headers['ratelimit-limit']).toBe('2');
    expect(first.headers['ratelimit-remaining']).toBe('1');

    const second = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@example.test', password: 'WrongPassword123!' });
    expect(second.status).toBe(401);
    expect(second.headers['ratelimit-remaining']).toBe('0');

    const blocked = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@example.test', password: 'WrongPassword123!' });
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('TOO_MANY_REQUESTS');
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);

    // Advance clock past 15-minute window
    currentTime = new Date('2026-12-31T10:16:00.000Z');

    const afterReset = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@example.test', password: 'WrongPassword123!' });
    expect(afterReset.status).toBe(401);
    expect(afterReset.headers['ratelimit-remaining']).toBe('1');
  });
});
