import { getDatabaseClient } from '../config/database.ts';
import type {
  ApplicationCreateInput,
  ApplicationListQuery,
  ApplicationPatchInput,
  ApplicationRecord,
  ApplicationRepository,
  ApplicationStage,
  ApplicationStageUpdateInput,
  StageEventRecord,
} from '../types/application.ts';
import { ApiError } from '../utils/api-error.ts';

function toDateOnly(value: Date | null): string | null {
  return value ? value.toISOString().slice(0, 10) : null;
}

function parseDateOnly(value: string | null): Date | null {
  return value ? new Date(`${value}T00:00:00.000Z`) : null;
}

function toApplicationRecord(row: {
  id: string;
  company: string;
  role: string;
  appliedDate: Date | null;
  opportunityUrl: string | null;
  notes: string | null;
  stage: ApplicationStage;
  createdAt: Date;
  updatedAt: Date;
}): ApplicationRecord {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    appliedDate: toDateOnly(row.appliedDate),
    opportunityUrl: row.opportunityUrl,
    notes: row.notes,
    stage: row.stage,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function createPrismaApplicationRepository(): ApplicationRepository {
  return {
    async listApplications(
      userId: string,
      query: ApplicationListQuery,
    ): Promise<ApplicationRecord[]> {
      const client = getDatabaseClient();
      const rows = await client.application.findMany({
        where: {
          userId,
          ...(query.stage ? { stage: query.stage } : {}),
          ...(query.q
            ? {
                OR: [
                  { company: { contains: query.q, mode: 'insensitive' } },
                  { role: { contains: query.q, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        orderBy: [{ appliedDate: { sort: 'desc', nulls: 'last' } }, { id: 'desc' }],
        take: query.limit,
      });
      return rows.map(toApplicationRecord);
    },

    async findApplicationById(
      userId: string,
      applicationId: string,
    ): Promise<ApplicationRecord | null> {
      const client = getDatabaseClient();
      const row = await client.application.findFirst({
        where: { id: applicationId, userId },
      });
      return row ? toApplicationRecord(row) : null;
    },

    async createApplication(
      userId: string,
      input: ApplicationCreateInput,
      now: Date,
    ): Promise<ApplicationRecord> {
      const client = getDatabaseClient();
      const created = await client.$transaction(async (tx) => {
        const app = await tx.application.create({
          data: {
            userId,
            company: input.company,
            role: input.role,
            appliedDate: parseDateOnly(input.appliedDate),
            opportunityUrl: input.opportunityUrl,
            notes: input.notes,
            stage: input.stage,
            createdAt: now,
            updatedAt: now,
          },
        });
        await tx.applicationStatusHistory.create({
          data: {
            applicationId: app.id,
            fromStage: null,
            toStage: input.stage,
            changedAt: now,
          },
        });
        return app;
      });
      return toApplicationRecord(created);
    },

    async updateApplication(
      userId: string,
      applicationId: string,
      patch: ApplicationPatchInput,
    ): Promise<ApplicationRecord | null> {
      const client = getDatabaseClient();
      const existing = await client.application.findFirst({
        where: { id: applicationId, userId },
      });
      if (!existing) return null;

      if (existing.stage !== 'SAVED' && patch.appliedDate === null) {
        throw new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', [
          {
            path: 'appliedDate',
            message: 'Applied date cannot be cleared for stages other than Saved.',
          },
        ]);
      }

      const updated = await client.application.update({
        where: { id: existing.id },
        data: {
          ...(patch.company !== undefined ? { company: patch.company } : {}),
          ...(patch.role !== undefined ? { role: patch.role } : {}),
          ...(patch.appliedDate !== undefined
            ? { appliedDate: parseDateOnly(patch.appliedDate) }
            : {}),
          ...(patch.opportunityUrl !== undefined ? { opportunityUrl: patch.opportunityUrl } : {}),
          ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
        },
      });
      return toApplicationRecord(updated);
    },

    async deleteApplication(userId: string, applicationId: string): Promise<boolean> {
      const client = getDatabaseClient();
      const result = await client.application.deleteMany({
        where: { id: applicationId, userId },
      });
      return result.count === 1;
    },

    async updateApplicationStage(
      userId: string,
      applicationId: string,
      input: ApplicationStageUpdateInput,
      now: Date,
    ): Promise<ApplicationRecord | null> {
      const client = getDatabaseClient();
      return client.$transaction(async (tx) => {
        const existing = await tx.application.findFirst({
          where: { id: applicationId, userId },
        });
        if (!existing) return null;

        if (existing.stage === input.stage) {
          throw new ApiError(409, 'CONFLICT', 'Application is already in this stage.');
        }

        const effectiveDate =
          input.appliedDate !== undefined ? parseDateOnly(input.appliedDate) : existing.appliedDate;
        if (input.stage !== 'SAVED' && !effectiveDate) {
          throw new ApiError(422, 'VALIDATION_FAILED', 'Check the highlighted fields.', [
            {
              path: 'appliedDate',
              message: 'Enter an applied date when moving out of Saved.',
            },
          ]);
        }

        const updated = await tx.application.update({
          where: { id: existing.id },
          data: {
            stage: input.stage,
            ...(input.appliedDate !== undefined ? { appliedDate: effectiveDate } : {}),
            updatedAt: now,
          },
        });

        await tx.applicationStatusHistory.create({
          data: {
            applicationId: existing.id,
            fromStage: existing.stage,
            toStage: input.stage,
            changedAt: now,
          },
        });

        return toApplicationRecord(updated);
      });
    },

    async listStageHistory(
      userId: string,
      applicationId: string,
      limit: number,
    ): Promise<StageEventRecord[] | null> {
      const client = getDatabaseClient();
      const owned = await client.application.findFirst({
        where: { id: applicationId, userId },
        select: { id: true },
      });
      if (!owned) return null;

      const rows = await client.applicationStatusHistory.findMany({
        where: { applicationId },
        orderBy: [{ changedAt: 'desc' }, { id: 'desc' }],
        take: limit,
      });

      return rows.map((row) => ({
        id: row.id,
        fromStage: row.fromStage,
        toStage: row.toStage,
        changedAt: row.changedAt.toISOString(),
      }));
    },
  };
}

export interface ApplicationService {
  list(userId: string, query: ApplicationListQuery): Promise<ApplicationRecord[]>;
  getById(userId: string, applicationId: string): Promise<ApplicationRecord>;
  create(userId: string, input: ApplicationCreateInput): Promise<ApplicationRecord>;
  update(
    userId: string,
    applicationId: string,
    patch: ApplicationPatchInput,
  ): Promise<ApplicationRecord>;
  remove(userId: string, applicationId: string): Promise<void>;
  changeStage(
    userId: string,
    applicationId: string,
    input: ApplicationStageUpdateInput,
  ): Promise<ApplicationRecord>;
  getHistory(userId: string, applicationId: string): Promise<StageEventRecord[]>;
}

export function createApplicationService(
  repository: ApplicationRepository,
  now: () => Date = () => new Date(),
): ApplicationService {
  return {
    list(userId, query) {
      return repository.listApplications(userId, query);
    },

    async getById(userId, applicationId) {
      const record = await repository.findApplicationById(userId, applicationId);
      if (!record) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested application was not found.');
      }
      return record;
    },

    create(userId, input) {
      return repository.createApplication(userId, input, now());
    },

    async update(userId, applicationId, patch) {
      const updated = await repository.updateApplication(userId, applicationId, patch);
      if (!updated) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested application was not found.');
      }
      return updated;
    },

    async remove(userId, applicationId) {
      const deleted = await repository.deleteApplication(userId, applicationId);
      if (!deleted) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested application was not found.');
      }
    },

    async changeStage(userId, applicationId, input) {
      const updated = await repository.updateApplicationStage(userId, applicationId, input, now());
      if (!updated) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested application was not found.');
      }
      return updated;
    },

    async getHistory(userId, applicationId) {
      const events = await repository.listStageHistory(userId, applicationId, 100);
      if (!events) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested application was not found.');
      }
      return events;
    },
  };
}
