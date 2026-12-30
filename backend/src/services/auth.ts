import { getDatabaseClient } from '../config/database.ts';
import type {
  CreatedUserRecord,
  RegisterInput,
  RegisteredAccountResponse,
  UserRepository,
} from '../types/auth.ts';
import { ApiError } from '../utils/api-error.ts';
import { hashPassword } from '../utils/password.ts';

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

export function createPrismaUserRepository(): UserRepository {
  return {
    async createUser(emailNormalized: string, passwordHash: string): Promise<CreatedUserRecord> {
      const client = getDatabaseClient();
      try {
        return await client.user.create({
          data: { emailNormalized, passwordHash },
          select: { id: true, emailNormalized: true },
        });
      } catch (error: unknown) {
        if (isUniqueConstraintError(error)) {
          throw new ApiError(409, 'CONFLICT', 'An account with this email already exists.');
        }
        throw error;
      }
    },
  };
}

export async function registerUser(
  input: RegisterInput,
  repository: UserRepository,
): Promise<RegisteredAccountResponse> {
  const passwordHash = await hashPassword(input.password);
  const created = await repository.createUser(input.email, passwordHash);

  return {
    id: created.id,
    email: created.emailNormalized,
    message: 'Account created. You can now sign in.',
  };
}
