export interface SessionUser {
  readonly id: string;
  readonly name: string | null;
  readonly email: string;
}

export interface SessionView {
  readonly user: SessionUser;
  readonly csrfToken: string;
  readonly absoluteExpiresAt: string;
}

export interface SessionRecord {
  readonly id: string;
  readonly userId: string;
  readonly tokenDigest: Uint8Array;
  readonly createdAt: Date;
  readonly lastSeenAt: Date;
  readonly expiresAt: Date;
  readonly revokedAt: Date | null;
  readonly user: SessionUser;
}

export interface CreateSessionInput {
  readonly userId: string;
  readonly tokenDigest: Uint8Array<ArrayBuffer>;
  readonly createdAt: Date;
  readonly lastSeenAt: Date;
  readonly expiresAt: Date;
}

export interface SessionRepository {
  createSession(input: CreateSessionInput): Promise<{ id: string }>;
  findSessionByTokenDigest(tokenDigest: Uint8Array<ArrayBuffer>): Promise<SessionRecord | null>;
  touchSession(sessionId: string, lastSeenAt: Date): Promise<void>;
  revokeSession(sessionId: string, revokedAt: Date): Promise<void>;
  revokeAllUserSessions(userId: string, revokedAt: Date): Promise<void>;
}

export interface AuthenticatedContext {
  readonly sessionId: string;
  readonly user: SessionUser;
  readonly csrfToken: string;
  readonly absoluteExpiresAt: string;
}
