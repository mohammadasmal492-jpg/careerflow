export const APPLICATION_STAGES = [
  'SAVED',
  'APPLIED',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'OFFER_RECEIVED',
  'REJECTED',
  'WITHDRAWN',
] as const;

export type ApplicationStage = (typeof APPLICATION_STAGES)[number];

export interface ApplicationRecord {
  readonly id: string;
  readonly company: string;
  readonly role: string;
  readonly appliedDate: string | null;
  readonly opportunityUrl: string | null;
  readonly notes: string | null;
  readonly stage: ApplicationStage;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface StageEventRecord {
  readonly id: string;
  readonly fromStage: ApplicationStage | null;
  readonly toStage: ApplicationStage;
  readonly changedAt: string;
}

export interface ApplicationCreateInput {
  readonly company: string;
  readonly role: string;
  readonly appliedDate: string | null;
  readonly opportunityUrl: string | null;
  readonly notes: string | null;
  readonly stage: ApplicationStage;
}

export interface ApplicationPatchInput {
  readonly company?: string;
  readonly role?: string;
  readonly appliedDate?: string | null;
  readonly opportunityUrl?: string | null;
  readonly notes?: string | null;
}

export interface ApplicationStageUpdateInput {
  readonly stage: ApplicationStage;
  readonly appliedDate?: string;
}

export interface ApplicationListQuery {
  readonly q?: string;
  readonly stage?: ApplicationStage;
  readonly limit: number;
}

export interface ApplicationRepository {
  listApplications(userId: string, query: ApplicationListQuery): Promise<ApplicationRecord[]>;
  findApplicationById(userId: string, applicationId: string): Promise<ApplicationRecord | null>;
  createApplication(
    userId: string,
    input: ApplicationCreateInput,
    now: Date,
  ): Promise<ApplicationRecord>;
  updateApplication(
    userId: string,
    applicationId: string,
    patch: ApplicationPatchInput,
  ): Promise<ApplicationRecord | null>;
  deleteApplication(userId: string, applicationId: string): Promise<boolean>;
  updateApplicationStage(
    userId: string,
    applicationId: string,
    input: ApplicationStageUpdateInput,
    now: Date,
  ): Promise<ApplicationRecord | null>;
  listStageHistory(
    userId: string,
    applicationId: string,
    limit: number,
  ): Promise<StageEventRecord[] | null>;
}
