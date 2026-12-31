import express, { Router } from 'express';
import {
  createApplicationHistoryController,
  createChangeStageController,
  createCreateApplicationController,
  createDeleteApplicationController,
  createGetApplicationController,
  createListApplicationsController,
  createUpdateApplicationController,
} from '../controllers/application.ts';
import {
  createLoginController,
  createLogoutController,
  createRegisterController,
  sessionController,
} from '../controllers/auth.ts';
import {
  createDocumentsControllers,
  createGoalsControllers,
  createRemindersControllers,
  createSkillsControllers,
} from '../controllers/career.ts';
import { healthController } from '../controllers/health.ts';
import { createRateLimiter } from '../middleware/rate-limit.ts';
import {
  createApplicationStatisticsController,
  createCancelInterviewController,
  createCreateInterviewController,
  createGetInterviewController,
  createListInterviewsController,
  createUpdateInterviewController,
} from '../controllers/interview.ts';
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
import {
  createApplicationService,
  createPrismaApplicationRepository,
} from '../services/application.ts';
import { createPrismaUserRepository } from '../services/auth.ts';
import { createCareerService, createPrismaCareerRepository } from '../services/career.ts';
import {
  createInterviewService,
  createPrismaInterviewRepository,
  createPrismaStatisticsRepository,
} from '../services/interview.ts';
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
import type { ApplicationRepository } from '../types/application.ts';
import type { UserRepository } from '../types/auth.ts';
import type { CareerRepository } from '../types/career.ts';
import type { InterviewRepository, StatisticsRepository } from '../types/interview.ts';
import type { PasswordResetNotifier, PasswordResetRepository } from '../types/password-reset.ts';
import type { EmailChangeNotifier, ProfileRepository } from '../types/profile.ts';
import type { SessionRepository } from '../types/session.ts';
import {
  validateApplicationCreate,
  validateApplicationIdParam,
  validateApplicationListQuery,
  validateApplicationPatch,
  validateStageUpdate,
} from '../validators/application.ts';
import { validateLoginRequest, validateRegisterRequest } from '../validators/auth.ts';
import {
  validateGoalCreate,
  validateGoalPatch,
  validateReminderCreate,
  validateReminderListQuery,
  validateReminderPatch,
  validateSkillInput,
  validateUuidParam,
} from '../validators/career.ts';
import { validateHealthRequest } from '../validators/health.ts';
import {
  validateInterviewCreate,
  validateInterviewIdParam,
  validateInterviewListQuery,
  validateInterviewPatch,
  validateStatisticsQuery,
} from '../validators/interview.ts';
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
  readonly applicationRepository?: ApplicationRepository;
  readonly statisticsRepository?: StatisticsRepository;
  readonly interviewRepository?: InterviewRepository;
  readonly careerRepository?: CareerRepository;
  readonly now?: () => Date;
  readonly secureCookies?: boolean;
  readonly authRateLimitMax?: number;
}

export function createApiRouter(deps: ApiDependencies = {}) {
  const router = Router();
  const userRepository = deps.userRepository ?? createPrismaUserRepository();
  const sessionRepository = deps.sessionRepository ?? createPrismaSessionRepository();
  const passwordResetRepository =
    deps.passwordResetRepository ?? createPrismaPasswordResetRepository();
  const profileRepository = deps.profileRepository ?? createPrismaProfileRepository();
  const applicationRepository = deps.applicationRepository ?? createPrismaApplicationRepository();
  const statisticsRepository = deps.statisticsRepository ?? createPrismaStatisticsRepository();
  const interviewRepository = deps.interviewRepository ?? createPrismaInterviewRepository();
  const careerRepository = deps.careerRepository ?? createPrismaCareerRepository();
  const sessionService = createSessionService(sessionRepository, deps.now);
  const applicationService = createApplicationService(applicationRepository, deps.now);
  const interviewService = createInterviewService(interviewRepository, deps.now);
  const careerService = createCareerService(careerRepository, deps.now);
  const skillsCtrl = createSkillsControllers(careerService);
  const goalsCtrl = createGoalsControllers(careerService);
  const docsCtrl = createDocumentsControllers(careerService);
  const remindersCtrl = createRemindersControllers(careerService);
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
  const authWindowMs = 15 * 60 * 1000;
  const registerLimiter = createRateLimiter({
    windowMs: authWindowMs,
    maxRequests: deps.authRateLimitMax ?? 10,
    keyPrefix: 'auth-register',
    now: deps.now,
  });
  const loginLimiter = createRateLimiter({
    windowMs: authWindowMs,
    maxRequests: deps.authRateLimitMax ?? 20,
    keyPrefix: 'auth-login',
    now: deps.now,
  });
  const resetLimiter = createRateLimiter({
    windowMs: authWindowMs,
    maxRequests: deps.authRateLimitMax ?? 20,
    keyPrefix: 'auth-reset',
    now: deps.now,
  });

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
    registerLimiter,
    validateRegisterRequest,
    createRegisterController(userRepository),
  );

  router.post(
    '/auth/login',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/auth/login';
      next();
    },
    loginLimiter,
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
    resetLimiter,
    validatePasswordResetRequest,
    createPasswordResetRequestController(passwordResetService),
  );

  router.post(
    '/auth/password-reset/confirm',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/auth/password-reset/confirm';
      next();
    },
    resetLimiter,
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

  router.get(
    '/applications',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/applications';
      next();
    },
    requireSession(sessionService),
    validateApplicationListQuery,
    createListApplicationsController(applicationService),
  );

  router.post(
    '/applications',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/applications';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateApplicationCreate,
    createCreateApplicationController(applicationService),
  );

  router.get(
    '/applications/:applicationId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/applications/:applicationId';
      next();
    },
    requireSession(sessionService),
    validateApplicationIdParam,
    createGetApplicationController(applicationService),
  );

  router.patch(
    '/applications/:applicationId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/applications/:applicationId';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateApplicationIdParam,
    validateApplicationPatch,
    createUpdateApplicationController(applicationService),
  );

  router.delete(
    '/applications/:applicationId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/applications/:applicationId';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateApplicationIdParam,
    createDeleteApplicationController(applicationService),
  );

  router.patch(
    '/applications/:applicationId/stage',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/applications/:applicationId/stage';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateApplicationIdParam,
    validateStageUpdate,
    createChangeStageController(applicationService),
  );

  router.get(
    '/applications/:applicationId/history',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/applications/:applicationId/history';
      next();
    },
    requireSession(sessionService),
    validateApplicationIdParam,
    createApplicationHistoryController(applicationService),
  );

  router.get(
    '/statistics/applications',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/statistics/applications';
      next();
    },
    requireSession(sessionService),
    validateStatisticsQuery,
    createApplicationStatisticsController(statisticsRepository),
  );

  router.post(
    '/applications/:applicationId/interviews',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/applications/:applicationId/interviews';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateApplicationIdParam,
    validateInterviewCreate,
    createCreateInterviewController(interviewService),
  );

  router.get(
    '/interviews',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/interviews';
      next();
    },
    requireSession(sessionService),
    validateInterviewListQuery,
    createListInterviewsController(interviewService),
  );

  router.get(
    '/interviews/:interviewId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/interviews/:interviewId';
      next();
    },
    requireSession(sessionService),
    validateInterviewIdParam,
    createGetInterviewController(interviewService),
  );

  router.patch(
    '/interviews/:interviewId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/interviews/:interviewId';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateInterviewIdParam,
    validateInterviewPatch,
    createUpdateInterviewController(interviewService),
  );

  router.delete(
    '/interviews/:interviewId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/interviews/:interviewId';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateInterviewIdParam,
    createCancelInterviewController(interviewService),
  );

  // Skills (CF-026)
  router.get(
    '/skills',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/skills';
      next();
    },
    requireSession(sessionService),
    skillsCtrl.list,
  );
  router.post(
    '/skills',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/skills';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateSkillInput,
    skillsCtrl.create,
  );
  router.patch(
    '/skills/:skillId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/skills/:skillId';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateUuidParam('skillId', 'skillId'),
    validateSkillInput,
    skillsCtrl.update,
  );
  router.delete(
    '/skills/:skillId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/skills/:skillId';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateUuidParam('skillId', 'skillId'),
    skillsCtrl.remove,
  );

  // Career Goals (CF-027)
  router.get(
    '/goals',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/goals';
      next();
    },
    requireSession(sessionService),
    goalsCtrl.list,
  );
  router.post(
    '/goals',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/goals';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateGoalCreate,
    goalsCtrl.create,
  );
  router.patch(
    '/goals/:goalId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/goals/:goalId';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateUuidParam('goalId', 'goalId'),
    validateGoalPatch,
    goalsCtrl.update,
  );
  router.delete(
    '/goals/:goalId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/goals/:goalId';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateUuidParam('goalId', 'goalId'),
    goalsCtrl.remove,
  );

  // Private CV Documents (CF-028)
  router.get(
    '/documents',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/documents';
      next();
    },
    requireSession(sessionService),
    docsCtrl.list,
  );
  router.post(
    '/documents',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/documents';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    express.raw({ type: 'multipart/form-data', limit: '5242880' }),
    docsCtrl.upload,
  );
  router.get(
    '/documents/:documentId/content',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/documents/:documentId/content';
      next();
    },
    requireSession(sessionService),
    validateUuidParam('documentId', 'documentId'),
    docsCtrl.download,
  );
  router.delete(
    '/documents/:documentId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/documents/:documentId';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateUuidParam('documentId', 'documentId'),
    docsCtrl.remove,
  );

  // Application Reminders (CF-029)
  router.get(
    '/notifications',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/notifications';
      next();
    },
    requireSession(sessionService),
    validateReminderListQuery,
    remindersCtrl.list,
  );
  router.post(
    '/applications/:applicationId/notifications',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/applications/:applicationId/notifications';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateApplicationIdParam,
    validateReminderCreate,
    remindersCtrl.create,
  );
  router.patch(
    '/notifications/:notificationId',
    (_req, res, next) => {
      res.locals.routeTemplate = '/api/v1/notifications/:notificationId';
      next();
    },
    requireSession(sessionService),
    requireCsrf,
    validateUuidParam('notificationId', 'notificationId'),
    validateReminderPatch,
    remindersCtrl.update,
  );

  return router;
}
