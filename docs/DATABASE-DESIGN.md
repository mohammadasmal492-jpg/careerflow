# CareerFlow database design

Draft 0.1 · CF-006 · Sprint 1 · Owner review pending

This logical and physical design proposal follows the [SRS](SRS.md) and [requirements catalog](REQUIREMENTS.md). See the [ERD](diagrams/database-erd.svg), [architecture](ARCHITECTURE.md), and [API contract](API-DOCUMENTATION.md). Column names and indexes are proposed inputs to Prisma design. Migration work belongs to its approved sprint.

## PostgreSQL architecture and conventions

Use PostgreSQL through Prisma and version schema changes in the repository when authorized. Keep one relational database per environment. API and cleanup-worker roles have separately scoped privileges where supported. Migrations run with a separate deployment identity. CV contents live in private storage. The database holds metadata and cleanup job state.

Every table uses a UUID primary key named `id`, generated independently of user input. Unless marked nullable, columns are required. Use `timestamptz` for instants and normalize serialized instants to UTC with `Z`. Use `date` for calendar dates and serialize them as `YYYY-MM-DD` without time-zone conversion. The UI converts instants using the account's validated IANA zone, default `Asia/Colombo`. Use `bytea` for fixed-length credential digests, `text` for bounded strings validated in the service, and `integer` for file size and retry count. Use database checks for critical constraints where Prisma modeling requires explicit migration SQL.

## Entity model and rationale

The nine requested entities cover the major domains. Three supporting tables are proposed. `email_change_tokens` stores pending proof of control for a proposed email independently of password reset. An independent deletion ledger is an operational restore dependency outside the application database. `application_status_history` satisfies the SRS requirement to record each stage transition and retrieve its date. `document_purge_jobs` retains the minimum information needed to delete private objects after metadata or account deletion, including retry after failure. Profile data stays in `users`. `notifications` holds the application reminders themselves, with due and overdue results computed at read time. Statistics are derived from applications, and theme preference is browser-local.

## Table definitions

| Table | Columns in addition to id | Constraints and lifecycle |
| --- | --- | --- |
| `users` | `email_normalized text`, `password_hash text`, `name text?`, `university text?`, `degree text?`, `career_interests text?`, `time_zone text`, `created_at timestamptz`, `updated_at timestamptz` | Unique normalized email. Time zone defaults to Asia/Colombo and is validated against the supported IANA zones. Profile fields are provisionally optional at registration. The current email stays unchanged until successful verification of the new address. |
| `sessions` | `user_id uuid`, `token_digest bytea`, `created_at timestamptz`, `last_seen_at timestamptz`, `expires_at timestamptz`, `revoked_at timestamptz?` | FK to users. Unique 32-byte digest of the opaque cookie credential. Absolute expiry equals creation plus 24 hours. Idle expiry is derived from last activity plus 30 minutes. Check last-seen ordering and reject on expiry at either boundary. |
| `password_reset_tokens` | `user_id uuid`, `token_digest bytea`, `created_at timestamptz`, `expires_at timestamptz`, `consumed_at timestamptz?`, `invalidated_at timestamptz?` | FK to users. Unique 32-byte digest. Expiry is creation plus 15 minutes. A successful reset marks the selected token consumed and invalidates other unused tokens, with neither state capable of authorizing a reset. |
| `email_change_tokens` | `user_id uuid`, `new_email_normalized text`, `token_digest bytea`, `created_at timestamptz`, `expires_at timestamptz`, `consumed_at timestamptz?`, `invalidated_at timestamptz?` | FK to users. Unique token digest. Use separate single-use, expiring credentials for email changes. Confirm ownership and recheck unique email at completion. Serialize confirmation with recovery and invalidate older pending proofs and password-reset tokens. Delivery provider and expiry are provisional. |
| `applications` | `user_id uuid`, `company text`, `role text`, `applied_date date?`, `opportunity_url text?`, `notes text?`, `stage application_stage`, `created_at timestamptz`, `updated_at timestamptz` | FK to users. Nonblank company and role. Require a date when stage is other than SAVED. A transition out of SAVED checks the existing date or sets it in the same transaction as the stage and history. Optional fields and initial-stage policy are provisional. |
| `application_status_history` | `application_id uuid`, `from_stage application_stage?`, `to_stage application_stage`, `changed_at timestamptz` | FK to applications. Optional initial event uses a null from-stage. Subsequent events require distinct prior and new stages. Append only through the application status service. |
| `interviews` | `application_id uuid`, `scheduled_at timestamptz`, `notes text?`, `canceled_at timestamptz?`, `created_at timestamptz`, `updated_at timestamptz` | FK to applications. Multiple interviews per application. Cancel sets a timestamp. Calendar queries exclude canceled rows. |
| `skills` | `user_id uuid`, `name text`, `normalized_name text`, `created_at timestamptz`, `updated_at timestamptz` | FK to users. Unique pair of user ID and normalized name. Display and normalized names must be nonblank. Normalization policy is provisional. |
| `career_goals` | `user_id uuid`, `title text`, `target_date date`, `status goal_status`, `created_at timestamptz`, `updated_at timestamptz` | FK to users. Nonblank title. Proposed enum values are PLANNED, IN_PROGRESS, and COMPLETED. |
| `documents` | `user_id uuid`, `storage_key text`, `display_name text`, `media_type text`, `size_bytes integer`, `state document_state`, `upload_deadline_at timestamptz`, `created_at timestamptz`, `uploaded_at timestamptz?` | FK to users. Unique opaque storage key. PDF only, 1 to 5,000,000 bytes. PENDING or ACTIVE. Only ACTIVE rows with an upload completion timestamp may be retrieved. Store sanitized display metadata and no file bytes. |
| `notifications` | `application_id uuid`, `message text`, `due_date date`, `completed_at timestamptz?`, `created_at timestamptz`, `updated_at timestamptz` | FK to applications. One row per in-app reminder. Validate a nonblank message. Active views filter null completion. Classify due or overdue using the signed-in user's effective local date. |
| `document_purge_jobs` | `storage_key text`, `queued_at timestamptz`, `next_attempt_at timestamptz`, `attempts integer`, `leased_until timestamptz?` | Unique storage key and nonnegative attempts. No owner or document FK so cleanup survives their deletion. Retain only minimal operational data and remove a job after confirmed deletion or absence. |

`application_stage` contains SAVED, APPLIED, SHORTLISTED, INTERVIEW_SCHEDULED, OFFER_RECEIVED, REJECTED, and WITHDRAWN, mapped to the exact approved display labels. Lock the application row before validating a stage transition and updating current stage and history together. A no-op stage update creates no duplicate history. Service logic validates the owner and the approved transition policy.

## Relationships and ownership

| Parent | Child | Cardinality | Proposed delete action |
| --- | --- | --- | --- |
| users | sessions, password_reset_tokens, email_change_tokens, applications, skills, career_goals, documents | One user to zero or many rows in each table | Cascade after affected storage keys have been queued in the account deletion transaction |
| applications | application_status_history, interviews, notifications | One application to zero or many rows in each table | Cascade after owner confirms the linked-record cleanup policy |
| document purge jobs | Private storage object key | One job per key slated for deletion | Independent lifecycle, with no database FK |

Each child belongs to exactly one relational parent. An application owns its history, interviews, and reminders. Resolve their user through the application's `user_id`; avoid redundant ownership columns and mismatches. Scope queries and writes by actor and resource in the same operation. Account deletion and CV activation serialize against account and document state so deleted metadata cannot be reactivated. The API and worker are the only application access paths. The database role is not a substitute for request-level ownership checks.

## Indexing strategy

PKs and the listed uniqueness constraints already create indexes. Add the following proposed indexes and validate them against representative synthetic queries using query plans.

| Table or group | Proposed indexes and purpose |
| --- | --- |
| sessions, password_reset_tokens, email_change_tokens | `(user_id)` for revocation and account deletion. `(expires_at)` for expiry cleanup. Evaluate a separate `(last_seen_at)` index for idle cleanup only if query plans justify the activity-write cost. |
| applications | `(user_id, applied_date DESC NULLS LAST, id DESC)` for lists and date-filtered statistics. Cursor logic must handle null dates explicitly. `(user_id, stage, applied_date DESC NULLS LAST, id DESC)` for stage filtering. Start with bounded owner-scoped case-insensitive search; consider a trigram index only if measured search requires it. |
| application_status_history | `(application_id, changed_at DESC, id DESC)` for history and child cleanup. |
| interviews | `(application_id)` for ownership joins and child cleanup. Evaluate `(application_id, scheduled_at)` filtered to active rows for calendar range reads. |
| skills, career_goals, documents | The skills unique key leads with owner. Add `(user_id, target_date, id)` for goals and `(user_id, created_at DESC, id DESC)` for documents. Evaluate a pending-state index on `upload_deadline_at`. |
| notifications, document_purge_jobs | `(application_id, due_date, id)` supports joins and dates. Consider an active-reminder partial index after measurement. Use `(next_attempt_at, id)` for eligible cleanup work. |

## Session and reset persistence

Generate high-entropy random tokens. Persist SHA-256 digests of the opaque random credentials. Passwords use a salted adaptive password hash and a separate storage field. Use a controlled clock in tests for exact expiry boundaries. Update activity only for an active session and preserve the monotonic last-seen value. Revoke on logout. On password reset, lock the account and token in consistent order, validate and consume the token, update the password hash, invalidate other tokens, and revoke sessions in one transaction. Recheck password version or hash under the same account serialization before issuing a login session.

## Storage lifecycle, retention, and deletion

1. Validate an upload within bounded temporary resources, allocate an opaque key, and create a PENDING row with a bounded upload deadline before writing the object. On successful write, promote it to ACTIVE only if the account and reservation still exist and the deadline is valid.
2. For abandoned or rejected reservations, enqueue the key and remove pending metadata transactionally. For document or account deletion, enqueue affected keys and remove accessible metadata in one transaction. Reads started after deletion cannot see the object through the API. An already-started download may have transferred data before deletion.
3. Process cleanup jobs with leases, retries, and backoff. Treat provider-confirmed absence as success. Schedule cleanup after the possible write window, enforce a provider-side or service-side bound on in-flight writes, and reconcile stale objects to handle uncertain storage outcomes. Confirm the provider's guarantees before enabling production uploads. Restrict worker logs to operational IDs and return no storage keys to users.
4. Retain CVs until document or account deletion, subject to documented backup retention. Require an authenticated session, fresh password verification and explicit confirmation for self-service account deletion. Revoke every session and remove the account and child rows once the durable deletion intent is recorded. Account removal and private-object purge jobs are applied in the same database transaction. Keep the storage provider, backup duration, and job retry policy provisional.
5. Remove expired and revoked credentials through scheduled maintenance under an agreed retention policy. Keep diagnostics private and document retention limits for logs and backup material.

## Backup restoration and deletion reconciliation

Maintain an independently recoverable, append-only deletion ledger holding only opaque account or document IDs, private object keys where needed, an operation ID, and a timestamp. Restrict access and encrypt the ledger. Keep relevant entries through the longest supported backup restore window and exercise expiry after that window. Do not store passwords, emails, tokens, filenames, or file contents in it.

Record an authorized deletion intent durably before returning success. Apply it idempotently to the live database and enqueue object cleanup. Serialize/fence conflicting writes while deletion is pending and reconcile intents left by an interrupted request. A failed ledger write must never produce a successful deletion response. Confirm the provider-specific durable write, retry, and write-fencing mechanism during implementation.

1. Keep application traffic disabled. Restore database and private object backups to an isolated environment and identify each snapshot cutoff.
2. Recover the independent ledger through a verified cutoff and replay deletions that could overlap either restored snapshot. Remove deleted accounts and all child rows, remove deleted document metadata, and enqueue or execute the corresponding object purges. Safe replay of existing deletions is idempotent.
3. Revoke restored sessions and invalidate restored recovery and email-change tokens. Verify that deleted accounts cannot sign in and neither metadata nor object access can expose deleted CVs. Test with a snapshot taken before a known synthetic deletion and record the evidence.
4. Reopen only after verifying ledger completeness, deletion replay, file access checks, and operational approval. If reconciliation evidence is missing, keep the restored service isolated.

The backup/storage providers and retention duration remain undecided. The restore rehearsal maps to CF-035.

## Migrations and synthetic seeds

CF-010 prepares a physical baseline for all 12 approved tables, as requested for database setup. This schema-only baseline does not deliver any feature behavior. Application implementation still follows the original sprint assignments. Review generated or handwritten SQL, constraints, and indexes before applying shared environments. Test empty-database setup and representative upgrade paths. Plan recovery before destructive production schema changes. See [the local setup guide](DATABASE-SETUP.md) for verification steps.

Use deterministic, dev/test-only seed fixtures with separate accounts and reserved fake email addresses. Include all seven stage labels, a history sequence, empty account, date-boundary records in two zones, upcoming and canceled interviews, duplicate-skill cases, goals, and active and completed reminders. Use synthetic content for CV fixtures. Create sessions and reset tokens during tests, with a controlled clock; exclude reusable credentials and actual personal data. Seed data and schema migrations have separate lifecycle commands.

## Requirements coverage

FR-002–FR-019 map to identity, owned records, and date or storage policy as applicable. FR-001 and FR-020 need no relational table. NFR-003–NFR-006 govern credentials, ownership, reset controls, and upload safety. NFR-008, NFR-010, and NFR-011 govern atomic writes, deletion, and date semantics. TR-003 governs PostgreSQL and Prisma. The [REST contract](API-DOCUMENTATION.md) maps operations to the existing work items.
