import type { RequestHandler } from 'express';
import type {
  PasswordResetConfirmInput,
  PasswordResetRequestInput,
} from '../types/password-reset.ts';
import { ApiError, type FieldError } from '../utils/api-error.ts';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../utils/password.ts';
import { normalizeEmail } from './auth.ts';

const EMAIL_MAX_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REQUEST_KEYS = new Set(['email']);
const CONFIRM_KEYS = new Set(['token', 'newPassword']);

function readBodyObject(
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

export const validatePasswordResetRequest: RequestHandler = (req, res, next) => {
  try {
    const record = readBodyObject(req, REQUEST_KEYS);
    const email = typeof record.email === 'string' ? normalizeEmail(record.email) : '';
    if (!email || email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
      next(
        new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', [
          { path: 'email', message: 'Enter a valid email address.' },
        ]),
      );
      return;
    }

    const validated: PasswordResetRequestInput = { email };
    res.locals.passwordResetRequestInput = validated;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const validatePasswordResetConfirm: RequestHandler = (req, res, next) => {
  try {
    const record = readBodyObject(req, CONFIRM_KEYS);
    const fields: FieldError[] = [];

    const token = typeof record.token === 'string' ? record.token.trim() : '';
    if (!token || token.length > 256) {
      fields.push({ path: 'token', message: 'Provide a valid reset token.' });
    }

    const newPassword = typeof record.newPassword === 'string' ? record.newPassword : '';
    if (newPassword.length < PASSWORD_MIN_LENGTH) {
      fields.push({
        path: 'newPassword',
        message: `Use at least ${PASSWORD_MIN_LENGTH} characters.`,
      });
    } else if (newPassword.length > PASSWORD_MAX_LENGTH) {
      fields.push({
        path: 'newPassword',
        message: `Use no more than ${PASSWORD_MAX_LENGTH} characters.`,
      });
    }

    if (fields.length > 0) {
      next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
      return;
    }

    const validated: PasswordResetConfirmInput = { token, newPassword };
    res.locals.passwordResetConfirmInput = validated;
    next();
  } catch (error: unknown) {
    next(error);
  }
};
