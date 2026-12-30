import { Router } from 'express';
import { healthController } from '../controllers/health.ts';
import { validateHealthRequest } from '../validators/health.ts';

export const apiRouter = Router();

apiRouter.get(
  '/health',
  (_req, res, next) => {
    res.locals.routeTemplate = '/api/v1/health';
    next();
  },
  validateHealthRequest,
  healthController,
);
