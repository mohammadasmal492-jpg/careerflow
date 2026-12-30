import type { RequestHandler } from 'express';
import type { RegisterInput } from '../types/auth.ts';
import { ApiError, type FieldError } from '../utils/api-error.ts';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../utils/password.ts';

const ALLOWED_KEYS = new Set(['email', 'password']);
const EMAIL_MAX_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export const validateRegisterRequest: RequestHandler = (req, res, next) => {
  if (!req.is('application/json')) {
    next(new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json.'));
    return;
  }

  const body: unknown = req.body;
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    next(new ApiError(400, 'MALFORMED_REQUEST', 'Request body must be a JSON object.'));
    return;
  }

  const record = body as Record<string, unknown>;
  const unknownFields = Object.keys(record).filter((key) => !ALLOWED_KEYS.has(key));
  if (unknownFields.length > 0) {
    next(
      new ApiError(
        422,
        'VALIDATION_FAILED',
        'Check the highlighted fields.',
        unknownFields.map((path) => ({ path, message: 'This field is not allowed.' })),
      ),
    );
    return;
  }

  const fields: FieldError[] = [];

  const rawEmail = record.email;
  const email = typeof rawEmail === 'string' ? normalizeEmail(rawEmail) : '';
  if (!email || email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
    fields.push({ path: 'email', message: 'Enter a valid email address.' });
  }

  const rawPassword = record.password;
  const password = typeof rawPassword === 'string' ? rawPassword : '';
  if (password.length < PASSWORD_MIN_LENGTH) {
    fields.push({
      path: 'password',
      message: `Use at least ${PASSWORD_MIN_LENGTH} characters.`,
    });
  } else if (password.length > PASSWORD_MAX_LENGTH) {
    fields.push({
      path: 'password',
      message: `Use no more than ${PASSWORD_MAX_LENGTH} characters.`,
    });
  }

  if (fields.length > 0) {
    next(new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', fields));
    return;
  }

  const validated: RegisterInput = { email, password };
  res.locals.registerInput = validated;
  next();
};
