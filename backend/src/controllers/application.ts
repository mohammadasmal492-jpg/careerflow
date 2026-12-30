import type { RequestHandler } from 'express';
import type { ApplicationService } from '../services/application.ts';
import type {
  ApplicationCreateInput,
  ApplicationListQuery,
  ApplicationPatchInput,
  ApplicationStageUpdateInput,
} from '../types/application.ts';
import type { AuthenticatedContext } from '../types/session.ts';

export function createListApplicationsController(service: ApplicationService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const query = res.locals.applicationListQuery as ApplicationListQuery;
      const items = await service.list(auth.user.id, query);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: items, nextCursor: null });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createCreateApplicationController(service: ApplicationService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const input = res.locals.applicationCreateInput as ApplicationCreateInput;
      const created = await service.create(auth.user.id, input);
      res.setHeader('Cache-Control', 'no-store');
      res.status(201).json({ data: created });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createGetApplicationController(service: ApplicationService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const applicationId = res.locals.applicationId as string;
      const record = await service.getById(auth.user.id, applicationId);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: record });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createUpdateApplicationController(service: ApplicationService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const applicationId = res.locals.applicationId as string;
      const patch = res.locals.applicationPatchInput as ApplicationPatchInput;
      const updated = await service.update(auth.user.id, applicationId, patch);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: updated });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createDeleteApplicationController(service: ApplicationService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const applicationId = res.locals.applicationId as string;
      await service.remove(auth.user.id, applicationId);
      res.setHeader('Cache-Control', 'no-store');
      res.status(204).end();
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createChangeStageController(service: ApplicationService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const applicationId = res.locals.applicationId as string;
      const input = res.locals.stageUpdateInput as ApplicationStageUpdateInput;
      const updated = await service.changeStage(auth.user.id, applicationId, input);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: updated });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createApplicationHistoryController(service: ApplicationService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const applicationId = res.locals.applicationId as string;
      const events = await service.getHistory(auth.user.id, applicationId);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: events, nextCursor: null });
    } catch (error: unknown) {
      next(error);
    }
  };
}
