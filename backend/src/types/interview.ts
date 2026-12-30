import type { ApplicationStage } from './application.ts';

export interface StatisticsQuery {
  readonly from?: string;
  readonly to?: string;
}

export interface ApplicationStatistics {
  readonly total: number;
  readonly byStage: Readonly<Record<ApplicationStage, number>>;
}

export interface InterviewRecord {
  readonly id: string;
  readonly applicationId: string;
  readonly company: string;
  readonly role: string;
  readonly scheduledAt: string;
  readonly notes: string | null;
  readonly canceledAt: string | null;
}

export interface InterviewCreateInput {
  readonly scheduledAt: string;
  readonly notes: string | null;
}

export interface InterviewPatchInput {
  readonly scheduledAt?: string;
  readonly notes?: string | null;
}

export interface InterviewListQuery {
  readonly from?: string;
  readonly to?: string;
  readonly applicationId?: string;
  readonly limit: number;
}

export interface StatisticsRepository {
  getApplicationStatistics(userId: string, query: StatisticsQuery): Promise<ApplicationStatistics>;
}

export interface InterviewRepository {
  listInterviews(userId: string, query: InterviewListQuery): Promise<InterviewRecord[]>;
  findInterviewById(userId: string, interviewId: string): Promise<InterviewRecord | null>;
  createInterview(
    userId: string,
    applicationId: string,
    input: InterviewCreateInput,
    now: Date,
  ): Promise<InterviewRecord | null>;
  updateInterview(
    userId: string,
    interviewId: string,
    patch: InterviewPatchInput,
  ): Promise<InterviewRecord | null>;
  cancelInterview(userId: string, interviewId: string, now: Date): Promise<boolean>;
}
