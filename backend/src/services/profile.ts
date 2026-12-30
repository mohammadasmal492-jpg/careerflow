import { getDatabaseClient } from '../config/database.ts';
import type {
  AccountDeletionInput,
  ConfirmEmailChangeResult,
  CreateEmailChangeTokenInput,
  EmailChangeConfirmInput,
  EmailChangeNotifier,
  EmailChangeRequestInput,
  ProfilePatchInput,
  ProfileRepository,
  UserProfile,
} from '../types/profile.ts';
import { ApiError } from '../utils/api-error.ts';
import { verifyPassword } from '../utils/password.ts';
import { generateSessionToken, hashSessionToken } from '../utils/session-token.ts';

export const EMAIL_CHANGE_TOKEN_TTL_MS = 30 * 60 * 1000;

export const GENERIC_EMAIL_CHANGE_MESSAGE =
  'If that address can be used, verification instructions have been sent.';

export const noopEmailChangeNotifier: EmailChangeNotifier = () => {
  // Provisional delivery channel: external mail provider will be connected before deployment.
};

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

const profileSelect = {
  id: true,
  name: true,
  emailNormalized: true,
  university: true,
  degree: true,
  careerInterests: true,
  timeZone: true,
} as const;

function toUserProfile(row: {
  id: string;
  name: string | null;
  emailNormalized: string;
  university: string | null;
  degree: string | null;
  careerInterests: string | null;
  timeZone: string;
}): UserProfile {
  return {
    id: row.id,
    name: row.name,
    email: row.emailNormalized,
    university: row.university,
    degree: row.degree,
    careerInterests: row.careerInterests,
    timeZone: row.timeZone,
  };
}

export function createPrismaProfileRepository(): ProfileRepository {
  return {
    async findProfileById(userId: string): Promise<UserProfile | null> {
      const client = getDatabaseClient();
      const row = await client.user.findUnique({ where: { id: userId }, select: profileSelect });
      return row ? toUserProfile(row) : null;
    },

    async updateProfile(userId: string, patch: ProfilePatchInput): Promise<UserProfile | null> {
      const client = getDatabaseClient();
      const row = await client.user.update({
        where: { id: userId },
        data: {
          ...(patch.name !== undefined ? { name: patch.name } : {}),
          ...(patch.university !== undefined ? { university: patch.university } : {}),
          ...(patch.degree !== undefined ? { degree: patch.degree } : {}),
          ...(patch.careerInterests !== undefined
            ? { careerInterests: patch.careerInterests }
            : {}),
          ...(patch.timeZone !== undefined ? { timeZone: patch.timeZone } : {}),
        },
        select: profileSelect,
      });
      return toUserProfile(row);
    },

    async findPasswordHashById(userId: string): Promise<string | null> {
      const client = getDatabaseClient();
      const row = await client.user.findUnique({
        where: { id: userId },
        select: { passwordHash: true },
      });
      return row?.passwordHash ?? null;
    },

    async replaceEmailChangeToken(input: CreateEmailChangeTokenInput): Promise<void> {
      const client = getDatabaseClient();
      await client.$transaction([
        client.emailChangeToken.updateMany({
          where: { userId: input.userId, consumedAt: null, invalidatedAt: null },
          data: { invalidatedAt: input.createdAt },
        }),
        client.emailChangeToken.create({
          data: {
            userId: input.userId,
            newEmailNormalized: input.newEmailNormalized,
            tokenDigest: input.tokenDigest,
            createdAt: input.createdAt,
            expiresAt: input.expiresAt,
          },
        }),
      ]);
    },

    async confirmEmailChange({ userId, tokenDigest, now }): Promise<ConfirmEmailChangeResult> {
      const client = getDatabaseClient();
      try {
        return await client.$transaction(async (tx) => {
          const record = await tx.emailChangeToken.findUnique({
            where: { tokenDigest },
            select: {
              id: true,
              userId: true,
              newEmailNormalized: true,
              expiresAt: true,
              consumedAt: true,
              invalidatedAt: true,
            },
          });

          if (
            !record ||
            record.userId !== userId ||
            record.consumedAt !== null ||
            record.invalidatedAt !== null ||
            record.expiresAt.getTime() <= now.getTime()
          ) {
            return { status: 'invalid' };
          }

          const occupied = await tx.user.findUnique({
            where: { emailNormalized: record.newEmailNormalized },
            select: { id: true },
          });
          if (occupied && occupied.id !== userId) {
            return { status: 'conflict' };
          }

          const consumed = await tx.emailChangeToken.updateMany({
            where: {
              id: record.id,
              userId,
              consumedAt: null,
              invalidatedAt: null,
              expiresAt: { gt: now },
            },
            data: { consumedAt: now },
          });
          if (consumed.count !== 1) return { status: 'invalid' };

          const updated = await tx.user.update({
            where: { id: userId },
            data: { emailNormalized: record.newEmailNormalized },
            select: profileSelect,
          });

          return { status: 'updated', profile: toUserProfile(updated) };
        });
      } catch (error: unknown) {
        if (isUniqueConstraintError(error)) {
          return { status: 'conflict' };
        }
        throw error;
      }
    },

    async deleteAccount(userId: string, deletedAt: Date): Promise<boolean> {
      const client = getDatabaseClient();
      return client.$transaction(async (tx) => {
        await tx.session.updateMany({
          where: { userId, revokedAt: null },
          data: { revokedAt: deletedAt },
        });
        const deleted = await tx.user.deleteMany({ where: { id: userId } });
        return deleted.count === 1;
      });
    },
  };
}

export interface ProfileService {
  getProfile(userId: string): Promise<UserProfile>;
  updateProfile(userId: string, patch: ProfilePatchInput): Promise<UserProfile>;
  requestEmailChange(userId: string, input: EmailChangeRequestInput): Promise<{ message: string }>;
  confirmEmailChange(userId: string, input: EmailChangeConfirmInput): Promise<UserProfile>;
  deleteAccount(userId: string, input: AccountDeletionInput): Promise<void>;
}

export function createProfileService(
  repository: ProfileRepository,
  notifier: EmailChangeNotifier = noopEmailChangeNotifier,
  now: () => Date = () => new Date(),
): ProfileService {
  return {
    async getProfile(userId: string): Promise<UserProfile> {
      const profile = await repository.findProfileById(userId);
      if (!profile) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested resource was not found.');
      }
      return profile;
    },

    async updateProfile(userId: string, patch: ProfilePatchInput): Promise<UserProfile> {
      const updated = await repository.updateProfile(userId, patch);
      if (!updated) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested resource was not found.');
      }
      return updated;
    },

    async requestEmailChange(userId: string, input: EmailChangeRequestInput) {
      const issuedAt = now();
      const expiresAt = new Date(issuedAt.getTime() + EMAIL_CHANGE_TOKEN_TTL_MS);
      const token = generateSessionToken();
      const tokenDigest = hashSessionToken(token);

      await repository.replaceEmailChangeToken({
        userId,
        newEmailNormalized: input.newEmail,
        tokenDigest,
        createdAt: issuedAt,
        expiresAt,
      });

      await notifier({
        userId,
        newEmail: input.newEmail,
        token,
        expiresAt,
      });

      return { message: GENERIC_EMAIL_CHANGE_MESSAGE };
    },

    async confirmEmailChange(userId: string, input: EmailChangeConfirmInput): Promise<UserProfile> {
      const tokenDigest = hashSessionToken(input.token);
      const result = await repository.confirmEmailChange({
        userId,
        tokenDigest,
        now: now(),
      });

      if (result.status === 'conflict') {
        throw new ApiError(409, 'CONFLICT', 'This email address is already in use.');
      }
      if (result.status === 'invalid') {
        throw new ApiError(
          422,
          'VALIDATION_FAILED',
          'This email verification token is invalid or has expired.',
        );
      }

      return result.profile;
    },

    async deleteAccount(userId: string, input: AccountDeletionInput): Promise<void> {
      const passwordHash = await repository.findPasswordHashById(userId);
      if (!passwordHash || !(await verifyPassword(input.currentPassword, passwordHash))) {
        throw new ApiError(401, 'INVALID_CREDENTIALS', 'Current password is incorrect.');
      }

      const deleted = await repository.deleteAccount(userId, now());
      if (!deleted) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested resource was not found.');
      }
    },
  };
}
