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
import {
  createAccountDeletionController,
  createEmailChangeConfirmController,
  createEmailChangeRequestController,
  createGetProfileController,
  createUpdateProfileController,
} from '../controllers/profile.ts';
import { requireCsrf, requireSession } from '../middleware/auth.ts';
import { createPrismaUserRepository } from '../services/auth.ts';
import {
  createPasswordResetService,
  createPrismaPasswordResetRepository,
  noopResetNotifier,
} from '../services/password-reset.ts';
import {
  createPrismaProfileRepository,
  createProfileService,
  noopEmailChangeNotifier,
} from '../services/profile.ts';
import { createPrismaSessionRepository, createSessionService } from '../services/session.ts';
import type { UserRepository } from '../types/auth.ts';
import type { PasswordResetNotifier, PasswordResetRepository } from '../types/password-reset.ts';
import type { EmailChangeNotifier, ProfileRepository } from '../types/profile.ts';
import type { SessionRepository } from '../types/session.ts';
import { validateLoginRequest, validateRegisterRequest } from '../validators/auth.ts';
import { validateHealthRequest } from '../validators/health.ts';
import {
  validatePasswordResetConfirm,
  validatePasswordResetRequest,
} from '../validators/password-reset.ts';
import {
  validateAccountDeletion,
  validateEmailChangeConfirm,
  validateEmailChangeRequest,
  validateProfilePatch,
} from '../validators/profile.ts';

export interface ApiDependencies {
  readonly userRepository?: UserRepository;
  readonly sessionRepository?: SessionRepository;
  readonly passwordResetRepository?: PasswordResetRepository;
  readonly passwordResetNotifier?: PasswordResetNotifier;
  readonly profileRepository?: ProfileRepository;
  readonly emailChangeNotifier?: EmailChangeNotifier;
  readonly now?: () => Date;
  readonly secureCookies?: boolean;
}

export function createApiRouter(deps: ApiDependencies = {}) {
  const router = Router();
  const userRepository = deps.userRepository ?? createPrismaUserRepository();
  const sessionRepository = deps.sessionRepository ?? createPrismaSessionRepository();
  const passwordResetRepository =
    deps.passwordResetRepository ?? createPrismaPasswordResetRepository();
  const profileRepository = deps.profileRepository ?? createPrismaProfileRepository();
  const sessionService = createSessionService(sessionRepository, deps.now);
  const passwordResetService = createPasswordResetService(
    userRepository,
    passwordResetRepository,
    deps.passwordResetNotifier ?? noopResetNotifier,
    deps.now,
  );
  const profileService = createProfileService(
    profileRepository,
    deps.emailChangeNotifier ?? noopEmailChangeNotifier,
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

  router.get(
    '/profile',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/profile';
      next();
    },
    requireSession(sessionService),
    createGetProfileController(profileService),
  );

  router.patch(
    '/profile',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/profile';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateProfilePatch,
    createUpdateProfileController(profileService),
  );

  router.post(
    '/profile/email-change/requests',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/profile/email-change/requests';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateEmailChangeRequest,
    createEmailChangeRequestController(profileService),
  );

  router.post(
    '/profile/email-change/confirm',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/profile/email-change/confirm';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateEmailChangeConfirm,
    createEmailChangeConfirmController(profileService),
  );

  router.post(
    '/profile/deletion',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/profile/deletion';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateAccountDeletion,
    createAccountDeletionController(profileService, secureCookies),
  );

  return router;
}
