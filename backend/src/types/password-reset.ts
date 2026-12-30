export interface PasswordResetRequestInput {
  readonly email: string;
}

export interface PasswordResetConfirmInput {
  readonly token: string;
  readonly newPassword: string;
}

export interface PasswordResetDelivery {
  readonly email: string;
  readonly token: string;
  readonly expiresAt: Date;
}

export type PasswordResetNotifier = (delivery: PasswordResetDelivery) => Promise<void> | void;

export interface CreateResetTokenInput {
  readonly userId: string;
  readonly tokenDigest: Uint8Array<ArrayBuffer>;
  readonly createdAt: Date;
  readonly expiresAt: Date;
}

export interface PasswordResetRepository {
  replaceUserResetToken(input: CreateResetTokenInput): Promise<void>;
  consumeResetTokenAndUpdatePassword(params: {
    tokenDigest: Uint8Array<ArrayBuffer>;
    newPasswordHash: string;
    now: Date;
  }): Promise<boolean>;
}
