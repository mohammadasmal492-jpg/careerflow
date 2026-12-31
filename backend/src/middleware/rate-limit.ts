import type { Request, RequestHandler } from 'express';
import { ApiError } from '../utils/api-error.ts';

export interface RateLimitOptions {
  readonly windowMs: number;
  readonly maxRequests: number;
  readonly keyPrefix: string;
  readonly now?: () => Date;
}

interface Bucket {
  count: number;
  resetAtMs: number;
}

function resolveClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

export function createRateLimiter(options: RateLimitOptions): RequestHandler {
  const buckets = new Map<string, Bucket>();
  const nowFn = options.now ?? (() => new Date());

  return (req, res, next) => {
    const nowMs = nowFn().getTime();

    // Opportunistic cleanup to keep memory bounded
    if (buckets.size > 1000) {
      for (const [key, entry] of buckets) {
        if (entry.resetAtMs <= nowMs) {
          buckets.delete(key);
        }
      }
    }

    const clientKey = `${options.keyPrefix}:${resolveClientIp(req)}`;
    const existing = buckets.get(clientKey);

    let bucket: Bucket;
    if (!existing || existing.resetAtMs <= nowMs) {
      bucket = { count: 1, resetAtMs: nowMs + options.windowMs };
      buckets.set(clientKey, bucket);
    } else {
      existing.count += 1;
      bucket = existing;
    }

    const remaining = Math.max(0, options.maxRequests - bucket.count);
    const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAtMs - nowMs) / 1000));

    res.setHeader('RateLimit-Limit', String(options.maxRequests));
    res.setHeader('RateLimit-Remaining', String(remaining));
    res.setHeader('RateLimit-Reset', String(retryAfterSeconds));

    if (bucket.count > options.maxRequests) {
      res.setHeader('Retry-After', String(retryAfterSeconds));
      next(
        new ApiError(
          429,
          'TOO_MANY_REQUESTS',
          'Too many requests. Please wait a few minutes and try again.',
        ),
      );
      return;
    }

    next();
  };
}
