import { Router } from 'express';
import {
  createLoginController,
  createLogoutController,
  createRegisterController,
  sessionController,
} from '../controllers/auth.ts';
import { healthController } from '../controllers/health.ts';
import {
  createPasswordResetConfirmController,
  createPasswordResetRequestController,
} from '../controllers/password-reset.ts';
import { requireCsrf, requireSession } from '../middleware/auth.ts';
import { createPrismaUserRepository } from '../services/auth.ts';
import {
  createPasswordResetService,
  createPrismaPasswordResetRepository,
  noopResetNotifier,
} from '../services/password-reset.ts';
import { createPrismaSessionRepository, createSessionService } from '../services/session.ts';
import type { UserRepository } from '../types/auth.ts';
import type { PasswordResetNotifier, PasswordResetRepository } from '../types/password-reset.ts';
import type { SessionRepository } from '../types/session.ts';
import { validateLoginRequest, validateRegisterRequest } from '../validators/auth.ts';
import { validateHealthRequest } from '../validators/health.ts';
import {
  validatePasswordResetConfirm,
  validatePasswordResetRequest,
} from '../validators/password-reset.ts';

export interface ApiDependencies {
  readonly userRepository?: UserRepository;
  readonly sessionRepository?: SessionRepository;
  readonly passwordResetRepository?: PasswordResetRepository;
  readonly passwordResetNotifier?: PasswordResetNotifier;
  readonly now?: () => Date;
  readonly secureCookies?: boolean;
}

export function createApiRouter(deps: ApiDependencies = {}) {
  const router = Router();
  const userRepository = deps.userRepository ?? createPrismaUserRepository();
  const sessionRepository = deps.sessionRepository ?? createPrismaSessionRepository();
  const passwordResetRepository =
    deps.passwordResetRepository ?? createPrismaPasswordResetRepository();
  const sessionService = createSessionService(sessionRepository, deps.now);
  const passwordResetService = createPasswordResetService(
    userRepository,
    passwordResetRepository,
    deps.passwordResetNotifier ?? noopResetNotifier,
    deps.now,
  );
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

  router.post(
    '/auth/password-reset/requests',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/auth/password-reset/requests';
      next();
    },
    validatePasswordResetRequest,
    createPasswordResetRequestController(passwordResetService),
  );

  router.post(
    '/auth/password-reset/confirm',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/auth/password-reset/confirm';
      next();
    },
    validatePasswordResetConfirm,
    createPasswordResetConfirmController(passwordResetService),
  );

  return router;
}
