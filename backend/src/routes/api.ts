import { Router } from 'express';
import {
  createLoginController,
  createLogoutController,
  createRegisterController,
  sessionController,
} from '../controllers/auth.ts';
import { healthController } from '../controllers/health.ts';
import { requireCsrf, requireSession } from '../middleware/auth.ts';
import { createPrismaUserRepository } from '../services/auth.ts';
import { createPrismaSessionRepository, createSessionService } from '../services/session.ts';
import type { UserRepository } from '../types/auth.ts';
import type { SessionRepository } from '../types/session.ts';
import { validateLoginRequest, validateRegisterRequest } from '../validators/auth.ts';
import { validateHealthRequest } from '../validators/health.ts';

export interface ApiDependencies {
  readonly userRepository?: UserRepository;
  readonly sessionRepository?: SessionRepository;
  readonly now?: () => Date;
  readonly secureCookies?: boolean;
}

export function createApiRouter(deps: ApiDependencies = {}) {
  const router = Router();
  const userRepository = deps.userRepository ?? createPrismaUserRepository();
  const sessionRepository = deps.sessionRepository ?? createPrismaSessionRepository();
  const sessionService = createSessionService(sessionRepository, deps.now);
  const secureCookies = deps.secureCookies ?? process.env.NODE_ENV === 'production';

  router.get(
    '/health',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/health';
      next();
    },
    validateHealthRequest,
    healthController,
  );

  router.post(
    '/auth/register',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/auth/register';
      next();
    },
    validateRegisterRequest,
    createRegisterController(userRepository),
  );

  router.post(
    '/auth/login',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/auth/login';
      next();
    },
    validateLoginRequest,
    createLoginController(userRepository, sessionService, secureCookies),
  );

  router.get(
    '/auth/session',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/auth/session';
      next();
    },
    requireSession(sessionService),
    sessionController,
  );

  router.post(
    '/auth/logout',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/auth/logout';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    createLogoutController(sessionService, secureCookies),
  );

  return router;
}
