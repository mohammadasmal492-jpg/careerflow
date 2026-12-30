import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { readEnvironment } from '../src/config/environment.ts';

describe('health endpoint', () => {
  it('reports service health with security headers and a request ID', async () => {
    const res = await request(createApp(vi.fn())).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { application: 'CareerFlow', status: 'ok' } });
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-request-id']).toEqual(expect.any(String));
  });

  it('rejects unsupported query parameters without logging their values', async () => {
    const log = vi.fn();
    const res = await request(createApp(log))
      .get('/api/v1/health?token=synthetic-secret')
      .set('Authorization', 'Bearer synthetic-authorization');

    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({
      code: 'MALFORMED_REQUEST',
      requestId: res.headers['x-request-id'],
    });
    expect(log).toHaveBeenCalledWith(
      expect.objectContaining({ route: '/api/v1/health', status: 400 }),
    );
    expect(JSON.stringify(log.mock.calls)).not.toContain('synthetic-');
  });

  it('uses the standard JSON error envelope for an unknown route', async () => {
    const res = await request(createApp(vi.fn())).get('/api/v1/missing');

    expect(res.status).toBe(404);
    expect(res.body.error).toMatchObject({
      code: 'NOT_FOUND',
      requestId: res.headers['x-request-id'],
    });
  });
});

describe('environment configuration', () => {
  it('defaults to the local backend address and rejects invalid values', () => {
    expect(readEnvironment({})).toEqual({ host: '127.0.0.1', port: 5000 });
    expect(() => readEnvironment({ PORT: '5000.5' })).toThrow('PORT must be');
    expect(() => readEnvironment({ HOST: 'not-an-ip' })).toThrow('HOST must be');
  });
});
