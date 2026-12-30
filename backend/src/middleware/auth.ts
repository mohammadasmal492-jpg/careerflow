import type { RequestHandler } from 'express';
import type { SessionService } from '../services/session.ts';
import type { AuthenticatedContext } from '../types/session.ts';
import { ApiError } from '../utils/api-error.ts';
import { SESSION_COOKIE_NAME, parseCookieHeader, verifyCsrfToken } from '../utils/session-token.ts';

export function requireSession(sessionService: SessionService): RequestHandler {
  return async (req, res, next) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const cookies = parseCookieHeader(req.headers.cookie);
      const rawToken = cookies.get(SESSION_COOKIE_NAME);
      const auth = await sessionService.validateSession(rawToken);
      res.locals.auth = auth;
      next();
    } catch (error: unknown) {
      next(error);
    }
  };
}

export const requireCsrf: RequestHandler = (req, res, next) => {
  const auth = res.locals.auth as AuthenticatedContext | undefined;
  const headerValue = req.headers['x-csrf-token'];
  const provided = typeof headerValue === 'string' ? headerValue : '';

  if (!auth || !provided || !verifyCsrfToken(provided, auth.csrfToken)) {
    next(new ApiError(403, 'REQUEST_FORBIDDEN', 'Invalid or missing CSRF token.'));
    return;
  }

  next();
};
