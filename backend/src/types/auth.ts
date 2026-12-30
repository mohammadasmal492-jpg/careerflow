export interface RegisterInput {
  readonly email: string;
  readonly password: string;
}

export interface LoginInput {
  readonly email: string;
  readonly password: string;
}

export interface RegisteredAccountResponse {
  readonly id: string;
  readonly email: string;
  readonly message: string;
}

export interface CreatedUserRecord {
  readonly id: string;
  readonly emailNormalized: string;
}

export interface AuthUserRecord {
  readonly id: string;
  readonly emailNormalized: string;
  readonly passwordHash: string;
  readonly name: string | null;
}

export interface UserRepository {
  createUser(emailNormalized: string, passwordHash: string): Promise<CreatedUserRecord>;
  findUserByEmail(emailNormalized: string): Promise<AuthUserRecord | null>;
}
