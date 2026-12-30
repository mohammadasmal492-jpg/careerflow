import type { RequestHandler } from 'express';
import {
  APPLICATION_STAGES,
  type ApplicationCreateInput,
  type ApplicationListQuery,
  type ApplicationPatchInput,
  type ApplicationStage,
  type ApplicationStageUpdateInput,
} from '../types/application.ts';
import { ApiError, type FieldError } from '../utils/api-error.ts';

const STAGE_SET = new Set<string>(APPLICATION_STAGES);
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SHORT_TEXT_MAX = 120;
const URL_MAX = 500;
const NOTES_MAX = 2000;
const SEARCH_MAX = 100;

const CREATE_KEYS = new Set(['company', 'role', 'appliedDate', 'opportunityUrl', 'notes', 'stage']);
const PATCH_KEYS = new Set(['company', 'role', 'appliedDate', 'opportunityUrl', 'notes']);
const STAGE_KEYS = new Set(['stage', 'appliedDate']);
const LIST_QUERY_KEYS = new Set(['q', 'stage', 'limit']);

function isValidCalendarDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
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

function parseOptionalUrl(value: unknown, fields: FieldError[]): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== 'string') {
    fields.push({ path: 'opportunityUrl', message: 'Enter a valid HTTP or HTTPS URL.' });
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > URL_MAX || !isValidHttpUrl(trimmed)) {
    fields.push({ path: 'opportunityUrl', message: 'Enter a valid HTTP or HTTPS URL.' });
    return undefined;
  }
  return trimmed;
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

function parseOptionalDate(value: unknown, fields: FieldError[]): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== 'string') {
    fields.push({ path: 'appliedDate', message: 'Use YYYY-MM-DD format.' });
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!isValidCalendarDate(trimmed)) {
    fields.push({ path: 'appliedDate', message: 'Enter a valid date in YYYY-MM-DD format.' });
    return undefined;
  }
  return trimmed;
}

export const validateApplicationIdParam: RequestHandler = (req, res, next) => {
  const id = req.params.applicationId;
  if (typeof id !== 'string' || !UUID_PATTERN.test(id)) {
    next(new ApiError(400, 'MALFORMED_REQUEST', 'Application ID must be a valid UUID.'));
    return;
  }
  res.locals.applicationId = id;
  next();
};

export const validateApplicationListQuery: RequestHandler = (req, res, next) => {
  const queryRecord = req.query as Record<string, unknown>;
  const unknown = Object.keys(queryRecord).filter((key) => !LIST_QUERY_KEYS.has(key));
  if (unknown.length > 0) {
    next(new ApiError(400, 'MALFORMED_REQUEST', 'Unsupported query parameter.'));
    return;
  }

  let q: string | undefined;
  if (queryRecord.q !== undefined) {
    if (typeof queryRecord.q !== 'string' || queryRecord.q.trim().length > SEARCH_MAX) {
      next(new ApiError(400, 'MALFORMED_REQUEST', 'Search query must be 100 characters or fewer.'));
      return;
    }
    const trimmed = queryRecord.q.trim();
    if (trimmed) q = trimmed;
  }

  let stage: ApplicationStage | undefined;
  if (queryRecord.stage !== undefined) {
    if (typeof queryRecord.stage !== 'string' || !STAGE_SET.has(queryRecord.stage)) {
      next(new ApiError(400, 'MALFORMED_REQUEST', 'Invalid application stage filter.'));
      return;
    }
    stage = queryRecord.stage as ApplicationStage;
  }

  let limit = 25;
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

  const parsedQuery: ApplicationListQuery = {
    ...(q !== undefined ? { q } : {}),
    ...(stage !== undefined ? { stage } : {}),
    limit,
  };
  res.locals.applicationListQuery = parsedQuery;
  next();
};

export const validateApplicationCreate: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, CREATE_KEYS);
    const fields: FieldError[] = [];

    const company = typeof record.company === 'string' ? record.company.trim() : '';
    if (!company) {
      fields.push({ path: 'company', message: 'Enter a company name.' });
    } else if (company.length > SHORT_TEXT_MAX) {
      fields.push({ path: 'company', message: `Use no more than ${SHORT_TEXT_MAX} characters.` });
    }

    const role = typeof record.role === 'string' ? record.role.trim() : '';
    if (!role) {
      fields.push({ path: 'role', message: 'Enter a role title.' });
    } else if (role.length > SHORT_TEXT_MAX) {
      fields.push({ path: 'role', message: `Use no more than ${SHORT_TEXT_MAX} characters.` });
    }

    let stage: ApplicationStage = 'SAVED';
    if (record.stage !== undefined) {
      if (typeof record.stage !== 'string' || !STAGE_SET.has(record.stage)) {
        fields.push({ path: 'stage', message: 'Choose a supported application stage.' });
      } else {
        stage = record.stage as ApplicationStage;
      }
    }

    const appliedDate = parseOptionalDate(record.appliedDate, fields) ?? null;
    if (stage !== 'SAVED' && !appliedDate && !fields.some((f) => f.path === 'appliedDate')) {
      fields.push({
        path: 'appliedDate',
        message: 'Enter an applied date for stages other than Saved.',
      });
    }

    const opportunityUrl = parseOptionalUrl(record.opportunityUrl, fields) ?? null;
    const notes = parseOptionalNotes(record.notes, fields) ?? null;

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const validated: ApplicationCreateInput = {
      company,
      role,
      appliedDate,
      opportunityUrl,
      notes,
      stage,
    };
    res.locals.applicationCreateInput = validated;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateApplicationPatch: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, PATCH_KEYS);
    if (Object.keys(record).length === 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Provide at least one field to update.'));
      return;
    }

    const fields: FieldError[] = [];
    let company: string | undefined;
    if (record.company !== undefined) {
      const trimmed = typeof record.company === 'string' ? record.company.trim() : '';
      if (!trimmed) {
        fields.push({ path: 'company', message: 'Enter a company name.' });
      } else if (trimmed.length > SHORT_TEXT_MAX) {
        fields.push({ path: 'company', message: `Use no more than ${SHORT_TEXT_MAX} characters.` });
      } else {
        company = trimmed;
      }
    }

    let role: string | undefined;
    if (record.role !== undefined) {
      const trimmed = typeof record.role === 'string' ? record.role.trim() : '';
      if (!trimmed) {
        fields.push({ path: 'role', message: 'Enter a role title.' });
      } else if (trimmed.length > SHORT_TEXT_MAX) {
        fields.push({ path: 'role', message: `Use no more than ${SHORT_TEXT_MAX} characters.` });
      } else {
        role = trimmed;
      }
    }

    const appliedDate = parseOptionalDate(record.appliedDate, fields);
    const opportunityUrl = parseOptionalUrl(record.opportunityUrl, fields);
    const notes = parseOptionalNotes(record.notes, fields);

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const patch: ApplicationPatchInput = {
      ...(company !== undefined ? { company } : {}),
      ...(role !== undefined ? { role } : {}),
      ...(appliedDate !== undefined ? { appliedDate } : {}),
      ...(opportunityUrl !== undefined ? { opportunityUrl } : {}),
      ...(notes !== undefined ? { notes } : {}),
    };
    res.locals.applicationPatchInput = patch;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateStageUpdate: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, STAGE_KEYS);
    const fields: FieldError[] = [];

    if (typeof record.stage !== 'string' || !STAGE_SET.has(record.stage)) {
      fields.push({ path: 'stage', message: 'Choose a supported application stage.' });
    }

    let appliedDate: string | undefined;
    if (record.appliedDate !== undefined) {
      if (
        typeof record.appliedDate !== 'string' ||
        !isValidCalendarDate(record.appliedDate.trim())
      ) {
        fields.push({ path: 'appliedDate', message: 'Enter a valid date in YYYY-MM-DD format.' });
      } else {
        appliedDate = record.appliedDate.trim();
      }
    }

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const input: ApplicationStageUpdateInput = {
      stage: record.stage as ApplicationStage,
      ...(appliedDate !== undefined ? { appliedDate } : {}),
    };
    res.locals.stageUpdateInput = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};
