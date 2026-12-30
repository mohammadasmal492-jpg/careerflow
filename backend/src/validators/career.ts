import type { RequestHandler } from 'express';
import {
  GOAL_STATUSES,
  type GoalCreateInput,
  type GoalPatchInput,
  type GoalStatus,
  REMINDER_STATES,
  type ReminderCreateInput,
  type ReminderListQuery,
  type ReminderPatchInput,
  type ReminderState,
} from '../types/career.ts';
import { ApiError, type FieldError } from '../utils/api-error.ts';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const GOAL_STATUS_SET = new Set<string>(GOAL_STATUSES);
const REMINDER_STATE_SET = new Set<string>(REMINDER_STATES);
const SHORT_TEXT_MAX = 120;
const MESSAGE_MAX = 500;

export const MAX_PDF_BYTES = 5_000_000;

function isValidCalendarDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function readJsonObject(
  req: Parameters<RequestHandler>[0],
  allowedKeys: ReadonlySet<string>,
): Record<string, unknown> {
  if (!req.is('application/json')) {
    throw new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json.');
  }

  const body: unknown = req.body;
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ApiError(400, 'MALFORMED_REQUEST', 'Request body must be a JSON object.');
  }

  const record = body as Record<string, unknown>;
  const unknown = Object.keys(record).filter((key) => !allowedKeys.has(key));
  if (unknown.length > 0) {
    throw new ApiError(
      422,
      'VALIDATION_FAILED',
      'Check the highlighted fields.',
      unknown.map((path) => ({ path, message: 'This field is not allowed.' })),
    );
  }

  return record;
}

export function validateUuidParam(paramName: string, localKey: string): RequestHandler {
  return (req, res, next) => {
    const value = req.params[paramName];
    if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
      next(new ApiError(400, 'MALFORMED_REQUEST', `${paramName} must be a valid UUID.`));
      return;
    }
    res.locals[localKey] = value;
    next();
  };
}

export function normalizeSkillName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

export const validateSkillInput: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, new Set(['name']));
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    if (!name || name.length > SHORT_TEXT_MAX) {
      next(
        new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', [
          { path: 'name', message: `Enter a skill name (1–${SHORT_TEXT_MAX} characters).` },
        ]),
      );
      return;
    }
    res.locals.skillName = name;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateGoalCreate: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, new Set(['title', 'targetDate', 'status']));
    const fields: FieldError[] = [];

    const title = typeof record.title === 'string' ? record.title.trim() : '';
    if (!title || title.length > SHORT_TEXT_MAX) {
      fields.push({
        path: 'title',
        message: `Enter a goal title (1–${SHORT_TEXT_MAX} characters).`,
      });
    }

    const targetDate = typeof record.targetDate === 'string' ? record.targetDate.trim() : '';
    if (!targetDate || !isValidCalendarDate(targetDate)) {
      fields.push({ path: 'targetDate', message: 'Enter a valid target date (YYYY-MM-DD).' });
    }

    const rawStatus = record.status ?? 'PLANNED';
    if (typeof rawStatus !== 'string' || !GOAL_STATUS_SET.has(rawStatus)) {
      fields.push({ path: 'status', message: 'Choose a valid goal status.' });
    }

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const input: GoalCreateInput = {
      title,
      targetDate,
      status: rawStatus as GoalStatus,
    };
    res.locals.goalCreateInput = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateGoalPatch: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, new Set(['title', 'targetDate', 'status']));
    if (Object.keys(record).length === 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Provide at least one field to update.'));
      return;
    }

    const fields: FieldError[] = [];
    let title: string | undefined;
    if (record.title !== undefined) {
      const trimmed = typeof record.title === 'string' ? record.title.trim() : '';
      if (!trimmed || trimmed.length > SHORT_TEXT_MAX) {
        fields.push({
          path: 'title',
          message: `Enter a goal title (1–${SHORT_TEXT_MAX} characters).`,
        });
      } else {
        title = trimmed;
      }
    }

    let targetDate: string | undefined;
    if (record.targetDate !== undefined) {
      const trimmed = typeof record.targetDate === 'string' ? record.targetDate.trim() : '';
      if (!trimmed || !isValidCalendarDate(trimmed)) {
        fields.push({ path: 'targetDate', message: 'Enter a valid target date (YYYY-MM-DD).' });
      } else {
        targetDate = trimmed;
      }
    }

    let status: GoalStatus | undefined;
    if (record.status !== undefined) {
      if (typeof record.status !== 'string' || !GOAL_STATUS_SET.has(record.status)) {
        fields.push({ path: 'status', message: 'Choose a valid goal status.' });
      } else {
        status = record.status as GoalStatus;
      }
    }

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const patch: GoalPatchInput = {
      ...(title !== undefined ? { title } : {}),
      ...(targetDate !== undefined ? { targetDate } : {}),
      ...(status !== undefined ? { status } : {}),
    };
    res.locals.goalPatchInput = patch;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateReminderListQuery: RequestHandler = (req, res, next) => {
  const queryRecord = req.query as Record<string, unknown>;
  const allowed = new Set(['applicationId', 'state', 'limit']);
  const unknown = Object.keys(queryRecord).filter((key) => !allowed.has(key));
  if (unknown.length > 0) {
    next(new ApiError(400, 'MALFORMED_REQUEST', 'Unsupported query parameter.'));
    return;
  }

  let applicationId: string | undefined;
  if (queryRecord.applicationId !== undefined) {
    if (
      typeof queryRecord.applicationId !== 'string' ||
      !UUID_PATTERN.test(queryRecord.applicationId)
    ) {
      next(new ApiError(400, 'MALFORMED_REQUEST', 'applicationId must be a valid UUID.'));
      return;
    }
    applicationId = queryRecord.applicationId;
  }

  let state: ReminderState | undefined;
  if (queryRecord.state !== undefined) {
    if (typeof queryRecord.state !== 'string' || !REMINDER_STATE_SET.has(queryRecord.state)) {
      next(new ApiError(400, 'MALFORMED_REQUEST', 'Invalid reminder state filter.'));
      return;
    }
    state = queryRecord.state as ReminderState;
  }

  let limit = 50;
  if (queryRecord.limit !== undefined) {
    if (typeof queryRecord.limit !== 'string' || !/^\d+$/.test(queryRecord.limit)) {
      next(new ApiError(400, 'MALFORMED_REQUEST', 'Limit must be an integer between 1 and 100.'));
      return;
    }
    const parsed = Number(queryRecord.limit);
    if (parsed < 1 || parsed > 100) {
      next(new ApiError(400, 'MALFORMED_REQUEST', 'Limit must be an integer between 1 and 100.'));
      return;
    }
    limit = parsed;
  }

  const parsed: ReminderListQuery = {
    ...(applicationId !== undefined ? { applicationId } : {}),
    ...(state !== undefined ? { state } : {}),
    limit,
  };
  res.locals.reminderListQuery = parsed;
  next();
};

export const validateReminderCreate: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, new Set(['message', 'dueDate']));
    const fields: FieldError[] = [];

    const message = typeof record.message === 'string' ? record.message.trim() : '';
    if (!message || message.length > MESSAGE_MAX) {
      fields.push({
        path: 'message',
        message: `Enter a reminder message (1–${MESSAGE_MAX} characters).`,
      });
    }

    const dueDate = typeof record.dueDate === 'string' ? record.dueDate.trim() : '';
    if (!dueDate || !isValidCalendarDate(dueDate)) {
      fields.push({ path: 'dueDate', message: 'Enter a valid due date (YYYY-MM-DD).' });
    }

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const input: ReminderCreateInput = { message, dueDate };
    res.locals.reminderCreateInput = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateReminderPatch: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, new Set(['message', 'dueDate', 'completed']));
    if (Object.keys(record).length === 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Provide at least one field to update.'));
      return;
    }

    const fields: FieldError[] = [];
    let message: string | undefined;
    if (record.message !== undefined) {
      const trimmed = typeof record.message === 'string' ? record.message.trim() : '';
      if (!trimmed || trimmed.length > MESSAGE_MAX) {
        fields.push({
          path: 'message',
          message: `Enter a reminder message (1–${MESSAGE_MAX} characters).`,
        });
      } else {
        message = trimmed;
      }
    }

    let dueDate: string | undefined;
    if (record.dueDate !== undefined) {
      const trimmed = typeof record.dueDate === 'string' ? record.dueDate.trim() : '';
      if (!trimmed || !isValidCalendarDate(trimmed)) {
        fields.push({ path: 'dueDate', message: 'Enter a valid due date (YYYY-MM-DD).' });
      } else {
        dueDate = trimmed;
      }
    }

    let completed: true | undefined;
    if (record.completed !== undefined) {
      if (record.completed !== true) {
        fields.push({ path: 'completed', message: 'Set completed to true to finish a reminder.' });
      } else {
        completed = true;
      }
    }

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const patch: ReminderPatchInput = {
      ...(message !== undefined ? { message } : {}),
      ...(dueDate !== undefined ? { dueDate } : {}),
      ...(completed !== undefined ? { completed } : {}),
    };
    res.locals.reminderPatchInput = patch;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export function hasPdfMagicBytes(buffer: Buffer): boolean {
  return (
    buffer.length >= 5 &&
    buffer[0] === 0x25 && // %
    buffer[1] === 0x50 && // P
    buffer[2] === 0x44 && // D
    buffer[3] === 0x46 && // F
    buffer[4] === 0x2d // -
  );
}

export function sanitizeDisplayName(filename: string): string {
  const base = filename
    .replace(/^.*[/\\]/, '')
    .replace(/[\r\n"]/g, '')
    .trim();
  if (!base) return 'resume.pdf';
  const safe = base.slice(0, SHORT_TEXT_MAX);
  return safe.toLowerCase().endsWith('.pdf') ? safe : `${safe}.pdf`;
}
