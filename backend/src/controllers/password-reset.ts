import type { RequestHandler } from 'express';
import type { PasswordResetService } from '../services/password-reset.ts';
import type {
  PasswordResetConfirmInput,
  PasswordResetRequestInput,
} from '../types/password-reset.ts';

export function createPasswordResetRequestController(
  resetService: PasswordResetService,
): RequestHandler {
  return async (_req, res, next) => {
    try {
      const input = res.locals.passwordResetRequestInput as PasswordResetRequestInput;
      const result = await resetService.requestReset(input);
      res.setHeader('Cache-Control', 'no-store');
      res.status(202).json({ data: result });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createPasswordResetConfirmController(
  resetService: PasswordResetService,
): RequestHandler {
  return async (_req, res, next) => {
    try {
      const input = res.locals.passwordResetConfirmInput as PasswordResetConfirmInput;
      await resetService.confirmReset(input);
      res.setHeader('Cache-Control', 'no-store');
      res.status(204).end();
    } catch (error: unknown) {
      next(error);
    }
  };
}
