import type { RequestHandler } from 'express';
import type { CareerService } from '../services/career.ts';
import type {
  GoalCreateInput,
  GoalPatchInput,
  ReminderCreateInput,
  ReminderListQuery,
  ReminderPatchInput,
} from '../types/career.ts';
import type { AuthenticatedContext } from '../types/session.ts';
import { ApiError } from '../utils/api-error.ts';

export function createSkillsControllers(service: CareerService) {
  const list: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const items = await service.listSkills(auth.user.id);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: items, nextCursor: null });
    } catch (error: unknown) {
      next(error);
    }
  };

  const create: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const name = res.locals.skillName as string;
      const created = await service.createSkill(auth.user.id, name);
      res.setHeader('Cache-Control', 'no-store');
      res.status(201).json({ data: created });
    } catch (error: unknown) {
      next(error);
    }
  };

  const update: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const skillId = res.locals.skillId as string;
      const name = res.locals.skillName as string;
      const updated = await service.updateSkill(auth.user.id, skillId, name);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: updated });
    } catch (error: unknown) {
      next(error);
    }
  };

  const remove: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const skillId = res.locals.skillId as string;
      await service.deleteSkill(auth.user.id, skillId);
      res.setHeader('Cache-Control', 'no-store');
      res.status(204).end();
    } catch (error: unknown) {
      next(error);
    }
  };

  return { list, create, update, remove };
}

export function createGoalsControllers(service: CareerService) {
  const list: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const items = await service.listGoals(auth.user.id);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: items, nextCursor: null });
    } catch (error: unknown) {
      next(error);
    }
  };

  const create: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const input = res.locals.goalCreateInput as GoalCreateInput;
      const created = await service.createGoal(auth.user.id, input);
      res.setHeader('Cache-Control', 'no-store');
      res.status(201).json({ data: created });
    } catch (error: unknown) {
      next(error);
    }
  };

  const update: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const goalId = res.locals.goalId as string;
      const patch = res.locals.goalPatchInput as GoalPatchInput;
      const updated = await service.updateGoal(auth.user.id, goalId, patch);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: updated });
    } catch (error: unknown) {
      next(error);
    }
  };

  const remove: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const goalId = res.locals.goalId as string;
      await service.deleteGoal(auth.user.id, goalId);
      res.setHeader('Cache-Control', 'no-store');
      res.status(204).end();
    } catch (error: unknown) {
      next(error);
    }
  };

  return { list, create, update, remove };
}

export function createDocumentsControllers(service: CareerService) {
  const list: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const items = await service.listDocuments(auth.user.id);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: items, nextCursor: null });
    } catch (error: unknown) {
      next(error);
    }
  };

  const upload: RequestHandler = async (req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const contentType = req.headers['content-type'] ?? '';
      if (!contentType.toLowerCase().includes('multipart/form-data')) {
        throw new ApiError(
          415,
          'UNSUPPORTED_MEDIA_TYPE',
          'Content-Type must be multipart/form-data.',
        );
      }
      if (!Buffer.isBuffer(req.body)) {
        throw new ApiError(400, 'MALFORMED_REQUEST', 'Upload body must be multipart form data.');
      }

      const rawBytes = new Uint8Array(req.body.length);
      rawBytes.set(req.body);
      const parsed = await new Response(rawBytes, {
        headers: { 'content-type': contentType },
      }).formData();

      const entries = parsed.getAll('file');
      if (entries.length !== 1 || !(entries[0] instanceof File)) {
        throw new ApiError(
          422,
          'VALIDATION_FAILED',
          'Provide exactly one PDF file in the "file" field.',
        );
      }

      const uploadedFile = entries[0];
      const buffer = Buffer.from(await uploadedFile.arrayBuffer());
      const doc = await service.uploadDocument(auth.user.id, {
        filename: uploadedFile.name,
        content: buffer,
      });

      res.setHeader('Cache-Control', 'no-store');
      res.status(201).json({ data: doc });
    } catch (error: unknown) {
      next(error);
    }
  };

  const download: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const documentId = res.locals.documentId as string;
      const stored = await service.downloadDocument(auth.user.id, documentId);
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Type', stored.mediaType);
      res.setHeader('Content-Disposition', `attachment; filename="${stored.displayName}"`);
      res.status(200).send(stored.content);
    } catch (error: unknown) {
      next(error);
    }
  };

  const remove: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const documentId = res.locals.documentId as string;
      await service.deleteDocument(auth.user.id, documentId);
      res.setHeader('Cache-Control', 'no-store');
      res.status(204).end();
    } catch (error: unknown) {
      next(error);
    }
  };

  return { list, upload, download, remove };
}

export function createRemindersControllers(service: CareerService) {
  const list: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const query = res.locals.reminderListQuery as ReminderListQuery;
      const items = await service.listReminders(auth.user.id, query);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: items, nextCursor: null });
    } catch (error: unknown) {
      next(error);
    }
  };

  const create: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const applicationId = res.locals.applicationId as string;
      const input = res.locals.reminderCreateInput as ReminderCreateInput;
      const created = await service.createReminder(auth.user.id, applicationId, input);
      res.setHeader('Cache-Control', 'no-store');
      res.status(201).json({ data: created });
    } catch (error: unknown) {
      next(error);
    }
  };

  const update: RequestHandler = async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const notificationId = res.locals.notificationId as string;
      const patch = res.locals.reminderPatchInput as ReminderPatchInput;
      const updated = await service.updateReminder(auth.user.id, notificationId, patch);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: updated });
    } catch (error: unknown) {
      next(error);
    }
  };

  return { list, create, update };
}
