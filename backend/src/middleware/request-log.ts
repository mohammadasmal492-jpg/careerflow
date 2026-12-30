import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import type { RequestHandler } from 'express';

interface RequestEvent {
  event: 'request.completed';
  requestId: string;
  method: string;
  route: string;
  status: number;
  durationMs: number;
}

export type RequestLogger = (event: RequestEvent) => void;

export const writeRequestLog: RequestLogger = (event) => {
  console.info(JSON.stringify(event));
};

export function requestLog(log: RequestLogger): RequestHandler {
  return (req, res, next) => {
    const requestId = randomUUID();
    const startedAt = performance.now();

    res.setHeader('X-Request-Id', requestId);
    res.once('finish', () => {
      const route: unknown = res.locals.routeTemplate;

      log({
        event: 'request.completed',
        requestId,
        method: req.method,
        route: typeof route === 'string' ? route : 'unmatched',
        status: res.statusCode,
        durationMs: Math.round(performance.now() - startedAt),
      });
    });

    next();
  };
}
