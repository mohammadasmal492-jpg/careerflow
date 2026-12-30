export const GOAL_STATUSES = ['PLANNED', 'IN_PROGRESS', 'COMPLETED'] as const;
export type GoalStatus = (typeof GOAL_STATUSES)[number];

export const REMINDER_STATES = ['UPCOMING', 'DUE', 'OVERDUE', 'COMPLETED'] as const;
export type ReminderState = (typeof REMINDER_STATES)[number];

export interface SkillRecord {
  readonly id: string;
  readonly name: string;
}

export interface GoalRecord {
  readonly id: string;
  readonly title: string;
  readonly targetDate: string;
  readonly status: GoalStatus;
}

export interface GoalCreateInput {
  readonly title: string;
  readonly targetDate: string;
  readonly status: GoalStatus;
}

export interface GoalPatchInput {
  readonly title?: string;
  readonly targetDate?: string;
  readonly status?: GoalStatus;
}

export interface DocumentRecord {
  readonly id: string;
  readonly displayName: string;
  readonly mediaType: string;
  readonly sizeBytes: number;
  readonly uploadedAt: string;
}

export interface StoredDocumentContent {
  readonly displayName: string;
  readonly mediaType: string;
  readonly content: Buffer;
}

export interface ReminderRecord {
  readonly id: string;
  readonly applicationId: string;
  readonly company: string;
  readonly role: string;
  readonly message: string;
  readonly dueDate: string;
  readonly completedAt: string | null;
  readonly state: ReminderState;
}

export interface ReminderCreateInput {
  readonly message: string;
  readonly dueDate: string;
}

export interface ReminderPatchInput {
  readonly message?: string;
  readonly dueDate?: string;
  readonly completed?: true;
}

export interface ReminderListQuery {
  readonly applicationId?: string;
  readonly state?: ReminderState;
  readonly limit: number;
}

export interface CareerRepository {
  // Skills
  listSkills(userId: string): Promise<SkillRecord[]>;
  createSkill(userId: string, name: string, normalizedName: string): Promise<SkillRecord>;
  updateSkill(
    userId: string,
    skillId: string,
    name: string,
    normalizedName: string,
  ): Promise<SkillRecord | null>;
  deleteSkill(userId: string, skillId: string): Promise<boolean>;

  // Goals
  listGoals(userId: string): Promise<GoalRecord[]>;
  createGoal(userId: string, input: GoalCreateInput): Promise<GoalRecord>;
  updateGoal(userId: string, goalId: string, patch: GoalPatchInput): Promise<GoalRecord | null>;
  deleteGoal(userId: string, goalId: string): Promise<boolean>;

  // Documents
  listDocuments(userId: string): Promise<DocumentRecord[]>;
  createDocument(params: {
    userId: string;
    storageKey: string;
    displayName: string;
    sizeBytes: number;
    content: Buffer;
    now: Date;
  }): Promise<DocumentRecord>;
  getDocumentContent(userId: string, documentId: string): Promise<StoredDocumentContent | null>;
  deleteDocument(userId: string, documentId: string): Promise<boolean>;

  // Reminders
  listReminders(userId: string, query: ReminderListQuery, now: Date): Promise<ReminderRecord[]>;
  createReminder(
    userId: string,
    applicationId: string,
    input: ReminderCreateInput,
    now: Date,
  ): Promise<ReminderRecord | null>;
  updateReminder(
    userId: string,
    notificationId: string,
    patch: ReminderPatchInput,
    now: Date,
  ): Promise<ReminderRecord | null>;
}
