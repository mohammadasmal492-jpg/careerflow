# CareerFlow requirements catalog

Draft 0.3 · 2 December 2026 · CF-003 · Sprint 1 · Pending owner review

This catalog is the source for requirement statements, acceptance criteria, and dependencies. The [SRS](SRS.md) explains the system context and verification strategy. Task links point to the [approved product backlog](PRODUCT-BACKLOG.md), and S1–S6 refer to the [approved sprint backlog](SPRINT-BACKLOG.md). Multiple task links identify requirements that span design, implementation, or verification. Requirement dependencies identify prerequisite capabilities and constraints. The backlog continues to govern task sequencing.

## MoSCoW priorities

| Priority | Meaning | Application to this draft |
| --- | --- | --- |
| Must | Required for the approved release | Approved features, core protection, and release evidence |
| Should | Important target whose deferral requires owner review | No requirement assigned this priority in this revision |
| Could | Candidate for a later release if approved | Optional profile fields and personalization beyond the baseline |
| Won't this release | Outside the approved v1.0.0 scope | External calendar sync, job-board integrations, and automated application submission |

## Scope boundaries

**In scope.** Project planning, requirements, design and foundation; public landing page; account registration, authentication, recovery and private profile; application tracking, stage history, search and details; application analytics and interview scheduling and calendar; skills, career goals, private CV management, in-app reminders, and light and dark themes; integration and end-to-end tests, security review, bug fixes, CI, deployment, final documentation, and v1.0.0 release.

**Out of scope for v1.0.0.** Recruiter accounts, employer portals, shared workspaces, job-board integrations, application submission automation, external calendar synchronization, native mobile apps, AI-based CV scoring, and email or push reminders. Delivery of a password-reset message through the selected channel remains in scope. Out-of-scope features have no delivery task or sprint assignment.

## Business requirements

<a id="br-001"></a>

### BR-001 — Approved delivery roadmap

Deliver the approved six-sprint portfolio release through the existing project and branch workflow.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-001](PRODUCT-BACKLOG.md#cf-001) (S1), [CF-002](PRODUCT-BACKLOG.md#cf-002) (S1), [CF-003](PRODUCT-BACKLOG.md#cf-003) (S1), [CF-007](PRODUCT-BACKLOG.md#cf-007) (S1)
- **Requirement dependencies** · None
- **Acceptance** · Review the roadmap, task IDs, estimates, and branch strategy against the approved backlog. Record owner review before closing CF-003.

<a id="br-002"></a>

### BR-002 — Student-owned private workspace

Give each student one private place to manage internship applications and related career records.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-015](PRODUCT-BACKLOG.md#cf-015) (S2), [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3), [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6)
- **Requirement dependencies** · [NFR-004](#nfr-004), [NFR-010](#nfr-010)
- **Acceptance** · Demonstrate a student journey with synthetic data and confirm another account cannot view the records.

<a id="br-003"></a>

### BR-003 — Reviewable release

Provide a reproducible portfolio release with evidence and owner approval.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-033](PRODUCT-BACKLOG.md#cf-033) (S6), [CF-035](PRODUCT-BACKLOG.md#cf-035) (S6), [CF-036](PRODUCT-BACKLOG.md#cf-036) (S6), [CF-037](PRODUCT-BACKLOG.md#cf-037) (S6)
- **Requirement dependencies** · [NFR-009](#nfr-009), [NFR-012](#nfr-012)
- **Acceptance** · A reviewer can follow the setup documentation and match the release evidence to the approved revision.

## User requirements

<a id="ur-001"></a>

### UR-001 — Discover the product and access an account

Visitors and account holders need to understand the product, sign in, and recover access.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-011](PRODUCT-BACKLOG.md#cf-011) (S1), [CF-012](PRODUCT-BACKLOG.md#cf-012) (S2), [CF-014](PRODUCT-BACKLOG.md#cf-014) (S2), [CF-016](PRODUCT-BACKLOG.md#cf-016) (S2)
- **Requirement dependencies** · [FR-001](#fr-001), [FR-002](#fr-002), [FR-004](#fr-004), [FR-006](#fr-006)
- **Acceptance** · Demonstrate discovery, registration, sign-in, logout, and recovery with synthetic accounts.

<a id="ur-002"></a>

### UR-002 — Organize applications and interviews

Students need to find opportunities, review progress, and plan interviews.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3), [CF-019](PRODUCT-BACKLOG.md#cf-019) (S3), [CF-020](PRODUCT-BACKLOG.md#cf-020) (S3), [CF-021](PRODUCT-BACKLOG.md#cf-021) (S3), [CF-025](PRODUCT-BACKLOG.md#cf-025) (S4)
- **Requirement dependencies** · [FR-008](#fr-008), [FR-009](#fr-009), [FR-010](#fr-010), [FR-011](#fr-011), [FR-015](#fr-015)
- **Acceptance** · Demonstrate the journey from recording an application through locating its scheduled interview.

<a id="ur-003"></a>

### UR-003 — Manage career development

Students need to manage career records, follow-ups, and presentation preferences.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-017](PRODUCT-BACKLOG.md#cf-017) (S2), [CF-026](PRODUCT-BACKLOG.md#cf-026) (S5), [CF-027](PRODUCT-BACKLOG.md#cf-027) (S5), [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5), [CF-029](PRODUCT-BACKLOG.md#cf-029) (S5), [CF-030](PRODUCT-BACKLOG.md#cf-030) (S5)
- **Requirement dependencies** · [FR-007](#fr-007), [FR-016](#fr-016), [FR-017](#fr-017), [FR-018](#fr-018), [FR-019](#fr-019), [FR-020](#fr-020)
- **Acceptance** · Demonstrate profile edits, a skill, a completed goal, a private CV, a due reminder, and a persisted theme preference.

<a id="ur-004"></a>

### UR-004 — Understand progress

Students need readable statistics for their application pipeline.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-022](PRODUCT-BACKLOG.md#cf-022) (S4), [CF-023](PRODUCT-BACKLOG.md#cf-023) (S4)
- **Requirement dependencies** · [FR-012](#fr-012), [FR-013](#fr-013)
- **Acceptance** · Compare the dashboard to a known dataset and find matching stage totals with or without a chart.

## Functional requirements

<a id="fr-001"></a>

### FR-001 — Public landing page

The system shall present CareerFlow’s purpose and public navigation on a responsive landing page.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-011](PRODUCT-BACKLOG.md#cf-011) (S1)
- **Requirement dependencies** · None
- **Acceptance** · At 320 px and 1440 px, a signed-out visitor can read the approved content and use the public navigation by keyboard. Sprint 1 action links lead to existing public sections or the repository. The page identifies account and workspace features as planned and has no sign-in or sign-up actions before those features are available.

<a id="fr-002"></a>

### FR-002 — Account registration

The system shall allow registration with a valid email and a password of at least 12 characters, and enforce account uniqueness.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-012](PRODUCT-BACKLOG.md#cf-012) (S2)
- **Requirement dependencies** · [TR-002](#tr-002), [TR-003](#tr-003), [NFR-003](#nfr-003)
- **Acceptance** · A valid email and a 12-character password pass length validation. An 11-character password and invalid email are rejected. Duplicate submissions for the same normalized email produce at most one account. Credentials and hashes are excluded from responses.

<a id="fr-003"></a>

### FR-003 — Session lifecycle

The system shall use secure session-based authentication with Secure and HttpOnly cookies in production. Sessions expire at 24 hours from issuance or after 30 minutes of inactivity, whichever comes first.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-013](PRODUCT-BACKLOG.md#cf-013) (S2)
- **Requirement dependencies** · [FR-002](#fr-002), [NFR-003](#nfr-003)
- **Acceptance** · With a controlled clock, verify denial at 24 hours despite recent activity and at 30 minutes of inactivity despite a younger session. Confirm activity cannot extend the absolute limit, production cookies use Secure and HttpOnly, and revoked sessions return 401.

<a id="fr-004"></a>

### FR-004 — Sign in and sign out

The system shall let account holders sign in and end their current session.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-014](PRODUCT-BACKLOG.md#cf-014) (S2)
- **Requirement dependencies** · [FR-003](#fr-003)
- **Acceptance** · Valid credentials reach the private workspace. Unknown accounts and incorrect passwords receive the same public failure response. After logout the previously valid session is rejected.

<a id="fr-005"></a>

### FR-005 — Private route access

The system shall require authentication for private screens and API operations.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-015](PRODUCT-BACKLOG.md#cf-015) (S2)
- **Requirement dependencies** · [FR-004](#fr-004), [NFR-004](#nfr-004)
- **Acceptance** · Direct navigation while signed out redirects to sign-in. A direct API call without valid credentials returns 401 and no protected data. A valid session reaches the same resource if authorized.

<a id="fr-006"></a>

### FR-006 — Password recovery

The system shall deliver a single-use password reset token expiring 15 minutes after issuance through the configured channel. Replacement passwords shall be at least 12 characters.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-016](PRODUCT-BACKLOG.md#cf-016) (S2)
- **Requirement dependencies** · [FR-003](#fr-003), [NFR-005](#nfr-005)
- **Acceptance** · Known and unknown accounts receive the same public response. A valid token before expiry changes the password once. At 15 minutes, expiry is enforced, and reuse and 11-character replacement passwords fail. The old password and pre-reset sessions are rejected after success.

<a id="fr-007"></a>

### FR-007 — Private profile

The system shall show the account owner their name, email, university, degree, and career interests. It shall support profile edits and a configurable account time zone defaulting to Asia/Colombo. Verify a proposed new email before replacing the existing one. Provide self-service account deletion after re-authentication and explicit confirmation.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-017](PRODUCT-BACKLOG.md#cf-017) (S2)
- **Requirement dependencies** · [FR-005](#fr-005)
- **Acceptance** · Verify all five fields are shown. Edit and reload the name, university, degree, and career interests; confirm the existing email stays active until control of the new address is verified, and reject invalid, expired, or reused verification credentials. Verify account deletion rejects an incorrect password or missing confirmation. Successful deletion revokes sessions and makes owned records and documents inaccessible. A new account uses Asia/Colombo; a valid replacement persists and an invalid zone is rejected. A second account cannot view or modify the profile.

<a id="fr-008"></a>

### FR-008 — Application records

The system shall allow students to create, list, update, and delete their own internship applications. A Saved application may omit its applied date. Other stages require an applied date.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3)
- **Requirement dependencies** · [FR-005](#fr-005), [TR-003](#tr-003)
- **Acceptance** · Company and role survive reload. A Saved record can be created and returned with no applied date. Verify a non-Saved record or a transition out of Saved fails without an applied date, and a supplied date survives reload. Canceling deletion preserves the record. Confirming deletion removes it from normal retrieval under the agreed retention policy.

<a id="fr-009"></a>

### FR-009 — Application status history

The system shall use these application stages: Saved, Applied, Shortlisted, Interview Scheduled, Offer Received, Rejected, and Withdrawn. It shall store the current stage and timestamp stage changes in UTC.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-019](PRODUCT-BACKLOG.md#cf-019) (S3)
- **Requirement dependencies** · [FR-008](#fr-008)
- **Acceptance** · Verify each approved stage is recognized. A permitted change updates the stage and creates one UTC history entry atomically. Unsupported values do not change either record. On reload, timestamps display in the account time zone.

<a id="fr-010"></a>

### FR-010 — Application search and filtering

The system shall support company and role search combined with a status filter.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-020](PRODUCT-BACKLOG.md#cf-020) (S3)
- **Requirement dependencies** · [FR-008](#fr-008), [FR-009](#fr-009)
- **Acceptance** · For a seeded list, text and status constraints return their intersection. Reset restores the unfiltered owned list, and zero matches produce an explicit no-results state.

<a id="fr-011"></a>

### FR-011 — Application details

The system shall show an owned application’s saved fields, stage, and dated history.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-021](PRODUCT-BACKLOG.md#cf-021) (S3)
- **Requirement dependencies** · [FR-008](#fr-008), [FR-009](#fr-009)
- **Acceptance** · The detail view matches the saved record and the history appears in a consistent order. Missing and non-owned IDs produce the same user-facing unavailable state.

<a id="fr-012"></a>

### FR-012 — Statistics API

The API shall provide totals and counts by current stage for owned applications with an optional applied-date range. A dated filter excludes undated Saved records, and unfiltered totals include them.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-022](PRODUCT-BACKLOG.md#cf-022) (S4)
- **Requirement dependencies** · [FR-009](#fr-009)
- **Acceptance** · Fixture data verifies correct totals, inclusive date bounds, and zero results for empty ranges. A second account’s records never contribute. Verify that an undated Saved record appears only in unfiltered results. Reversed date bounds are rejected.

<a id="fr-013"></a>

### FR-013 — Dashboard analytics

The system shall show the student’s total and stage counts from the statistics API.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-023](PRODUCT-BACKLOG.md#cf-023) (S4)
- **Requirement dependencies** · [FR-012](#fr-012)
- **Acceptance** · Visible totals match the API fixture. Loading, empty, and failure states are distinguishable. Any chart has an equivalent textual presentation.

<a id="fr-014"></a>

### FR-014 — Interview scheduling

The system shall allow students to schedule, edit, and cancel interviews tied to their owned applications, storing scheduled instants in UTC.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-024](PRODUCT-BACKLOG.md#cf-024) (S4)
- **Requirement dependencies** · [FR-011](#fr-011)
- **Acceptance** · Create and reload a time and optional notes. Change the account time zone and verify the displayed local time changes while the instant remains the same. Rescheduling and cancellation update the active schedule. Another account’s writes are denied.

<a id="fr-015"></a>

### FR-015 — Interview calendar

The system shall display scheduled interviews on calendar dates in the user’s configured time zone, defaulting to Asia/Colombo.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-025](PRODUCT-BACKLOG.md#cf-025) (S4)
- **Requirement dependencies** · [FR-014](#fr-014)
- **Acceptance** · Verify an interview near UTC midnight appears on the correct date in Asia/Colombo and moves to the correct date when the account uses another zone. Calendar navigation, owned details, edits, and cancellations work.

<a id="fr-016"></a>

### FR-016 — Skills management

The system shall let students add, edit, and remove skills from their private profile.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-026](PRODUCT-BACKLOG.md#cf-026) (S5)
- **Requirement dependencies** · [FR-007](#fr-007)
- **Acceptance** · Skill changes persist. Empty names and duplicates under the approved normalization rule are rejected without changing the list.

<a id="fr-017"></a>

### FR-017 — Career goals

The system shall let students create, update, and delete private career goals with target dates and progress states.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-027](PRODUCT-BACKLOG.md#cf-027) (S5)
- **Requirement dependencies** · [FR-007](#fr-007)
- **Acceptance** · A dated goal remains visible after a new session. A progress update persists and deletion removes the goal from the active list. Invalid dates or states are rejected.

<a id="fr-018"></a>

### FR-018 — Private CV management

The system shall allow the server-authorized owner to upload, retrieve, and delete private PDF CVs up to 5 MB per file (5,000,000 bytes).

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5)
- **Requirement dependencies** · [FR-007](#fr-007), [NFR-006](#nfr-006)
- **Acceptance** · A valid PDF at the byte limit is accepted and available only to its owner. Non-PDF and oversized files leave no retrievable file. Document or account deletion ends live retrieval, subject to documented backup retention.

<a id="fr-019"></a>

### FR-019 — Application reminders

The system shall notify students in-app about dated reminders on their owned applications and support creating, editing, and completing reminders.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-029](PRODUCT-BACKLOG.md#cf-029) (S5)
- **Requirement dependencies** · [FR-011](#fr-011)
- **Acceptance** · Given a fixed clock and a configured time zone, in-app notifications distinguish due-today and overdue reminders. Completed reminders leave the active list. Edits persist and notifications are scoped to the owner.

<a id="fr-020"></a>

### FR-020 — Light and dark themes

The system shall let users switch between light and dark themes across public and private views.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-030](PRODUCT-BACKLOG.md#cf-030) (S5)
- **Requirement dependencies** · [FR-013](#fr-013), [FR-015](#fr-015), [NFR-001](#nfr-001)
- **Acceptance** · Both themes apply to representative public and private routes and the selection survives reload in the same browser. Both themes pass the contrast and focus checks.

## Non-functional requirements

<a id="nfr-001"></a>

### NFR-001 — Accessible interaction

CareerFlow shall target WCAG 2.2 Level AA across in-scope pages and complete user journeys.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-004](PRODUCT-BACKLOG.md#cf-004) (S1), [CF-011](PRODUCT-BACKLOG.md#cf-011) (S1), [CF-023](PRODUCT-BACKLOG.md#cf-023) (S4), [CF-030](PRODUCT-BACKLOG.md#cf-030) (S5), [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6)
- **Requirement dependencies** · [TR-001](#tr-001)
- **Acceptance** · Review applicable Level A and AA criteria with automated checks and manual keyboard, screen-reader, focus, reflow, target-size, form, and accessible authentication tests. Test both themes and verify normal text contrast of at least 4.5:1, large text at least 3:1, and applicable non-text contrast at least 3:1. Record findings and resolve applicable failures before release.

<a id="nfr-002"></a>

### NFR-002 — Responsive layout and browser support

Core journeys shall work in the latest two stable versions of Chrome, Firefox, Edge, and Safari at the time of verification.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-004](PRODUCT-BACKLOG.md#cf-004) (S1), [CF-008](PRODUCT-BACKLOG.md#cf-008) (S1), [CF-011](PRODUCT-BACKLOG.md#cf-011) (S1), [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6)
- **Requirement dependencies** · [TR-001](#tr-001)
- **Acceptance** · Record exact browser versions, operating systems, and tested viewports. Verify core journeys across the browser matrix and check layout at 320, 390, 768, and 1440 CSS px without clipped actions, unreachable controls, or page-level horizontal scrolling at the reflow width.

<a id="nfr-003"></a>

### NFR-003 — Credential and session protection

Production authentication shall use HTTPS and Secure, HttpOnly session cookies. Passwords shall use a salted adaptive one-way hash and the 12-character minimum.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-012](PRODUCT-BACKLOG.md#cf-012) (S2), [CF-013](PRODUCT-BACKLOG.md#cf-013) (S2), [CF-014](PRODUCT-BACKLOG.md#cf-014) (S2), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6)
- **Requirement dependencies** · [TR-002](#tr-002)
- **Acceptance** · Inspect production cookie flags and HTTPS, verify password and session secrets are absent from logs and responses, and confirm expired or revoked sessions fail. Exercise both the 30-minute idle and 24-hour absolute limits.

<a id="nfr-004"></a>

### NFR-004 — Private data isolation

Every private operation shall enforce authorization at the server boundary.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-015](PRODUCT-BACKLOG.md#cf-015) (S2), [CF-017](PRODUCT-BACKLOG.md#cf-017) (S2), [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3), [CF-021](PRODUCT-BACKLOG.md#cf-021) (S3), [CF-022](PRODUCT-BACKLOG.md#cf-022) (S4), [CF-024](PRODUCT-BACKLOG.md#cf-024) (S4), [CF-025](PRODUCT-BACKLOG.md#cf-025) (S4), [CF-026](PRODUCT-BACKLOG.md#cf-026) (S5), [CF-027](PRODUCT-BACKLOG.md#cf-027) (S5), [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5), [CF-029](PRODUCT-BACKLOG.md#cf-029) (S5), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6)
- **Requirement dependencies** · [TR-002](#tr-002), [TR-003](#tr-003)
- **Acceptance** · For each implemented private resource type, test anonymous and two-account access on applicable read, list, write, delete, and file operations. Observe zero non-owner disclosures or successful writes.

<a id="nfr-005"></a>

### NFR-005 — Recovery abuse protection

The service shall limit abuse of sign-in and recovery without exposing account existence.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-013](PRODUCT-BACKLOG.md#cf-013) (S2), [CF-016](PRODUCT-BACKLOG.md#cf-016) (S2), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6)
- **Requirement dependencies** · [TR-002](#tr-002)
- **Acceptance** · Known and unknown addresses receive identical public reset status and message. At 15 minutes the token is rejected, and replay after use fails. Verify configured throttling for repeated requests.

<a id="nfr-006"></a>

### NFR-006 — Upload safety

Require PDF content validated server-side and enforce a 5 MB maximum per file (5,000,000 bytes). Store accepted files privately behind server-side authorization.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6)
- **Requirement dependencies** · [TR-002](#tr-002), [TR-003](#tr-003)
- **Acceptance** · Reject non-PDF content, mismatched file signatures, and 5,000,001-byte files. A valid 5,000,000-byte PDF is retrievable only by its owner. Rejected uploads leave no accessible artifact.

<a id="nfr-007"></a>

### NFR-007 — Largest Contentful Paint

The public landing page and representative private entry pages shall achieve LCP of 2.5 seconds or less under documented test conditions.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3), [CF-020](PRODUCT-BACKLOG.md#cf-020) (S3), [CF-022](PRODUCT-BACKLOG.md#cf-022) (S4), [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6)
- **Requirement dependencies** · [TR-002](#tr-002), [TR-003](#tr-003)
- **Acceptance** · Run at least 10 cold-cache navigations per route and device profile on the release build. Report p75 LCP by route and mobile or desktop profile, with a limit of 2.5 seconds for each. Record browser version, viewport, CPU and network settings, environment, revision, fixture, and authentication setup. Cover the landing page, application list, and dashboard once those routes are available.

<a id="nfr-008"></a>

### NFR-008 — Error recovery and diagnostics

The service shall return actionable, sanitized errors and preserve consistent state on failed writes.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-009](PRODUCT-BACKLOG.md#cf-009) (S1), [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3), [CF-023](PRODUCT-BACKLOG.md#cf-023) (S4), [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6), [CF-035](PRODUCT-BACKLOG.md#cf-035) (S6)
- **Requirement dependencies** · [TR-002](#tr-002)
- **Acceptance** · For invalid input and simulated service failures, verify structured errors without stack traces or secrets. A failed status transition leaves both stage and history unchanged. Failed uploads leave no retrievable artifact. The UI offers retry where safe.

<a id="nfr-009"></a>

### NFR-009 — Reproducible build and release

The project shall support repeatable local setup, automated validation, and revision-identifiable releases.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-008](PRODUCT-BACKLOG.md#cf-008) (S1), [CF-009](PRODUCT-BACKLOG.md#cf-009) (S1), [CF-010](PRODUCT-BACKLOG.md#cf-010) (S1), [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6), [CF-034](PRODUCT-BACKLOG.md#cf-034) (S6), [CF-035](PRODUCT-BACKLOG.md#cf-035) (S6), [CF-036](PRODUCT-BACKLOG.md#cf-036) (S6), [CF-037](PRODUCT-BACKLOG.md#cf-037) (S6)
- **Requirement dependencies** · None
- **Acceptance** · On a clean checkout, recorded setup and migrations succeed, and required CI checks pass. Verify a deliberate failing test fails CI and that deployment, acceptance evidence, and the approved release tag identify the same revision.

<a id="nfr-010"></a>

### NFR-010 — Data minimization and retention

Collect data needed for approved purposes. Keep an accepted CV until document or account deletion, subject to documented backup retention. Reconcile account and document deletions before reopening a restored environment.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-005](PRODUCT-BACKLOG.md#cf-005) (S1), [CF-006](PRODUCT-BACKLOG.md#cf-006) (S1), [CF-017](PRODUCT-BACKLOG.md#cf-017) (S2), [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3), [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6), [CF-036](PRODUCT-BACKLOG.md#cf-036) (S6)
- **Requirement dependencies** · [TR-003](#tr-003)
- **Acceptance** · Verify live CV retrieval ends after document deletion and after account deletion. Restore a snapshot taken before a synthetic account deletion and a synthetic document deletion, replay deletion records in isolation, and verify neither deleted account data nor deleted CVs can be accessed before reopening. Use synthetic verification and portfolio data.

<a id="nfr-011"></a>

### NFR-011 — Data integrity and date handling

Store instants in UTC and display them in the account’s configured time zone, defaulting to Asia/Colombo. Preserve date-only values, ownership, and transactional integrity.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-006](PRODUCT-BACKLOG.md#cf-006) (S1), [CF-010](PRODUCT-BACKLOG.md#cf-010) (S1), [CF-019](PRODUCT-BACKLOG.md#cf-019) (S3), [CF-022](PRODUCT-BACKLOG.md#cf-022) (S4), [CF-024](PRODUCT-BACKLOG.md#cf-024) (S4), [CF-025](PRODUCT-BACKLOG.md#cf-025) (S4), [CF-029](PRODUCT-BACKLOG.md#cf-029) (S5), [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6)
- **Requirement dependencies** · [TR-003](#tr-003)
- **Acceptance** · Verify stored UTC instants render correctly near midnight in the default and a second configured zone. Confirm date-only values stay on the original calendar date, orphan records are rejected, and interrupted stage updates roll back.

<a id="nfr-012"></a>

### NFR-012 — Release evidence and risk closure

A release shall have recorded functional, security, and deployment evidence before owner approval.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6), [CF-033](PRODUCT-BACKLOG.md#cf-033) (S6), [CF-035](PRODUCT-BACKLOG.md#cf-035) (S6), [CF-036](PRODUCT-BACKLOG.md#cf-036) (S6), [CF-037](PRODUCT-BACKLOG.md#cf-037) (S6)
- **Requirement dependencies** · None
- **Acceptance** · For the release candidate, verify zero open release-blocking defects, passing required checks, a sanitized security review, a hosted smoke test, and documented rollback steps. Record the owner’s approval and candidate identifier.

## Technical requirements

<a id="tr-001"></a>

### TR-001 — Approved client stack

Use React, TypeScript, Vite, and Tailwind CSS for the browser client.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-004](PRODUCT-BACKLOG.md#cf-004) (S1), [CF-005](PRODUCT-BACKLOG.md#cf-005) (S1), [CF-008](PRODUCT-BACKLOG.md#cf-008) (S1), [CF-011](PRODUCT-BACKLOG.md#cf-011) (S1)
- **Requirement dependencies** · None
- **Acceptance** · Verify the approved stack in the project configuration and build the client from the documented command.

<a id="tr-002"></a>

### TR-002 — Approved service and interface stack

Use Node.js and Express to expose a REST API.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-005](PRODUCT-BACKLOG.md#cf-005) (S1), [CF-009](PRODUCT-BACKLOG.md#cf-009) (S1)
- **Requirement dependencies** · None
- **Acceptance** · Start the service from documented commands, call the health endpoint, and verify invalid required configuration fails with a sanitized diagnostic.

<a id="tr-003"></a>

### TR-003 — Approved persistence stack

Use PostgreSQL and Prisma for relational data and versioned schema migrations.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-005](PRODUCT-BACKLOG.md#cf-005) (S1), [CF-006](PRODUCT-BACKLOG.md#cf-006) (S1), [CF-010](PRODUCT-BACKLOG.md#cf-010) (S1)
- **Requirement dependencies** · [TR-002](#tr-002)
- **Acceptance** · Apply migrations to an empty PostgreSQL instance via documented commands and verify expected schema creation.

<a id="tr-004"></a>

### TR-004 — Approved source and verification tools

Use Git and GitHub for version control and review, GitHub Actions for CI, and Vitest and Playwright for automated verification.

- **MoSCoW** · Must
- **Approved tasks and sprints** · [CF-001](PRODUCT-BACKLOG.md#cf-001) (S1), [CF-007](PRODUCT-BACKLOG.md#cf-007) (S1), [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6), [CF-034](PRODUCT-BACKLOG.md#cf-034) (S6)
- **Requirement dependencies** · [TR-001](#tr-001), [TR-002](#tr-002)
- **Acceptance** · Verify repeatable Vitest and Playwright runs and a GitHub Actions check against the same source revision.

## Review and change control

The owner reviews verification conditions and remaining implementation decisions in the [SRS decision register](SRS.md#18-assumptions-dependencies-and-open-decisions). Record the decision, affected requirement IDs, and resulting acceptance changes before the affected sprint begins. Any change to the approved roadmap requires owner approval. Revision 0.3 records the owner’s approval to add verified email changes and re-authenticated account deletion to the existing CF-017 scope, permit undated Saved applications, and require restore reconciliation. No requirement IDs or sprint mappings changed. Work-item closure remains pending approval.
