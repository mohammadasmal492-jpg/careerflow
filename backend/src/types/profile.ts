export interface UserProfile {
  readonly id: string;
  readonly name: string | null;
  readonly email: string;
  readonly university: string | null;
  readonly degree: string | null;
  readonly careerInterests: string | null;
  readonly timeZone: string;
}

export interface ProfilePatchInput {
  readonly name?: string | null;
  readonly university?: string | null;
  readonly degree?: string | null;
  readonly careerInterests?: string | null;
  readonly timeZone?: string;
}

export interface EmailChangeRequestInput {
  readonly newEmail: string;
}

export interface EmailChangeConfirmInput {
  readonly token: string;
}

export interface AccountDeletionInput {
  readonly currentPassword: string;
  readonly confirmDeletion: true;
}

export interface EmailChangeDelivery {
  readonly userId: string;
  readonly newEmail: string;
  readonly token: string;
  readonly expiresAt: Date;
}

export type EmailChangeNotifier = (delivery: EmailChangeDelivery) => Promise<void> | void;

export interface CreateEmailChangeTokenInput {
  readonly userId: string;
  readonly newEmailNormalized: string;
  readonly tokenDigest: Uint8Array<ArrayBuffer>;
  readonly createdAt: Date;
  readonly expiresAt: Date;
}

export type ConfirmEmailChangeResult =
  | { readonly status: 'updated'; readonly profile: UserProfile }
  | { readonly status: 'invalid' }
  | { readonly status: 'conflict' };

export interface ProfileRepository {
  findProfileById(userId: string): Promise<UserProfile | null>;
  updateProfile(userId: string, patch: ProfilePatchInput): Promise<UserProfile | null>;
  findPasswordHashById(userId: string): Promise<string | null>;
  replaceEmailChangeToken(input: CreateEmailChangeTokenInput): Promise<void>;
  confirmEmailChange(params: {
    userId: string;
    tokenDigest: Uint8Array<ArrayBuffer>;
    now: Date;
  }): Promise<ConfirmEmailChangeResult>;
  deleteAccount(userId: string, deletedAt: Date): Promise<boolean>;
}
