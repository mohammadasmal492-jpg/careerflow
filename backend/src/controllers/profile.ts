import type { RequestHandler } from 'express';
import type { ProfileService } from '../services/profile.ts';
import type {
  AccountDeletionInput,
  EmailChangeConfirmInput,
  EmailChangeRequestInput,
  ProfilePatchInput,
} from '../types/profile.ts';
import type { AuthenticatedContext } from '../types/session.ts';
import { buildClearSessionCookie } from '../utils/session-token.ts';

export function createGetProfileController(profileService: ProfileService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const profile = await profileService.getProfile(auth.user.id);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: profile });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createUpdateProfileController(profileService: ProfileService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const patch = res.locals.profilePatchInput as ProfilePatchInput;
      const profile = await profileService.updateProfile(auth.user.id, patch);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: profile });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createEmailChangeRequestController(profileService: ProfileService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const input = res.locals.emailChangeRequestInput as EmailChangeRequestInput;
      const result = await profileService.requestEmailChange(auth.user.id, input);
      res.setHeader('Cache-Control', 'no-store');
      res.status(202).json({ data: result });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createEmailChangeConfirmController(profileService: ProfileService): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const input = res.locals.emailChangeConfirmInput as EmailChangeConfirmInput;
      const profile = await profileService.confirmEmailChange(auth.user.id, input);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: profile });
    } catch (error: unknown) {
      next(error);
    }
  };
}

export function createAccountDeletionController(
  profileService: ProfileService,
  secureCookies: boolean,
): RequestHandler {
  return async (_req, res, next) => {
    try {
      const auth = res.locals.auth as AuthenticatedContext;
      const input = res.locals.accountDeletionInput as AccountDeletionInput;
      await profileService.deleteAccount(auth.user.id, input);
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Set-Cookie', buildClearSessionCookie(secureCookies));
      res.status(204).end();
    } catch (error: unknown) {
      next(error);
    }
  };
}
