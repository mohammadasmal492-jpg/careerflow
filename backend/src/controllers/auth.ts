import type { RequestHandler } from 'express';
import { loginUser, registerUser } from '../services/auth.ts';
import type { SessionService } from '../services/session.ts';
import type { LoginInput, RegisterInput, UserRepository } from '../types/auth.ts';
import type { AuthenticatedContext } from '../types/session.ts';
import {
  ABSOLUTE_SESSION_MS,
  buildClearSessionCookie,
  buildSessionCookie,
} from '../utils/session-token.ts';

export function createRegisterController(repository: UserRepository): RequestHandler {
  return async (_req, res, next) => {
    try {
      const input = res.locals.registerInput as RegisterInput;
      const account = await registerUser(input, repository);
      res.setHeader('Cache-Control', 'no-store');
      res.status(201).json({ data: account });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createLoginController(
  userRepository: UserRepository,
  sessionService: SessionService,
  secureCookies: boolean,
): RequestHandler {
  return async (_req, res, next) => {
    try {
      const input = res.locals.loginInput as LoginInput;
      const { rawToken, sessionView } = await loginUser(input, userRepository, sessionService);
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader(
        'Set-Cookie',
        buildSessionCookie(rawToken, {
          secure: secureCookies,
          maxAgeSeconds: ABSOLUTE_SESSION_MS / 1000,
        }),
      );
      res.status(200).json({ data: sessionView });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export const sessionController: RequestHandler = (_req, res) => {
  const auth = res.locals.auth as AuthenticatedContext;
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    data: {
      user: auth.user,
      csrfToken: auth.csrfToken,
      absoluteExpiresAt: auth.absoluteExpiresAt,
    },
  });
};

export function createLogoutController(
  sessionService: SessionService,
  secureCookies: boolean,
): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      await sessionService.revokeSession(auth.sessionId);
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Set-Cookie', buildClearSessionCookie(secureCookies));
      res.status(204).end();
    } catch (error: unknown) {
      next(error);
    }
  };
}
