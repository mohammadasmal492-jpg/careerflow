import { getDatabaseClient } from '../config/database.ts';
import { APPLICATION_STAGES, type ApplicationStage } from '../types/application.ts';
import type {
  ApplicationStatistics,
  InterviewCreateInput,
  InterviewListQuery,
  InterviewPatchInput,
  InterviewRecord,
  InterviewRepository,
  StatisticsQuery,
  StatisticsRepository,
} from '../types/interview.ts';
import { ApiError } from '../utils/api-error.ts';

export function buildEmptyStageCounts(): Record<ApplicationStage, number> {
  return {
    SAVED: 0,
    APPLIED: 0,
    SHORTLISTED: 0,
    INTERVIEW_SCHEDULED: 0,
    OFFER_RECEIVED: 0,
    REJECTED: 0,
    WITHDRAWN: 0,
  };
}

function toInterviewRecord(row: {
  id: string;
  applicationId: string;
  scheduledAt: Date;
  notes: string | null;
  canceledAt: Date | null;
  application: { company: string; role: string };
}): InterviewRecord {
  return {
    id: row.id,
    applicationId: row.applicationId,
    company: row.application.company,
    role: row.application.role,
    scheduledAt: row.scheduledAt.toISOString(),
    notes: row.notes,
    canceledAt: row.canceledAt ? row.canceledAt.toISOString() : null,
  };
}

export function createPrismaStatisticsRepository(): StatisticsRepository {
  return {
    async getApplicationStatistics(
      userId: string,
      query: StatisticsQuery,
    ): Promise<ApplicationStatistics> {
      const client = getDatabaseClient();
      const dateFilter: { gte?: Date; lte?: Date; not?: null } = {};
      if (query.from) dateFilter.gte = new Date(`${query.from}T00:00:00.000Z`);
      if (query.to) dateFilter.lte = new Date(`${query.to}T00:00:00.000Z`);
      const hasDateBounds = Boolean(query.from || query.to);

      const grouped = await client.application.groupBy({
        by: ['stage'],
        where: {
          userId,
          ...(hasDateBounds ? { appliedDate: { ...dateFilter, not: null } } : {}),
        },
        _count: { _all: true },
      });

      const byStage = buildEmptyStageCounts();
      let total = 0;
      for (const row of grouped) {
        if (APPLICATION_STAGES.includes(row.stage)) {
          byStage[row.stage] = row._count._all;
          total += row._count._all;
        }
      }

      return { total, byStage };
    },
  };
}

export function createPrismaInterviewRepository(): InterviewRepository {
  return {
    async listInterviews(userId: string, query: InterviewListQuery): Promise<InterviewRecord[]> {
      const client = getDatabaseClient();
      const rows = await client.interview.findMany({
        where: {
          canceledAt: null,
          application: { userId },
          ...(query.applicationId ? { applicationId: query.applicationId } : {}),
          ...(query.from && query.to
            ? {
                scheduledAt: {
                  gte: new Date(query.from),
                  lt: new Date(query.to),
                },
              }
            : {}),
        },
        include: {
          application: { select: { company: true, role: true } },
        },
        orderBy: [{ scheduledAt: 'asc' }, { id: 'asc' }],
        take: query.limit,
      });

      return rows.map(toInterviewRecord);
    },

    async findInterviewById(userId: string, interviewId: string): Promise<InterviewRecord | null> {
      const client = getDatabaseClient();
      const row = await client.interview.findFirst({
        where: { id: interviewId, application: { userId } },
        include: {
          application: { select: { company: true, role: true } },
        },
      });
      return row ? toInterviewRecord(row) : null;
    },

    async createInterview(
      userId: string,
      applicationId: string,
      input: InterviewCreateInput,
      now: Date,
    ): Promise<InterviewRecord | null> {
      const client = getDatabaseClient();
      const owned = await client.application.findFirst({
        where: { id: applicationId, userId },
        select: { id: true, company: true, role: true },
      });
      if (!owned) return null;

      const created = await client.interview.create({
        data: {
          applicationId: owned.id,
          scheduledAt: new Date(input.scheduledAt),
          notes: input.notes,
          createdAt: now,
          updatedAt: now,
        },
        include: {
          application: { select: { company: true, role: true } },
        },
      });
      return toInterviewRecord(created);
    },

    async updateInterview(
      userId: string,
      interviewId: string,
      patch: InterviewPatchInput,
    ): Promise<InterviewRecord | null> {
      const client = getDatabaseClient();
      const existing = await client.interview.findFirst({
        where: { id: interviewId, application: { userId } },
      });
      if (!existing) return null;

      if (existing.canceledAt !== null) {
        throw new ApiError(409, 'CONFLICT', 'Canceled interviews cannot be edited.');
      }

      const updated = await client.interview.update({
        where: { id: existing.id },
        data: {
          ...(patch.scheduledAt !== undefined ? { scheduledAt: new Date(patch.scheduledAt) } : {}),
          ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
        },
        include: {
          application: { select: { company: true, role: true } },
        },
      });
      return toInterviewRecord(updated);
    },

    async cancelInterview(userId: string, interviewId: string, now: Date): Promise<boolean> {
      const client = getDatabaseClient();
      const existing = await client.interview.findFirst({
        where: { id: interviewId, application: { userId } },
        select: { id: true, canceledAt: true },
      });
      if (!existing) return false;

      if (existing.canceledAt === null) {
        await client.interview.update({
          where: { id: existing.id },
          data: { canceledAt: now },
        });
      }
      return true;
    },
  };
}

export interface InterviewService {
  list(userId: string, query: InterviewListQuery): Promise<InterviewRecord[]>;
  getById(userId: string, interviewId: string): Promise<InterviewRecord>;
  create(
    userId: string,
    applicationId: string,
    input: InterviewCreateInput,
  ): Promise<InterviewRecord>;
  update(userId: string, interviewId: string, patch: InterviewPatchInput): Promise<InterviewRecord>;
  cancel(userId: string, interviewId: string): Promise<void>;
}

export function createInterviewService(
  repository: InterviewRepository,
  now: () => Date = () => new Date(),
): InterviewService {
  return {
    list(userId, query) {
      return repository.listInterviews(userId, query);
    },

    async getById(userId, interviewId) {
      const item = await repository.findInterviewById(userId, interviewId);
      if (!item) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested interview was not found.');
      }
      return item;
    },

    async create(userId, applicationId, input) {
      const created = await repository.createInterview(userId, applicationId, input, now());
      if (!created) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested application was not found.');
      }
      return created;
    },

    async update(userId, interviewId, patch) {
      const updated = await repository.updateInterview(userId, interviewId, patch);
      if (!updated) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested interview was not found.');
      }
      return updated;
    },

    async cancel(userId, interviewId) {
      const ok = await repository.cancelInterview(userId, interviewId, now());
      if (!ok) {
        throw new ApiError(404, 'NOT_FOUND', 'The requested interview was not found.');
      }
    },
  };
}
