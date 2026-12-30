import type { RequestHandler } from 'express';
import type {
  AccountDeletionInput,
  EmailChangeConfirmInput,
  EmailChangeRequestInput,
  ProfilePatchInput,
} from '../types/profile.ts';
import { ApiError, type FieldError } from '../utils/api-error.ts';
import { PASSWORD_MAX_LENGTH } from '../utils/password.ts';
import { normalizeEmail } from './auth.ts';

const EMAIL_MAX_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SHORT_TEXT_MAX = 120;
const LONG_TEXT_MAX = 2000;

const PROFILE_PATCH_KEYS = new Set(['name', 'university', 'degree', 'careerInterests', 'timeZone']);
const EMAIL_CHANGE_REQUEST_KEYS = new Set(['newEmail']);
const EMAIL_CHANGE_CONFIRM_KEYS = new Set(['token']);
const ACCOUNT_DELETION_KEYS = new Set(['currentPassword', 'confirmDeletion']);

function isValidTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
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

function parseNullableText(
  value: unknown,
  path: string,
  maxLength: number,
  fields: FieldError[],
): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== 'string') {
    fields.push({ path, message: 'Enter text or leave this field blank.' });
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) return null;
  if (trimmed.length > maxLength) {
    fields.push({ path, message: `Use no more than ${maxLength} characters.` });
    return undefined;
  }
  return trimmed;
}

export const validateProfilePatch: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, PROFILE_PATCH_KEYS);
    if (Object.keys(record).length === 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Provide at least one profile field to update.'));
      return;
    }

    const fields: FieldError[] = [];
    const name = parseNullableText(record.name, 'name', SHORT_TEXT_MAX, fields);
    const university = parseNullableText(record.university, 'university', SHORT_TEXT_MAX, fields);
    const degree = parseNullableText(record.degree, 'degree', SHORT_TEXT_MAX, fields);
    const careerInterests = parseNullableText(
      record.careerInterests,
      'careerInterests',
      LONG_TEXT_MAX,
      fields,
    );

    let timeZone: string | undefined;
    if (record.timeZone !== undefined) {
      if (
        typeof record.timeZone !== 'string' ||
        !record.timeZone.trim() ||
        !isValidTimeZone(record.timeZone.trim())
      ) {
        fields.push({ path: 'timeZone', message: 'Choose a valid IANA time zone.' });
      } else {
        timeZone = record.timeZone.trim();
      }
    }

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const patch: ProfilePatchInput = {
      ...(name !== undefined ? { name } : {}),
      ...(university !== undefined ? { university } : {}),
      ...(degree !== undefined ? { degree } : {}),
      ...(careerInterests !== undefined ? { careerInterests } : {}),
      ...(timeZone !== undefined ? { timeZone } : {}),
    };
    res.locals.profilePatchInput = patch;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateEmailChangeRequest: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, EMAIL_CHANGE_REQUEST_KEYS);
    const newEmail = typeof record.newEmail === 'string' ? normalizeEmail(record.newEmail) : '';
    if (!newEmail || newEmail.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(newEmail)) {
      next(
        new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', [
          { path: 'newEmail', message: 'Enter a valid email address.' },
        ]),
      );
      return;
    }

    const input: EmailChangeRequestInput = { newEmail };
    res.locals.emailChangeRequestInput = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateEmailChangeConfirm: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, EMAIL_CHANGE_CONFIRM_KEYS);
    const token = typeof record.token === 'string' ? record.token.trim() : '';
    if (!token || token.length > 256) {
      next(
        new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', [
          { path: 'token', message: 'Provide a valid verification token.' },
        ]),
      );
      return;
    }

    const input: EmailChangeConfirmInput = { token };
    res.locals.emailChangeConfirmInput = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validateAccountDeletion: RequestHandler = (req, res, next) => {
  try {
    const record = readJsonObject(req, ACCOUNT_DELETION_KEYS);
    const fields: FieldError[] = [];

    const currentPassword =
      typeof record.currentPassword === 'string' ? record.currentPassword : '';
    if (!currentPassword || currentPassword.length > PASSWORD_MAX_LENGTH) {
      fields.push({ path: 'currentPassword', message: 'Enter your current password.' });
    }

    if (record.confirmDeletion !== true) {
      fields.push({
        path: 'confirmDeletion',
        message: 'Confirm that you want to permanently delete your account.',
      });
    }

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const input: AccountDeletionInput = { currentPassword, confirmDeletion: true };
    res.locals.accountDeletionInput = input;
    next();
  } catch (error: unknown) {
    next(error);
  }
};
