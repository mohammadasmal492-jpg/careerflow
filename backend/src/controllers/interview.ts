import type { RequestHandler } from 'express';
import type { InterviewService } from '../services/interview.ts';
import type {
  InterviewCreateInput,
  InterviewListQuery,
  InterviewPatchInput,
  StatisticsQuery,
  StatisticsRepository,
} from '../types/interview.ts';
import type { AuthenticatedContext } from '../types/session.ts';

export function createApplicationStatisticsController(
  statisticsRepository: StatisticsRepository,
): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const query = res.locals.statisticsQuery as StatisticsQuery;
      const stats = await statisticsRepository.getApplicationStatistics(auth.user.id, query);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: stats });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createListInterviewsController(service: InterviewService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const query = res.locals.interviewListQuery as InterviewListQuery;
      const items = await service.list(auth.user.id, query);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: items, nextCursor: null });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createCreateInterviewController(service: InterviewService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const applicationId = res.locals.applicationId as string;
      const input = res.locals.interviewCreateInput as InterviewCreateInput;
      const created = await service.create(auth.user.id, applicationId, input);
      res.setHeader('Cache-Control', 'no-store');
      res.status(201).json({ data: created });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createGetInterviewController(service: InterviewService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const interviewId = res.locals.interviewId as string;
      const item = await service.getById(auth.user.id, interviewId);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: item });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createUpdateInterviewController(service: InterviewService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const interviewId = res.locals.interviewId as string;
      const patch = res.locals.interviewPatchInput as InterviewPatchInput;
      const updated = await service.update(auth.user.id, interviewId, patch);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: updated });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createCancelInterviewController(service: InterviewService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const interviewId = res.locals.interviewId as string;
      await service.cancel(auth.user.id, interviewId);
      res.setHeader('Cache-Control', 'no-store');
      res.status(204).end();
    } catch (error: unknown) {
      next(error);
    }
  };
}
