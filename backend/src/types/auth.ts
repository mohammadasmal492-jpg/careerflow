export interface RegisterInput {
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

export interface UserRepository {
  createUser(emailNormalized: string, passwordHash: string): Promise<CreatedUserRecord>;
}
