import type { RequestHandler } from 'express';
import type {
  InterviewCreateInput,
  InterviewListQuery,
  InterviewPatchInput,
  StatisticsQuery,
} from '../types/interview.ts';
import { ApiError, type FieldError } from '../utils/api-error.ts';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ISO_OFFSET_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;
const MAX_CALENDAR_RANGE_MS = 93 * 24 * 60 * 60 * 1000;
const NOTES_MAX = 2000;

const STATS_QUERY_KEYS = new Set(['from', 'to']);
const INTERVIEW_LIST_KEYS = new Set(['from', 'to', 'applicationId', 'limit']);
const INTERVIEW_BODY_KEYS = new Set(['scheduledAt', 'notes']);

function isValidCalendarDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isValidOffsetInstant(value: string): boolean {
  if (!ISO_OFFSET_PATTERN.test(value)) return false;
  return !Number.isNaN(Date.parse(value));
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

function parseOptionalNotes(value: unknown, fields: FieldError[]): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== 'string') {
    fields.push({ path: 'notes', message: 'Enter text for notes.' });
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > NOTES_MAX) {
    fields.push({ path: 'notes', message: `Use no more than ${NOTES_MAX} characters.` });
    return undefined;
  }
  return trimmed;
}

export const validateInterviewIdParam: RequestHandler = (req, res, next) => {
  const id = req.params.interviewId;
  if (typeof id !== 'string' || !UUID_PATTERN.test(id)) {
    next(new ApiError(400, 'MALFORMED_REQUEST', 'Interview ID must be a valid UUID.'));
    return;
  }
  res.locals.interviewId = id;
  next();
};

export const validateStatisticsQuery: RequestHandler = (req, res, next) => {
  const queryRecord = req.query as Record<string, unknown>;
  const unknown = Object.keys(queryRecord).filter((key) => !STATS_QUERY_KEYS.has(key));
  if (unknown.length > 0) {
    next(new ApiError(400, 'MALFORMED_REQUEST', 'Unsupported query parameter.'));
    return;
  }

  let from: string | undefined;
  if (queryRecord.from !== undefined) {
    if (typeof queryRecord.from !== 'string' || !isValidCalendarDate(queryRecord.from.trim())) {
      next(new ApiError(400, 'MALFORMED_REQUEST', 'from must be a valid YYYY-MM-DD date.'));
      return;
    }
    from = queryRecord.from.trim();
  }

  let to: string | undefined;
  if (queryRecord.to !== undefined) {
    if (typeof queryRecord.to !== 'string' || !isValidCalendarDate(queryRecord.to.trim())) {
      next(new ApiError(400, 'MALFORMED_REQUEST', 'to must be a valid YYYY-MM-DD date.'));
      return;
    }
    to = queryRecord.to.trim();
  }

  if (from && to && from > to) {
    next(new ApiError(400, 'MALFORMED_REQUEST', 'from date cannot be after to date.'));
    return;
  }

  const parsed: StatisticsQuery = {
    ...(from !== undefined ? { from } : {}),
    ...(to !== undefined ? { to } : {}),
  };
  res.locals.statisticsQuery = parsed;
  next();
};

export const validateInterviewListQuery: RequestHandler = (req, res, next) => {
  const queryRecord = req.query as Record<string, unknown>;
  const unknown = Object.keys(queryRecord).filter((key) => !INTERVIEW_LIST_KEYS.has(key));
  if (unknown.length > 0) {
    next(new ApiError(400, 'MALFORMED_REQUEST', 'Unsupported query parameter.'));
    return;
  }

  let from: string | undefined;
  if (queryRecord.from !== undefined) {
    if (typeof queryRecord.from !== 'string' || !isValidOffsetInstant(queryRecord.from.trim())) {
      next(
        new ApiError(
          400,
          'MALFORMED_REQUEST',
          'from must be an ISO 8601 timestamp with timezone offset.',
        ),
      );
      return;
    }
    from = new Date(queryRecord.from.trim()).toISOString();
  }

  let to: string | undefined;
  if (queryRecord.to !== undefined) {
    if (typeof queryRecord.to !== 'string' || !isValidOffsetInstant(queryRecord.to.trim())) {
      next(
        new ApiError(
          400,
          'MALFORMED_REQUEST',
          'to must be an ISO 8601 timestamp with timezone offset.',
        ),
      );
      return;
    }
    to = new Date(queryRecord.to.trim()).toISOString();
  }

  if ((from && !to) || (!from && to)) {
    next(new ApiError(400, 'MALFORMED_REQUEST', 'Provide both from and to for a calendar range.'));
    return;
  }

  if (from && to) {
    const diff = Date.parse(to) - Date.parse(from);
    if (diff <= 0) {
      next(new ApiError(400, 'MALFORMED_REQUEST', 'to must be after from.'));
      return;
    }
    if (diff > MAX_CALENDAR_RANGE_MS) {
      next(new ApiError(400, 'MALFORMED_REQUEST', 'Calendar range cannot exceed 93 days.'));
      return;
    }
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

  const parsed: InterviewListQuery = {
    ...(from !== undefined ? { from } : {}),
    ...(to !== undefined ? { to } : {}),
    ...(applicationId !== undefined ? { applicationId } : {}),
    limit,
  };
  res.locals.interviewListQuery = parsed;
  next();
};

export const validateInterviewCreate: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, INTERVIEW_BODY_KEYS);
    const fields: FieldError[] = [];

    const rawScheduled = typeof record.scheduledAt === 'string' ? record.scheduledAt.trim() : '';
    if (!rawScheduled || !isValidOffsetInstant(rawScheduled)) {
      fields.push({
        path: 'scheduledAt',
        message: 'Provide a valid ISO 8601 date and time with timezone offset.',
      });
    }

    const notes = parseOptionalNotes(record.notes, fields) ?? null;

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const input: InterviewCreateInput = {
      scheduledAt: new Date(rawScheduled).toISOString(),
      notes,
    };
    res.locals.interviewCreateInput = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateInterviewPatch: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, INTERVIEW_BODY_KEYS);
    if (Object.keys(record).length === 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Provide at least one field to update.'));
      return;
    }

    const fields: FieldError[] = [];
    let scheduledAt: string | undefined;
    if (record.scheduledAt !== undefined) {
      const raw = typeof record.scheduledAt === 'string' ? record.scheduledAt.trim() : '';
      if (!raw || !isValidOffsetInstant(raw)) {
        fields.push({
          path: 'scheduledAt',
          message: 'Provide a valid ISO 8601 date and time with timezone offset.',
        });
      } else {
        scheduledAt = new Date(raw).toISOString();
      }
    }

    const notes = parseOptionalNotes(record.notes, fields);

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const patch: InterviewPatchInput = {
      ...(scheduledAt !== undefined ? { scheduledAt } : {}),
      ...(notes !== undefined ? { notes } : {}),
    };
    res.locals.interviewPatchInput = patch;
    next();
  } catch (error: unknown) {
    next(error);
  }
};
