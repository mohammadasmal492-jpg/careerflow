# CareerFlow proposed REST API

Draft 0.1 · CF-005 and CF-006 · Sprint 1 · Owner review pending

This planning contract complements the [SRS](SRS.md), [architecture](ARCHITECTURE.md), and [database design](DATABASE-DESIGN.md). The API delivery assignments refer to the [approved sprint backlog](SPRINT-BACKLOG.md). There are **40 proposed method-and-path combinations**. This inventory excludes frontend routes, CORS preflight, internal jobs, and infrastructure-only operations.

## Conventions and permissions

- All paths are relative to `/api/v1`. Use HTTPS in deployed environments. Use JSON except for PDF uploads and downloads. Successful single-resource JSON responses use `{"data": {...}}`. List responses use `{"data": [...], "nextCursor": null}`, with an opaque string when another page exists. A 204 response has no body.
- **Public** requires no session. **Public write** uses the same-origin browser policy and rate limiting, without a session. **Session** requires a valid Secure, HttpOnly production cookie. **Session + CSRF** also requires the in-memory token sent as `X-CSRF-Token` and a verified origin. The service obtains identity from the session and applies owner-scoped queries.
- Use UUID resource IDs. Reject unknown body fields, malformed values and unapproved enum values. PATCH requires at least one supported field. Omitted fields are preserved. Null clears only fields defined as nullable.
- Use UTC ISO 8601 timestamps with a trailing `Z` in responses, and `YYYY-MM-DD` for date-only values. Explicit zone offsets are required for instants received from the browser. Document ambiguous-local-time behavior before implementation.
- Proposed paging uses `limit` (default 25, range 1–100) and opaque `cursor`, tied to the query filters and sort key. Application lists sort by applied date descending with null dates last, then ID descending. History sorts by change time and ID descending. Calendars sort by scheduled instant and ID ascending. Other collections use a deterministic ID-tiebroken order defined with implementation.
- Private and credential responses use `Cache-Control: no-store`. Never return hashes, reset tokens, cookie credentials, storage keys, internal authorization state, or stack traces. Session responses return the separate CSRF token to the same-origin client only.

## Endpoint inventory

| Sprint | Approved task(s) | Method | Relative path | Access | Request | Success |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | [CF-009](PRODUCT-BACKLOG.md#cf-009) | GET | `/health` | Public | — | 200 Health |
| 2 | [CF-012](PRODUCT-BACKLOG.md#cf-012) | POST | `/auth/register` | Public write | RegisterInput | 200 GenericMessage |
| 2 | [CF-013](PRODUCT-BACKLOG.md#cf-013), [CF-015](PRODUCT-BACKLOG.md#cf-015) | GET | `/auth/session` | Session | — | 200 SessionView |
| 2 | [CF-014](PRODUCT-BACKLOG.md#cf-014) | POST | `/auth/login` | Public write | LoginInput | 200 SessionView + session cookie |
| 2 | [CF-014](PRODUCT-BACKLOG.md#cf-014) | POST | `/auth/logout` | Session + CSRF | — | 204 + cookie clearance |
| 2 | [CF-016](PRODUCT-BACKLOG.md#cf-016) | POST | `/auth/password-reset/requests` | Public write | ResetRequestInput | 202 GenericMessage |
| 2 | [CF-016](PRODUCT-BACKLOG.md#cf-016) | POST | `/auth/password-reset/confirm` | Public write | ResetConfirmInput | 204 |
| 2 | [CF-017](PRODUCT-BACKLOG.md#cf-017) | GET | `/profile` | Session | — | 200 Profile |
| 2 | [CF-017](PRODUCT-BACKLOG.md#cf-017) | PATCH | `/profile` | Session + CSRF | ProfilePatch | 200 Profile |
| 2 | [CF-017](PRODUCT-BACKLOG.md#cf-017) | POST | `/profile/email-change/requests` | Session + CSRF | EmailChangeRequest | 202 GenericMessage |
| 2 | [CF-017](PRODUCT-BACKLOG.md#cf-017) | POST | `/profile/email-change/confirm` | Session + CSRF | EmailChangeConfirm | 200 Profile |
| 2 | [CF-017](PRODUCT-BACKLOG.md#cf-017) | POST | `/profile/deletion` | Session + CSRF | AccountDeletionInput | 204 + cookie clearance |
| 3 | [CF-018](PRODUCT-BACKLOG.md#cf-018), [CF-020](PRODUCT-BACKLOG.md#cf-020) | GET | `/applications` | Session | ApplicationFilters + PageQuery | 200 Page of Application |
| 3 | [CF-018](PRODUCT-BACKLOG.md#cf-018) | POST | `/applications` | Session + CSRF | ApplicationInput | 201 Application |
| 3 | [CF-021](PRODUCT-BACKLOG.md#cf-021) | GET | `/applications/{applicationId}` | Session | — | 200 Application |
| 3 | [CF-018](PRODUCT-BACKLOG.md#cf-018) | PATCH | `/applications/{applicationId}` | Session + CSRF | ApplicationPatch | 200 Application |
| 3 | [CF-018](PRODUCT-BACKLOG.md#cf-018) | DELETE | `/applications/{applicationId}` | Session + CSRF | — | 204 |
| 3 | [CF-019](PRODUCT-BACKLOG.md#cf-019) | PATCH | `/applications/{applicationId}/stage` | Session + CSRF | StageInput | 200 Application |
| 3 | [CF-019](PRODUCT-BACKLOG.md#cf-019), [CF-021](PRODUCT-BACKLOG.md#cf-021) | GET | `/applications/{applicationId}/history` | Session | PageQuery | 200 Page of StageEvent |
| 4 | [CF-022](PRODUCT-BACKLOG.md#cf-022) | GET | `/statistics/applications` | Session | AppliedDateRange | 200 ApplicationStatistics |
| 4 | [CF-024](PRODUCT-BACKLOG.md#cf-024) | POST | `/applications/{applicationId}/interviews` | Session + CSRF | InterviewInput | 201 Interview |
| 4 | [CF-024](PRODUCT-BACKLOG.md#cf-024) | GET | `/interviews/{interviewId}` | Session | — | 200 Interview |
| 4 | [CF-024](PRODUCT-BACKLOG.md#cf-024) | PATCH | `/interviews/{interviewId}` | Session + CSRF | InterviewPatch | 200 Interview |
| 4 | [CF-024](PRODUCT-BACKLOG.md#cf-024) | DELETE | `/interviews/{interviewId}` | Session + CSRF | — | 204 |
| 4 | [CF-025](PRODUCT-BACKLOG.md#cf-025) | GET | `/interviews` | Session | CalendarRange + PageQuery | 200 Page of Interview |
| 5 | [CF-026](PRODUCT-BACKLOG.md#cf-026) | GET | `/skills` | Session | PageQuery | 200 Page of Skill |
| 5 | [CF-026](PRODUCT-BACKLOG.md#cf-026) | POST | `/skills` | Session + CSRF | SkillInput | 201 Skill |
| 5 | [CF-026](PRODUCT-BACKLOG.md#cf-026) | PATCH | `/skills/{skillId}` | Session + CSRF | SkillInput | 200 Skill |
| 5 | [CF-026](PRODUCT-BACKLOG.md#cf-026) | DELETE | `/skills/{skillId}` | Session + CSRF | — | 204 |
| 5 | [CF-027](PRODUCT-BACKLOG.md#cf-027) | GET | `/goals` | Session | PageQuery | 200 Page of Goal |
| 5 | [CF-027](PRODUCT-BACKLOG.md#cf-027) | POST | `/goals` | Session + CSRF | GoalInput | 201 Goal |
| 5 | [CF-027](PRODUCT-BACKLOG.md#cf-027) | PATCH | `/goals/{goalId}` | Session + CSRF | GoalPatch | 200 Goal |
| 5 | [CF-027](PRODUCT-BACKLOG.md#cf-027) | DELETE | `/goals/{goalId}` | Session + CSRF | — | 204 |
| 5 | [CF-028](PRODUCT-BACKLOG.md#cf-028) | GET | `/documents` | Session | PageQuery | 200 Page of Document |
| 5 | [CF-028](PRODUCT-BACKLOG.md#cf-028) | POST | `/documents` | Session + CSRF | UploadInput (multipart) | 201 Document |
| 5 | [CF-028](PRODUCT-BACKLOG.md#cf-028) | GET | `/documents/{documentId}/content` | Session | — | 200 PDF attachment |
| 5 | [CF-028](PRODUCT-BACKLOG.md#cf-028) | DELETE | `/documents/{documentId}` | Session + CSRF | — | 204 |
| 5 | [CF-029](PRODUCT-BACKLOG.md#cf-029) | GET | `/notifications` | Session | ReminderFilters + PageQuery | 200 Page of Notification |
| 5 | [CF-029](PRODUCT-BACKLOG.md#cf-029) | POST | `/applications/{applicationId}/notifications` | Session + CSRF | ReminderInput | 201 Notification |
| 5 | [CF-029](PRODUCT-BACKLOG.md#cf-029) | PATCH | `/notifications/{notificationId}` | Session + CSRF | ReminderPatch | 200 Notification |

The landing page and theme preference require no API endpoint. The dashboard consumes application statistics in Sprint 4 (CF-023), and Sprint 6 tests and releases the existing contract (CF-031–CF-037). CF-017 includes verified email change and self-service account deletion with re-authentication and explicit confirmation. No new task IDs or iterations are introduced. Private CV retrieval is proxied through the API.

## Request and response schemas

These names are planning references, with field lengths and filter bounds below. Unresolved policy details are listed at the end.

| Schema | Fields and validation |
| --- | --- |
| Health | `status` is `ok` when the service is available. Unavailable checks, if enabled, return 503. Exclude dependency credentials and topology. |
| RegisterInput, LoginInput | `email` and `password`. Validate and normalize email. Registration rejects fewer than 12 characters. Login validates bounded input and uses generic failures. Enforce a safe upper bound before password hashing and resolve the exact bound before implementation. |
| SessionView | `user` with `id`, `name` and `email`; `csrfToken` distinct from the cookie credential. `absoluteExpiresAt` gives the hard limit. Idle expiry stays enforced by the server. |
| ResetRequestInput, ResetConfirmInput | Request takes `email`. Confirmation takes `token` and `newPassword` of at least 12 characters. Token expiry is 15 minutes and consumption is atomic. Old credentials and active sessions are invalidated on success as specified in the architecture. |
| GenericMessage | `message` with public wording independent of known or unknown account in recovery. Registration also proposes the same response for new or duplicate addresses, pending review. |
| Profile, ProfilePatch | Output includes `id`, `name`, `email`, `university`, `degree`, `careerInterests`, `timeZone`. PATCH accepts all but `id` and `email`. Email changes use the separate verification endpoints. The four editable text fields are provisionally nullable. Time zone must be a supported IANA name and defaults to `Asia/Colombo`. |
| EmailChangeRequest, EmailChangeConfirm | Request takes `newEmail` and starts delivery to the proposed address. Confirmation takes `token`, is owner-bound, single-use and expiring, and verifies address control before swapping the current email. Reject a newly occupied address at confirmation. Delivery provider and expiry are provisional. |
| AccountDeletionInput | JSON contains `currentPassword` and an explicit `confirmDeletion: true`. Validate a fresh password check, session, CSRF and request limits. After durable deletion intent and successful database changes, revoke all sessions and clear the cookie. Private object cleanup follows the retention and restore strategy. |
| ApplicationInput, ApplicationPatch | `company` and `role` are required for creation. `appliedDate` may be absent or null for Saved only. `opportunityUrl` and `notes` optional and nullable. Roles and companies are nonblank. Allow only HTTP or HTTPS URLs. Update stage via the dedicated endpoint. Initial stage is proposed as SAVED. |
| Application, StageInput, StageEvent | Application includes its ID, submitted fields, current `stage`, and creation and update instants. StageInput contains `stage` and may provide `appliedDate` when leaving Saved. Reject transitions to any other stage unless a date exists or is provided atomically. A non-Saved PATCH cannot clear the date. StageEvent contains `id`, `fromStage` (nullable for an initial event), `toStage`, and `changedAt`. Validate permitted transitions before committing. |
| ApplicationFilters, AppliedDateRange | List accepts optional `q` (company or role, combined with `stage`) and optional `stage`. Statistics accepts optional `from` and `to` inclusive applied dates. Reject reversed ranges. Dated filters exclude undated Saved records; unfiltered statistics include them. |
| ApplicationStatistics | `total` and `byStage` keyed by every supported stage, including zero values. Both use the same owner scope and applied-date boundaries. |
| CalendarRange, InterviewInput, InterviewPatch | Calendar requires `from` (inclusive) and `to` (exclusive) as offset-bearing instants. Propose a maximum range of 93 days. Input takes `scheduledAt` and optional nullable `notes`. PATCH accepts either field. API rejects edits to canceled items. |
| Interview | `id`, `applicationId`, `scheduledAt`, nullable `notes` and `canceledAt`. DELETE cancels the appointment. Calendar omits canceled rows, while direct owner lookup may show their canceled state. |
| SkillInput, Skill | Input takes nonblank `name`. Output adds `id`. Reject duplicates using the approved owner-scoped normalization rule. |
| GoalInput, GoalPatch, Goal | Input takes nonblank `title`, `targetDate` and `status`. PATCH permits subsets. Output adds `id`. Proposed statuses are PLANNED, IN_PROGRESS, COMPLETED. |
| UploadInput, Document | Multipart contains exactly one `file` part. Accept PDF only and validate server-side file signature, content and the 5,000,000-byte limit. Output contains `id`, `displayName`, `mediaType`, `sizeBytes`, and `uploadedAt`. Download responds with `application/pdf` and an attachment disposition. |
| ReminderInput, ReminderPatch, Notification | Input takes nonblank `message` and `dueDate`. PATCH accepts those fields and `completed: true` to complete a reminder, without changing an existing completion timestamp. Output includes `id`, `applicationId`, `message`, `dueDate`, nullable `completedAt`, and derived `state` (UPCOMING, DUE, OVERDUE, COMPLETED). |
| ReminderFilters | Optional `applicationId` and derived `state`. Default list excludes completed reminders. Use the owner's configured local date to classify pending reminders and freeze the effective date across pages of a given result. |

Stage codes are `SAVED`, `APPLIED`, `SHORTLISTED`, `INTERVIEW_SCHEDULED`, `OFFER_RECEIVED`, `REJECTED`, and `WITHDRAWN`. The UI uses the exact display labels in FR-009. Changing stage and writing its history is atomic. Creating or canceling an interview does not implicitly change application stage under this proposal. The default stage is proposed as SAVED. Undated Saved records are approved, and all other stages require an applied date.

Proposed validation bounds for review include 120 characters for names, titles, company and role, 2,000 for notes and career interests, and 100 for search. Choose specific field limits, normalization, URL rules, and upload parsing policy before implementation and verify them through the applicable backlog tasks.

### Example application request and response

```http
POST /api/v1/applications
Content-Type: application/json
X-CSRF-Token: <session-bound token>

{"company":"Example Studio","role":"Frontend intern"}
```

```json
{
  "data": {
    "id": "03333fcb-0235-46f3-9b8a-d7f555cb7be7",
    "company": "Example Studio",
    "role": "Frontend intern",
    "appliedDate": null,
    "opportunityUrl": null,
    "notes": null,
    "stage": "SAVED",
    "createdAt": "2026-12-02T08:30:00Z",
    "updatedAt": "2026-12-02T08:30:00Z"
  }
}
```

## Errors

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Check the highlighted fields.",
    "requestId": "cf-example-001",
    "fields": [{"path": "company", "message": "Enter a company name."}]
  }
}
```

| Status | Public code and use |
| ---: | --- |
| 400 | MALFORMED_REQUEST for invalid JSON, route/query syntax, or malformed cursor. |
| 401 | AUTH_REQUIRED for missing, revoked, or expired sessions. INVALID_CREDENTIALS for wrong passwords and unknown accounts with the same public response. |
| 403 | REQUEST_FORBIDDEN for origin or CSRF failures. Non-owned resource lookups use 404. |
| 404 | NOT_FOUND for missing or non-owned records and inaccessible document content. |
| 409 | CONFLICT for invalid stage transitions, duplicate skills, or incompatible current state. |
| 413 | PAYLOAD_TOO_LARGE for a file over the limit or a request exceeding its body limit. |
| 415 | UNSUPPORTED_MEDIA_TYPE for an unsupported request media type. |
| 422 | VALIDATION_FAILED for invalid known fields, invalid PDF content, or unusable reset token. Use the same reset error for expired, used, or unknown tokens. |
| 429 | RATE_LIMITED with `Retry-After` where available. Avoid disclosures about account existence. |
| 500 or 503 | INTERNAL_ERROR or SERVICE_UNAVAILABLE with sanitized guidance and request correlation. |

## Traceability and open contract decisions

| Sprint | API requirement coverage |
| --- | --- |
| S1 | TR-002 and NFR-008 for health and sanitized errors. FR-001 is public frontend scope. |
| S2 | FR-002–FR-007 and NFR-003–NFR-005 for accounts, sessions, recovery, and profile. |
| S3 | FR-008–FR-011, NFR-004 and NFR-011 for application management and atomic history. |
| S4 | FR-012–FR-015 and NFR-011 for statistics, interviews, and local calendar dates. |
| S5 | FR-016–FR-019 and NFR-004, NFR-006 and NFR-010 for career records, reminders, and private files. FR-020 is browser-local. |
| S6 | NFR-009 and NFR-012 for integrated verification and release evidence. |

Confirm provider and public authentication throttling, email verification token lifetime, registration messaging, permitted stage transitions, optional application/profile fields, goal states, skill normalization, time-zone boundary handling, and storage and backup policy. Endpoint naming, page limits, validation bounds, and initial-stage behavior are proposed decisions, with existing requirement IDs, task IDs, and sprint assignments preserved.
