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
  id: string;
  company: string;
  role: string;
  appliedDate: string | null;
  opportunityUrl: string | null;
  notes: string | null;
  stage: ApplicationStage;
  createdAt: string;
  updatedAt: string;
}

export interface StageEventRecord {
  id: string;
  fromStage: ApplicationStage | null;
  toStage: ApplicationStage;
  changedAt: string;
}

export const STAGE_LABELS: Record<ApplicationStage, string> = {
  SAVED: 'Saved',
  APPLIED: 'Applied',
  SHORTLISTED: 'Shortlisted',
  INTERVIEW_SCHEDULED: 'Interview Scheduled',
  OFFER_RECEIVED: 'Offer Received',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
};

export const STAGE_BADGE_CLASSES: Record<ApplicationStage, string> = {
  SAVED: 'bg-background text-heading border border-border',
  APPLIED: 'bg-primary-soft text-primary',
  SHORTLISTED: 'bg-warning-bg text-warning-text',
  INTERVIEW_SCHEDULED: 'bg-success-bg text-success-text',
  OFFER_RECEIVED: 'bg-success-bg text-success-text',
  REJECTED: 'bg-[#FEE2E2] text-[#991B1B]',
  WITHDRAWN: 'bg-background text-secondary border border-border',
};
