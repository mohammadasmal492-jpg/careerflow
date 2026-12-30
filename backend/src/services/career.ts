import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { getDatabaseClient } from '../config/database.ts';
import type {
  CareerRepository,
  DocumentRecord,
  GoalCreateInput,
  GoalPatchInput,
  GoalRecord,
  ReminderCreateInput,
  ReminderListQuery,
  ReminderPatchInput,
  ReminderRecord,
  ReminderState,
  SkillRecord,
  StoredDocumentContent,
} from '../types/career.ts';
import { ApiError } from '../utils/api-error.ts';
import {
  MAX_PDF_BYTES,
  hasPdfMagicBytes,
  normalizeSkillName,
  sanitizeDisplayName,
} from '../validators/career.ts';

const PRIVATE_STORAGE_DIR =
  process.env.VERCEL === '1'
    ? path.resolve('/tmp', 'careerflow-private-cvs')
    : path.resolve(process.cwd(), 'storage', 'private-cvs');

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

export function getEffectiveLocalDate(now: Date, timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);
    const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
    const month = parts.find((p) => p.type === 'month')?.value ?? '01';
    const day = parts.find((p) => p.type === 'day')?.value ?? '01';
    return `${year}-${month}-${day}`;
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

export function deriveReminderState(
  dueDate: string,
  completedAt: Date | null,
  effectiveLocalDate: string,
): ReminderState {
  if (completedAt !== null) return 'COMPLETED';
  if (dueDate < effectiveLocalDate) return 'OVERDUE';
  if (dueDate === effectiveLocalDate) return 'DUE';
  return 'UPCOMING';
}

export function createPrismaCareerRepository(
  storageDir: string = PRIVATE_STORAGE_DIR,
): CareerRepository {
  return {
    async listSkills(userId: string): Promise<SkillRecord[]> {
      const client = getDatabaseClient();
      return client.skill.findMany({
        where: { userId },
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        select: { id: true, name: true },
      });
    },

    async createSkill(userId: string, name: string, normalizedName: string): Promise<SkillRecord> {
      const client = getDatabaseClient();
      try {
        return await client.skill.create({
          data: { userId, name, normalizedName },
          select: { id: true, name: true },
        });
      } catch (error: unknown) {
        if (isUniqueConstraintError(error)) {
          throw new ApiError(409, 'CONFLICT', 'This skill is already in your profile.');
        }
        throw error;
      }
    },

    async updateSkill(
      userId: string,
      skillId: string,
      name: string,
      normalizedName: string,
    ): Promise<SkillRecord | null> {
      const client = getDatabaseClient();
      const existing = await client.skill.findFirst({ where: { id: skillId, userId } });
      if (!existing) return null;
      try {
        return await client.skill.update({
          where: { id: existing.id },
          data: { name, normalizedName },
          select: { id: true, name: true },
        });
      } catch (error: unknown) {
        if (isUniqueConstraintError(error)) {
          throw new ApiError(409, 'CONFLICT', 'This skill is already in your profile.');
        }
        throw error;
      }
    },

    async deleteSkill(userId: string, skillId: string): Promise<boolean> {
      const client = getDatabaseClient();
      const res = await client.skill.deleteMany({ where: { id: skillId, userId } });
      return res.count === 1;
    },

    async listGoals(userId: string): Promise<GoalRecord[]> {
      const client = getDatabaseClient();
      const rows = await client.careerGoal.findMany({
        where: { userId },
        orderBy: [{ targetDate: 'asc' }, { id: 'asc' }],
        select: { id: true, title: true, targetDate: true, status: true },
      });
      return rows.map((row) => ({
        id: row.id,
        title: row.title,
        targetDate: row.targetDate.toISOString().slice(0, 10),
        status: row.status,
      }));
    },

    async createGoal(userId: string, input: GoalCreateInput): Promise<GoalRecord> {
      const client = getDatabaseClient();
      const row = await client.careerGoal.create({
        data: {
          userId,
          title: input.title,
          targetDate: new Date(`${input.targetDate}T00:00:00.000Z`),
          status: input.status,
        },
        select: { id: true, title: true, targetDate: true, status: true },
      });
      return {
        id: row.id,
        title: row.title,
        targetDate: row.targetDate.toISOString().slice(0, 10),
        status: row.status,
      };
    },

    async updateGoal(
      userId: string,
      goalId: string,
      patch: GoalPatchInput,
    ): Promise<GoalRecord | null> {
      const client = getDatabaseClient();
      const existing = await client.careerGoal.findFirst({ where: { id: goalId, userId } });
      if (!existing) return null;

      const row = await client.careerGoal.update({
        where: { id: existing.id },
        data: {
          ...(patch.title !== undefined ? { title: patch.title } : {}),
          ...(patch.targetDate !== undefined
            ? { targetDate: new Date(`${patch.targetDate}T00:00:00.000Z`) }
            : {}),
          ...(patch.status !== undefined ? { status: patch.status } : {}),
        },
        select: { id: true, title: true, targetDate: true, status: true },
      });
      return {
        id: row.id,
        title: row.title,
        targetDate: row.targetDate.toISOString().slice(0, 10),
        status: row.status,
      };
    },

    async deleteGoal(userId: string, goalId: string): Promise<boolean> {
      const client = getDatabaseClient();
      const res = await client.careerGoal.deleteMany({ where: { id: goalId, userId } });
      return res.count === 1;
    },

    async listDocuments(userId: string): Promise<DocumentRecord[]> {
      const client = getDatabaseClient();
      const rows = await client.document.findMany({
        where: { userId, state: 'ACTIVE' },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        select: { id: true, displayName: true, mediaType: true, sizeBytes: true, uploadedAt: true },
      });
      return rows.map((row) => ({
        id: row.id,
        displayName: row.displayName,
        mediaType: row.mediaType,
        sizeBytes: row.sizeBytes,
        uploadedAt: (row.uploadedAt ?? new Date()).toISOString(),
      }));
    },

    async createDocument({
      userId,
      storageKey,
      displayName,
      sizeBytes,
      content,
      now,
    }): Promise<DocumentRecord> {
      const client = getDatabaseClient();
      await mkdir(storageDir, { recursive: true });
      const filePath = path.join(storageDir, storageKey);
      await writeFile(filePath, content);

      const row = await client.document.create({
        data: {
          userId,
          storageKey,
          displayName,
          mediaType: 'application/pdf',
          sizeBytes,
          state: 'ACTIVE',
          uploadDeadlineAt: now,
          createdAt: now,
          uploadedAt: now,
        },
        select: { id: true, displayName: true, mediaType: true, sizeBytes: true, uploadedAt: true },
      });

      return {
        id: row.id,
        displayName: row.displayName,
        mediaType: row.mediaType,
        sizeBytes: row.sizeBytes,
        uploadedAt: (row.uploadedAt ?? now).toISOString(),
      };
    },

    async getDocumentContent(
      userId: string,
      documentId: string,
    ): Promise<StoredDocumentContent | null> {
      const client = getDatabaseClient();
      const row = await client.document.findFirst({
        where: { id: documentId, userId, state: 'ACTIVE' },
        select: { storageKey: true, displayName: true, mediaType: true },
      });
      if (!row) return null;

      const filePath = path.join(storageDir, row.storageKey);
      const content = await readFile(filePath);
      return { displayName: row.displayName, mediaType: row.mediaType, content };
    },

    async deleteDocument(userId: string, documentId: string): Promise<boolean> {
      const client = getDatabaseClient();
      const row = await client.document.findFirst({
        where: { id: documentId, userId },
        select: { id: true, storageKey: true },
      });
      if (!row) return false;

      await client.document.delete({ where: { id: row.id } });
      await rm(path.join(storageDir, row.storageKey), { force: true });
      return true;
    },

    async listReminders(
      userId: string,
      query: ReminderListQuery,
      now: Date,
    ): Promise<ReminderRecord[]> {
      const client = getDatabaseClient();
      const user = await client.user.findUnique({
        where: { id: userId },
        select: { timeZone: true },
      });
      const effectiveLocalDate = getEffectiveLocalDate(now, user?.timeZone ?? 'Asia/Colombo');

      const rows = await client.notification.findMany({
        where: {
          application: { userId },
          ...(query.applicationId ? { applicationId: query.applicationId } : {}),
        },
        include: {
          application: { select: { company: true, role: true } },
        },
        orderBy: [{ dueDate: 'asc' }, { id: 'asc' }],
      });

      const mapped: ReminderRecord[] = rows.map((row) => {
        const dueDate = row.dueDate.toISOString().slice(0, 10);
        return {
          id: row.id,
          applicationId: row.applicationId,
          company: row.application.company,
          role: row.application.role,
          message: row.message,
          dueDate,
          completedAt: row.completedAt ? row.completedAt.toISOString() : null,
          state: deriveReminderState(dueDate, row.completedAt, effectiveLocalDate),
        };
      });

      const filtered = query.state
        ? mapped.filter((item) => item.state === query.state)
        : mapped.filter((item) => item.state !== 'COMPLETED');

      return filtered.slice(0, query.limit);
    },

    async createReminder(
      userId: string,
      applicationId: string,
      input: ReminderCreateInput,
      now: Date,
    ): Promise<ReminderRecord | null> {
      const client = getDatabaseClient();
      const owned = await client.application.findFirst({
        where: { id: applicationId, userId },
        select: { id: true, company: true, role: true, user: { select: { timeZone: true } } },
      });
      if (!owned) return null;

      const row = await client.notification.create({
        data: {
          applicationId: owned.id,
          message: input.message,
          dueDate: new Date(`${input.dueDate}T00:00:00.000Z`),
          createdAt: now,
          updatedAt: now,
        },
      });

      const effectiveLocalDate = getEffectiveLocalDate(now, owned.user.timeZone);
      return {
        id: row.id,
        applicationId: row.applicationId,
        company: owned.company,
        role: owned.role,
        message: row.message,
        dueDate: input.dueDate,
        completedAt: null,
        state: deriveReminderState(input.dueDate, null, effectiveLocalDate),
      };
    },

    async updateReminder(
      userId: string,
      notificationId: string,
      patch: ReminderPatchInput,
      now: Date,
    ): Promise<ReminderRecord | null> {
      const client = getDatabaseClient();
      const existing = await client.notification.findFirst({
        where: { id: notificationId, application: { userId } },
        include: {
          application: {
            select: { company: true, role: true, user: { select: { timeZone: true } } },
          },
        },
      });
      if (!existing) return null;

      const nextCompletedAt =
        patch.completed === true ? (existing.completedAt ?? now) : existing.completedAt;

      const updated = await client.notification.update({
        where: { id: existing.id },
        data: {
          ...(patch.message !== undefined ? { message: patch.message } : {}),
          ...(patch.dueDate !== undefined
            ? { dueDate: new Date(`${patch.dueDate}T00:00:00.000Z`) }
            : {}),
          ...(patch.completed === true && existing.completedAt === null
            ? { completedAt: nextCompletedAt }
            : {}),
        },
      });

      const dueDate = updated.dueDate.toISOString().slice(0, 10);
      const effectiveLocalDate = getEffectiveLocalDate(now, existing.application.user.timeZone);
      return {
        id: updated.id,
        applicationId: updated.applicationId,
        company: existing.application.company,
        role: existing.application.role,
        message: updated.message,
        dueDate,
        completedAt: updated.completedAt ? updated.completedAt.toISOString() : null,
        state: deriveReminderState(dueDate, updated.completedAt, effectiveLocalDate),
      };
    },
  };
}

export interface CareerService {
  listSkills(userId: string): Promise<SkillRecord[]>;
  createSkill(userId: string, name: string): Promise<SkillRecord>;
  updateSkill(userId: string, skillId: string, name: string): Promise<SkillRecord>;
  deleteSkill(userId: string, skillId: string): Promise<void>;

  listGoals(userId: string): Promise<GoalRecord[]>;
  createGoal(userId: string, input: GoalCreateInput): Promise<GoalRecord>;
  updateGoal(userId: string, goalId: string, patch: GoalPatchInput): Promise<GoalRecord>;
  deleteGoal(userId: string, goalId: string): Promise<void>;

  listDocuments(userId: string): Promise<DocumentRecord[]>;
  uploadDocument(
    userId: string,
    params: { filename: string; content: Buffer },
  ): Promise<DocumentRecord>;
  downloadDocument(userId: string, documentId: string): Promise<StoredDocumentContent>;
  deleteDocument(userId: string, documentId: string): Promise<void>;

  listReminders(userId: string, query: ReminderListQuery): Promise<ReminderRecord[]>;
  createReminder(
    userId: string,
    applicationId: string,
    input: ReminderCreateInput,
  ): Promise<ReminderRecord>;
  updateReminder(
    userId: string,
    notificationId: string,
    patch: ReminderPatchInput,
  ): Promise<ReminderRecord>;
}

export function createCareerService(
  repository: CareerRepository,
  now: () => Date = () => new Date(),
): CareerService {
  return {
    listSkills(userId) {
      return repository.listSkills(userId);
    },

    createSkill(userId, name) {
      return repository.createSkill(userId, name, normalizeSkillName(name));
    },

    async updateSkill(userId, skillId, name) {
      const updated = await repository.updateSkill(userId, skillId, name, normalizeSkillName(name));
      if (!updated) throw new ApiError(404, 'NOT_FOUND', 'The requested skill was not found.');
      return updated;
    },

    async deleteSkill(userId, skillId) {
      const ok = await repository.deleteSkill(userId, skillId);
      if (!ok) throw new ApiError(404, 'NOT_FOUND', 'The requested skill was not found.');
    },

    listGoals(userId) {
      return repository.listGoals(userId);
    },

    createGoal(userId, input) {
      return repository.createGoal(userId, input);
    },

    async updateGoal(userId, goalId, patch) {
      const updated = await repository.updateGoal(userId, goalId, patch);
      if (!updated) throw new ApiError(404, 'NOT_FOUND', 'The requested goal was not found.');
      return updated;
    },

    async deleteGoal(userId, goalId) {
      const ok = await repository.deleteGoal(userId, goalId);
      if (!ok) throw new ApiError(404, 'NOT_FOUND', 'The requested goal was not found.');
    },

    listDocuments(userId) {
      return repository.listDocuments(userId);
    },

    async uploadDocument(userId, { filename, content }) {
      if (content.length === 0) {
        throw new ApiError(422, 'VALIDATION_FAILED', 'Uploaded PDF file cannot be empty.');
      }
      if (content.length > MAX_PDF_BYTES) {
        throw new ApiError(
          413,
          'PAYLOAD_TOO_LARGE',
          'PDF files must be 5 MB (5,000,000 bytes) or smaller.',
        );
      }
      if (!hasPdfMagicBytes(content)) {
        throw new ApiError(422, 'VALIDATION_FAILED', 'Only valid PDF files are accepted.');
      }

      const displayName = sanitizeDisplayName(filename);
      const storageKey = `${randomUUID()}.pdf`;

      return repository.createDocument({
        userId,
        storageKey,
        displayName,
        sizeBytes: content.length,
        content,
        now: now(),
      });
    },

    async downloadDocument(userId, documentId) {
      const stored = await repository.getDocumentContent(userId, documentId);
      if (!stored) throw new ApiError(404, 'NOT_FOUND', 'The requested document was not found.');
      return stored;
    },

    async deleteDocument(userId, documentId) {
      const ok = await repository.deleteDocument(userId, documentId);
      if (!ok) throw new ApiError(404, 'NOT_FOUND', 'The requested document was not found.');
    },

    listReminders(userId, query) {
      return repository.listReminders(userId, query, now());
    },

    async createReminder(userId, applicationId, input) {
      const created = await repository.createReminder(userId, applicationId, input, now());
      if (!created) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested application was not found.');
      }
      return created;
    },

    async updateReminder(userId, notificationId, patch) {
      const updated = await repository.updateReminder(userId, notificationId, patch, now());
      if (!updated) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested reminder was not found.');
      }
      return updated;
    },
  };
}
