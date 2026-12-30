import { Router } from 'express';
import { createRegisterController } from '../controllers/auth.ts';
import { healthController } from '../controllers/health.ts';
import { createPrismaUserRepository } from '../services/auth.ts';
import type { UserRepository } from '../types/auth.ts';
import { validateRegisterRequest } from '../validators/auth.ts';
import { validateHealthRequest } from '../validators/health.ts';

export interface ApiDependencies {
  readonly userRepository?: UserRepository;
}

export function createApiRouter(deps: ApiDependencies = {}) {
  const router = Router();
  const userRepository = deps.userRepository ?? createPrismaUserRepository();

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

  return router;
}
