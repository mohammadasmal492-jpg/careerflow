import { getDatabaseClient } from '../config/database.ts';
import type {
  AuthUserRecord,
  CreatedUserRecord,
  LoginInput,
  RegisterInput,
  RegisteredAccountResponse,
  UserRepository,
} from '../types/auth.ts';
import type { SessionView } from '../types/session.ts';
import { ApiError } from '../utils/api-error.ts';
import { hashPassword, verifyPassword } from '../utils/password.ts';
import type { SessionService } from './session.ts';

// Precomputed valid scrypt hash used to equalize work when a login email does not exist.
const DUMMY_PASSWORD_HASH =
  'scrypt$16384$8$1$00112233445566778899aabbccddeeff$00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000';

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

    async findUserByEmail(emailNormalized: string): Promise<AuthUserRecord | null> {
      const client = getDatabaseClient();
      return client.user.findUnique({
        where: { emailNormalized },
        select: { id: true, emailNormalized: true, passwordHash: true, name: true },
      });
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

export async function loginUser(
  input: LoginInput,
  userRepository: UserRepository,
  sessionService: SessionService,
): Promise<{ rawToken: string; sessionView: SessionView }> {
  const user = await userRepository.findUserByEmail(input.email);
  const passwordValid = await verifyPassword(
    input.password,
    user ? user.passwordHash : DUMMY_PASSWORD_HASH,
  );

  if (!user || !passwordValid) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  return sessionService.issueSession({
    id: user.id,
    name: user.name,
    email: user.emailNormalized,
  });
}
