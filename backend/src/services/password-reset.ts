import { getDatabaseClient } from '../config/database.ts';
import type { UserRepository } from '../types/auth.ts';
import type {
  CreateResetTokenInput,
  PasswordResetConfirmInput,
  PasswordResetNotifier,
  PasswordResetRepository,
  PasswordResetRequestInput,
} from '../types/password-reset.ts';
import { ApiError } from '../utils/api-error.ts';
import { hashPassword } from '../utils/password.ts';
import { generateSessionToken, hashSessionToken } from '../utils/session-token.ts';

export const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

export const GENERIC_RESET_REQUEST_MESSAGE =
  'If an account matches that email, password reset instructions have been sent.';

const INVALID_RESET_TOKEN_MESSAGE = 'This password reset link is invalid or has expired.';

export const noopResetNotifier: PasswordResetNotifier = () => {
  // Provisional delivery channel: external mail provider will be connected before deployment.
};

export function createPrismaPasswordResetRepository(): PasswordResetRepository {
  return {
    async replaceUserResetToken(input: CreateResetTokenInput): Promise<void> {
      const client = getDatabaseClient();
      await client.$transaction([
        client.passwordResetToken.updateMany({
          where: { userId: input.userId, consumedAt: null, invalidatedAt: null },
          data: { invalidatedAt: input.createdAt },
        }),
        client.passwordResetToken.create({
          data: {
            userId: input.userId,
            tokenDigest: input.tokenDigest,
            createdAt: input.createdAt,
            expiresAt: input.expiresAt,
          },
        }),
      ]);
    },

    async consumeResetTokenAndUpdatePassword({
      tokenDigest,
      newPasswordHash,
      now,
    }): Promise<boolean> {
      const client = getDatabaseClient();
      return client.$transaction(async (tx) => {
        const record = await tx.passwordResetToken.findUnique({
          where: { tokenDigest },
          select: {
            id: true,
            userId: true,
            expiresAt: true,
            consumedAt: true,
            invalidatedAt: true,
          },
        });

        if (
          !record ||
          record.consumedAt !== null ||
          record.invalidatedAt !== null ||
          record.expiresAt.getTime() <= now.getTime()
        ) {
          return false;
        }

        const consumed = await tx.passwordResetToken.updateMany({
          where: {
            id: record.id,
            consumedAt: null,
            invalidatedAt: null,
            expiresAt: { gt: now },
          },
          data: { consumedAt: now },
        });
        if (consumed.count !== 1) return false;

        await tx.passwordResetToken.updateMany({
          where: {
            userId: record.userId,
            id: { not: record.id },
            consumedAt: null,
            invalidatedAt: null,
          },
          data: { invalidatedAt: now },
        });

        await tx.user.update({
          where: { id: record.userId },
          data: { passwordHash: newPasswordHash },
        });

        await tx.session.updateMany({
          where: { userId: record.userId, revokedAt: null },
          data: { revokedAt: now },
        });

        return true;
      });
    },
  };
}

export interface PasswordResetService {
  requestReset(input: PasswordResetRequestInput): Promise<{ message: string }>;
  confirmReset(input: PasswordResetConfirmInput): Promise<void>;
}

export function createPasswordResetService(
  userRepository: UserRepository,
  resetRepository: PasswordResetRepository,
  notifier: PasswordResetNotifier = noopResetNotifier,
  now: () => Date = () => new Date(),
): PasswordResetService {
  return {
    async requestReset(input: PasswordResetRequestInput) {
      const user = await userRepository.findUserByEmail(input.email);
      if (user) {
        const issuedAt = now();
        const expiresAt = new Date(issuedAt.getTime() + RESET_TOKEN_TTL_MS);
        const token = generateSessionToken();
        const tokenDigest = hashSessionToken(token);

        await resetRepository.replaceUserResetToken({
          userId: user.id,
          tokenDigest,
          createdAt: issuedAt,
          expiresAt,
        });

        await notifier({
          email: user.emailNormalized,
          token,
          expiresAt,
        });
      }

      return { message: GENERIC_RESET_REQUEST_MESSAGE };
    },

    async confirmReset(input: PasswordResetConfirmInput) {
      const tokenDigest = hashSessionToken(input.token);
      const newPasswordHash = await hashPassword(input.newPassword);
      const succeeded = await resetRepository.consumeResetTokenAndUpdatePassword({
        tokenDigest,
        newPasswordHash,
        now: now(),
      });

      if (!succeeded) {
        throw new ApiError(422, 'VALIDATION_FAILED', INVALID_RESET_TOKEN_MESSAGE);
      }
    },
  };
}
