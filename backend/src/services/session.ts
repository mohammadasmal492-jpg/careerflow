import { getDatabaseClient } from '../config/database.ts';
import type {
  AuthenticatedContext,
  CreateSessionInput,
  SessionRecord,
  SessionRepository,
  SessionUser,
  SessionView,
} from '../types/session.ts';
import { ApiError } from '../utils/api-error.ts';
import {
  ABSOLUTE_SESSION_MS,
  IDLE_SESSION_MS,
  deriveCsrfToken,
  generateSessionToken,
  hashSessionToken,
} from '../utils/session-token.ts';

export function createPrismaSessionRepository(): SessionRepository {
  return {
    async createSession(input: CreateSessionInput): Promise<{ id: string }> {
      const client = getDatabaseClient();
      return client.session.create({
        data: {
          userId: input.userId,
          tokenDigest: input.tokenDigest,
          createdAt: input.createdAt,
          lastSeenAt: input.lastSeenAt,
          expiresAt: input.expiresAt,
        },
        select: { id: true },
      });
    },

    async findSessionByTokenDigest(
      tokenDigest: Uint8Array<ArrayBuffer>,
    ): Promise<SessionRecord | null> {
      const client = getDatabaseClient();
      const row = await client.session.findUnique({
        where: { tokenDigest },
        select: {
          id: true,
          userId: true,
          tokenDigest: true,
          createdAt: true,
          lastSeenAt: true,
          expiresAt: true,
          revokedAt: true,
          user: {
            select: {
              id: true,
              name: true,
              emailNormalized: true,
            },
          },
        },
      });

      if (!row) return null;

      return {
        id: row.id,
        userId: row.userId,
        tokenDigest: row.tokenDigest,
        createdAt: row.createdAt,
        lastSeenAt: row.lastSeenAt,
        expiresAt: row.expiresAt,
        revokedAt: row.revokedAt,
        user: {
          id: row.user.id,
          name: row.user.name,
          email: row.user.emailNormalized,
        },
      };
    },

    async touchSession(sessionId: string, lastSeenAt: Date): Promise<void> {
      const client = getDatabaseClient();
      await client.session.update({
        where: { id: sessionId },
        data: { lastSeenAt },
      });
    },

    async revokeSession(sessionId: string, revokedAt: Date): Promise<void> {
      const client = getDatabaseClient();
      await client.session.update({
        where: { id: sessionId },
        data: { revokedAt },
      });
    },

    async revokeAllUserSessions(userId: string, revokedAt: Date): Promise<void> {
      const client = getDatabaseClient();
      await client.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt },
      });
    },
  };
}

export interface SessionService {
  issueSession(user: SessionUser): Promise<{ rawToken: string; sessionView: SessionView }>;
  validateSession(rawToken: string | undefined): Promise<AuthenticatedContext>;
  revokeSession(sessionId: string): Promise<void>;
  revokeAllUserSessions(userId: string): Promise<void>;
}

export function createSessionService(
  repository: SessionRepository,
  now: () => Date = () => new Date(),
): SessionService {
  return {
    async issueSession(user: SessionUser) {
      const issuedAt = now();
      const expiresAt = new Date(issuedAt.getTime() + ABSOLUTE_SESSION_MS);
      const rawToken = generateSessionToken();
      const tokenDigest = hashSessionToken(rawToken);

      const { id } = await repository.createSession({
        userId: user.id,
        tokenDigest,
        createdAt: issuedAt,
        lastSeenAt: issuedAt,
        expiresAt,
      });

      return {
        rawToken,
        sessionView: {
          user,
          csrfToken: deriveCsrfToken(id, tokenDigest),
          absoluteExpiresAt: expiresAt.toISOString(),
        },
      };
    },

    async validateSession(rawToken: string | undefined): Promise<AuthenticatedContext> {
      if (!rawToken) {
        throw new ApiError(401, 'AUTH_REQUIRED', 'Sign in to access this resource.');
      }

      const tokenDigest = hashSessionToken(rawToken);
      const record = await repository.findSessionByTokenDigest(tokenDigest);
      if (!record || record.revokedAt !== null) {
        throw new ApiError(401, 'AUTH_REQUIRED', 'Your session has ended. Please sign in again.');
      }

      const currentTime = now();
      const isAbsoluteExpired = currentTime.getTime() >= record.expiresAt.getTime();
      const isIdleExpired = currentTime.getTime() - record.lastSeenAt.getTime() >= IDLE_SESSION_MS;

      if (isAbsoluteExpired || isIdleExpired) {
        await repository.revokeSession(record.id, currentTime);
        throw new ApiError(401, 'AUTH_REQUIRED', 'Your session has expired. Please sign in again.');
      }

      await repository.touchSession(record.id, currentTime);

      return {
        sessionId: record.id,
        user: record.user,
        csrfToken: deriveCsrfToken(record.id, record.tokenDigest),
        absoluteExpiresAt: record.expiresAt.toISOString(),
      };
    },

    async revokeSession(sessionId: string): Promise<void> {
      await repository.revokeSession(sessionId, now());
    },

    async revokeAllUserSessions(userId: string): Promise<void> {
      await repository.revokeAllUserSessions(userId, now());
    },
  };
}
