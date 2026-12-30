-- CareerFlow development baseline. Apply through Prisma Migrate to an empty dedicated database.

BEGIN;

CREATE TYPE "application_stage" AS ENUM ('SAVED', 'APPLIED', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'OFFER_RECEIVED', 'REJECTED', 'WITHDRAWN');

CREATE TYPE "goal_status" AS ENUM ('PLANNED', 'IN_PROGRESS', 'COMPLETED');

CREATE TYPE "document_state" AS ENUM ('PENDING', 'ACTIVE');

CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email_normalized" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "name" TEXT,
    "university" TEXT,
    "degree" TEXT,
    "career_interests" TEXT,
    "time_zone" TEXT NOT NULL DEFAULT 'Asia/Colombo',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "token_digest" BYTEA NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_seen_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "revoked_at" TIMESTAMPTZ(3),
    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "sessions_digest_check" CHECK (octet_length(token_digest) = 32),
    CONSTRAINT "sessions_expiry_check" CHECK (expires_at = created_at + INTERVAL '24 hours'),
    CONSTRAINT "sessions_activity_check" CHECK (last_seen_at >= created_at AND last_seen_at < expires_at)
);

CREATE TABLE "password_reset_tokens" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "token_digest" BYTEA NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "consumed_at" TIMESTAMPTZ(3),
    "invalidated_at" TIMESTAMPTZ(3),
    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "password_reset_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "password_reset_tokens_digest_check" CHECK (octet_length(token_digest) = 32),
    CONSTRAINT "password_reset_tokens_expiry_check" CHECK (expires_at = created_at + INTERVAL '15 minutes'),
    CONSTRAINT "password_reset_tokens_use_state_check" CHECK (consumed_at IS NULL OR invalidated_at IS NULL)
);

CREATE TABLE "email_change_tokens" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "new_email_normalized" TEXT NOT NULL,
    "token_digest" BYTEA NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "consumed_at" TIMESTAMPTZ(3),
    "invalidated_at" TIMESTAMPTZ(3),
    CONSTRAINT "email_change_tokens_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "email_change_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "email_change_tokens_digest_check" CHECK (octet_length(token_digest) = 32),
    CONSTRAINT "email_change_tokens_expiry_check" CHECK (expires_at > created_at),
    CONSTRAINT "email_change_tokens_use_state_check" CHECK (consumed_at IS NULL OR invalidated_at IS NULL)
);

CREATE TABLE "applications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "company" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "applied_date" DATE,
    "opportunity_url" TEXT,
    "notes" TEXT,
    "stage" "application_stage" NOT NULL DEFAULT 'SAVED',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "applications_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "applications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "applications_company_check" CHECK (btrim(company) <> ''),
    CONSTRAINT "applications_role_check" CHECK (btrim(role) <> ''),
    CONSTRAINT "applications_stage_date_check" CHECK (stage = 'SAVED' OR applied_date IS NOT NULL)
);

CREATE TABLE "application_status_history" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "application_id" UUID NOT NULL,
    "from_stage" "application_stage",
    "to_stage" "application_stage" NOT NULL,
    "changed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "application_status_history_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "application_status_history_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "application_status_history_stage_change_check" CHECK (from_stage IS NULL OR from_stage <> to_stage)
);

CREATE TABLE "interviews" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "application_id" UUID NOT NULL,
    "scheduled_at" TIMESTAMPTZ(3) NOT NULL,
    "notes" TEXT,
    "canceled_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "interviews_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "interviews_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "skills" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "normalized_name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "skills_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "skills_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "skills_name_check" CHECK (btrim(name) <> '' AND btrim(normalized_name) <> '')
);

CREATE TABLE "career_goals" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "target_date" DATE NOT NULL,
    "status" "goal_status" NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "career_goals_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "career_goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "career_goals_title_check" CHECK (btrim(title) <> '')
);

CREATE TABLE "documents" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "storage_key" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "media_type" TEXT NOT NULL DEFAULT 'application/pdf',
    "size_bytes" INTEGER NOT NULL,
    "state" "document_state" NOT NULL DEFAULT 'PENDING',
    "upload_deadline_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "uploaded_at" TIMESTAMPTZ(3),
    CONSTRAINT "documents_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "documents_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "documents_pdf_check" CHECK (media_type = 'application/pdf' AND size_bytes BETWEEN 1 AND 5000000),
    CONSTRAINT "documents_active_upload_check" CHECK ((state = 'ACTIVE') = (uploaded_at IS NOT NULL))
);

CREATE TABLE "notifications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "application_id" UUID NOT NULL,
    "message" TEXT NOT NULL,
    "due_date" DATE NOT NULL,
    "completed_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "notifications_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "notifications_message_check" CHECK (btrim(message) <> '')
);

CREATE TABLE "document_purge_jobs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "storage_key" TEXT NOT NULL,
    "queued_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "next_attempt_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "leased_until" TIMESTAMPTZ(3),
    CONSTRAINT "document_purge_jobs_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "document_purge_jobs_attempts_check" CHECK (attempts >= 0)
);

CREATE UNIQUE INDEX "users_email_normalized_key" ON "users" ("email_normalized");
CREATE UNIQUE INDEX "sessions_token_digest_key" ON "sessions" ("token_digest");
CREATE INDEX "sessions_user_id_idx" ON "sessions" ("user_id");
CREATE INDEX "sessions_expires_at_idx" ON "sessions" ("expires_at");
CREATE UNIQUE INDEX "password_reset_tokens_token_digest_key" ON "password_reset_tokens" ("token_digest");
CREATE INDEX "password_reset_tokens_user_id_idx" ON "password_reset_tokens" ("user_id");
CREATE INDEX "password_reset_tokens_expires_at_idx" ON "password_reset_tokens" ("expires_at");
CREATE UNIQUE INDEX "email_change_tokens_token_digest_key" ON "email_change_tokens" ("token_digest");
CREATE INDEX "email_change_tokens_user_id_idx" ON "email_change_tokens" ("user_id");
CREATE INDEX "email_change_tokens_expires_at_idx" ON "email_change_tokens" ("expires_at");
CREATE INDEX "applications_user_id_applied_date_id_idx" ON "applications" ("user_id", "applied_date" DESC NULLS LAST, "id" DESC);
CREATE INDEX "applications_user_id_stage_applied_date_id_idx" ON "applications" ("user_id", "stage", "applied_date" DESC NULLS LAST, "id" DESC);
CREATE INDEX "application_status_history_application_id_changed_at_id_idx" ON "application_status_history" ("application_id", "changed_at" DESC, "id" DESC);
CREATE INDEX "interviews_application_id_idx" ON "interviews" ("application_id");
CREATE UNIQUE INDEX "skills_user_id_normalized_name_key" ON "skills" ("user_id", "normalized_name");
CREATE INDEX "career_goals_user_id_target_date_id_idx" ON "career_goals" ("user_id", "target_date", "id");
CREATE UNIQUE INDEX "documents_storage_key_key" ON "documents" ("storage_key");
CREATE INDEX "documents_user_id_created_at_id_idx" ON "documents" ("user_id", "created_at" DESC, "id" DESC);
CREATE INDEX "notifications_application_id_due_date_id_idx" ON "notifications" ("application_id", "due_date", "id");
CREATE UNIQUE INDEX "document_purge_jobs_storage_key_key" ON "document_purge_jobs" ("storage_key");
CREATE INDEX "document_purge_jobs_next_attempt_at_id_idx" ON "document_purge_jobs" ("next_attempt_at", "id");

COMMIT;
