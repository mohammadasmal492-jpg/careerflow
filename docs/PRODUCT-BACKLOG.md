# CareerFlow product backlog

This backlog follows the six approved GitHub Project iterations and preserves the approved titles and identifiers for CF-001 through CF-011. New task IDs start at CF-012. Estimates use 1, 2, 3, 5, or 8 points.

| Sprint | Approved name | Dedicated branch |
| ---: | --- | --- |
| 1 | Planning & Foundation | `sprint-01/planning-foundation` |
| 2 | Authentication & Profile | `sprint-02/authentication-profile` |
| 3 | Application Management | `sprint-03/application-management` |
| 4 | Dashboard & Interviews | `sprint-04/dashboard-interviews` |
| 5 | Career Management | `sprint-05/career-management` |
| 6 | Testing & Deployment | `sprint-06/testing-deployment` |

## Status and GitHub reconciliation

Sprint 1 is the current planning sprint. It uses **Todo** for work pending verification. Sprints 2–6 use **Backlog**. Estimated totals include all approved scope, including reported setup work. High and Medium express delivery priority, and Module indicates functional ownership. Confirm the exact field options and existing issue links before any approved GitHub updates.

The repository clone and configured origin are local evidence for [CF-001](#cf-001). The owner reported that the Project Board, iterations, and fields are configured for [CF-002](#cf-002). The branch preparation added root guidance for [CF-007](#cf-007). All three remain Todo pending verification of every acceptance criterion. Each GitHub issue link is pending reconciliation against the existing open and closed issues and project items. Reuse matches by ID and scope, and preserve the existing iterations and fields.

Follow the branch rules in [AGENTS.md](../AGENTS.md) and use the [sprint backlog](SPRINT-BACKLOG.md) for sprint goals and totals. Record evidence when marking a task Done.

## Issue drafts

<a id="cf-001"></a>

### CF-001 — Create GitHub repository

| Field | Value |
| --- | --- |
| Sprint | 1 · Planning & Foundation |
| Priority | High |
| Story Points | 1 |
| Module | Project Planning |
| Status | Todo |
| Depends on | None |
| GitHub issue | Pending reconciliation |

**Description**

Establish the canonical GitHub repository and verify the local clone targets it.

**User story**

As a maintainer, I want to have a canonical source repository so I can review the project history in one place.

**Acceptance criteria**

- [ ] Verify the GitHub repository exists at the approved owner and path.
- [ ] Confirm the local clone points to that repository and the default branch is main.

<a id="cf-002"></a>

### CF-002 — Configure Agile Project Board

| Field | Value |
| --- | --- |
| Sprint | 1 · Planning & Foundation |
| Priority | High |
| Story Points | 2 |
| Module | Project Planning |
| Status | Todo |
| Depends on | [CF-001](#cf-001) |
| GitHub issue | Pending reconciliation |

**Description**

Verify the board the owner configured is ready to track work under the existing roadmap.

**User story**

As a maintainer, I want to plan work in the existing GitHub Project so I can track scope and delivery across six iterations.

**Acceptance criteria**

- [ ] Verify the existing board has all six approved iterations.
- [ ] Verify the configured status, priority, points, iteration, and module fields.

<a id="cf-003"></a>

### CF-003 — Define SRS and requirements

| Field | Value |
| --- | --- |
| Sprint | 1 · Planning & Foundation |
| Priority | High |
| Story Points | 3 |
| Module | Requirements |
| Status | Todo |
| Depends on | [CF-002](#cf-002) |
| GitHub issue | Pending reconciliation |

**Description**

Capture the requirements in an SRS that guides design and provides inputs for release verification.

**User story**

As a stakeholder, I want to review agreed product requirements so I can validate what CareerFlow will deliver.

**Acceptance criteria**

- [ ] Document users, scope, functional and nonfunctional requirements, and exclusions.
- [ ] Map requirements to the approved sprint roadmap and record review feedback.

<a id="cf-004"></a>

### CF-004 — Design UI/UX wireframes

| Field | Value |
| --- | --- |
| Sprint | 1 · Planning & Foundation |
| Priority | High |
| Story Points | 3 |
| Module | Design |
| Status | Todo |
| Depends on | [CF-003](#cf-003) |
| GitHub issue | Pending reconciliation |

**Description**

Document navigation and screen layouts before frontend initialization.

**User story**

As a student, I want to review the core screens before implementation so I can see how to navigate key workflows.

**Acceptance criteria**

- [ ] Provide annotated wireframes for the landing page and core authenticated screens.
- [ ] Show mobile and desktop layouts plus key empty and error states.

<a id="cf-005"></a>

### CF-005 — Design system architecture

| Field | Value |
| --- | --- |
| Sprint | 1 · Planning & Foundation |
| Priority | High |
| Story Points | 3 |
| Module | Architecture |
| Status | Todo |
| Depends on | [CF-003](#cf-003) |
| GitHub issue | Pending reconciliation |

**Description**

Define the system's components, integration boundaries, and key design decisions.

**User story**

As a developer, I want to understand component boundaries and request flows so I can implement features consistently.

**Acceptance criteria**

- [ ] Document frontend, backend, database, and deployment boundaries.
- [ ] Diagram authentication and a representative request and record major design decisions.

<a id="cf-006"></a>

### CF-006 — Design database ERD

| Field | Value |
| --- | --- |
| Sprint | 1 · Planning & Foundation |
| Priority | High |
| Story Points | 3 |
| Module | Database |
| Status | Todo |
| Depends on | [CF-003](#cf-003), [CF-005](#cf-005) |
| GitHub issue | Pending reconciliation |

**Description**

Model the data required by the approved features and document ownership relationships.

**User story**

As a developer, I want to review the domain relationships so I can implement consistent persistence.

**Acceptance criteria**

- [ ] Show entities, primary and foreign keys, ownership, and cardinalities.
- [ ] Cover accounts, applications, interviews, skills, goals, CV metadata, and reminders.

<a id="cf-007"></a>

### CF-007 — Configure Codex and AGENTS.md

| Field | Value |
| --- | --- |
| Sprint | 1 · Planning & Foundation |
| Priority | High |
| Story Points | 2 |
| Module | Project Planning |
| Status | Todo |
| Depends on | [CF-002](#cf-002) |
| GitHub issue | Pending reconciliation |

**Description**

Record the sprint and Git workflow in the repository so Codex and contributors can follow the same rules.

**User story**

As a maintainer, I want to record the approved working rules so contributors follow the same sprint and Git process.

**Acceptance criteria**

- [ ] Verify AGENTS.md records all six exact branch names and the reviewed-main workflow.
- [ ] Confirm the guidance is available from the repository root and review it against the approved rules.

<a id="cf-008"></a>

### CF-008 — Initialize frontend project

| Field | Value |
| --- | --- |
| Sprint | 1 · Planning & Foundation |
| Priority | High |
| Story Points | 3 |
| Module | Frontend |
| Status | Todo |
| Depends on | [CF-004](#cf-004), [CF-005](#cf-005), [CF-007](#cf-007) |
| GitHub issue | Pending reconciliation |

**Description**

Set up the frontend entry point and document the local build workflow.

**User story**

As a developer, I want to run the frontend from a fresh clone so I can build the approved interface.

**Acceptance criteria**

- [ ] Document install, run, and build commands.
- [ ] Verify the development server and production build succeed with the documented runtime.

<a id="cf-009"></a>

### CF-009 — Initialize backend project

| Field | Value |
| --- | --- |
| Sprint | 1 · Planning & Foundation |
| Priority | High |
| Story Points | 3 |
| Module | Backend |
| Status | Todo |
| Depends on | [CF-005](#cf-005), [CF-007](#cf-007) |
| GitHub issue | Pending reconciliation |

**Description**

Set up the backend entry point and document the local startup workflow.

**User story**

As a developer, I want to run a local API so I can implement feature endpoints on a consistent baseline.

**Acceptance criteria**

- [ ] Document startup and environment variables with placeholders.
- [ ] Verify a health endpoint returns success and invalid startup configuration gives a clear error.

<a id="cf-010"></a>

### CF-010 — Configure PostgreSQL and Prisma

| Field | Value |
| --- | --- |
| Sprint | 1 · Planning & Foundation |
| Priority | High |
| Story Points | 3 |
| Module | Database |
| Status | Todo |
| Depends on | [CF-006](#cf-006), [CF-009](#cf-009) |
| GitHub issue | Pending reconciliation |

**Description**

Connect the backend to PostgreSQL through Prisma and establish a reproducible migration baseline.

**User story**

As a developer, I want to initialize the local database from migrations so I can reproduce the application schema.

**Acceptance criteria**

- [ ] Configure Prisma for PostgreSQL with credentials supplied through the environment.
- [ ] Apply the baseline migration to an empty database and document the verification.

<a id="cf-011"></a>

### CF-011 — Develop responsive landing page

| Field | Value |
| --- | --- |
| Sprint | 1 · Planning & Foundation |
| Priority | High |
| Story Points | 5 |
| Module | Frontend |
| Status | Todo |
| Depends on | [CF-004](#cf-004), [CF-008](#cf-008) |
| GitHub issue | Pending reconciliation |

**Description**

Build the public landing page from the approved responsive wireframes.

**User story**

As a visitor, I want to understand CareerFlow on any device so I can decide whether to use the application.

**Acceptance criteria**

- [ ] Render the approved content and navigation at mobile and desktop widths.
- [ ] Verify keyboard access and meaningful labels on interactive elements.

<a id="cf-012"></a>

### CF-012 — Implement user registration

| Field | Value |
| --- | --- |
| Sprint | 2 · Authentication & Profile |
| Priority | High |
| Story Points | 5 |
| Module | Authentication |
| Status | Backlog |
| Depends on | [CF-008](#cf-008), [CF-009](#cf-009), [CF-010](#cf-010) |
| GitHub issue | Pending reconciliation |

**Description**

Provide the registration form and account creation endpoint with input validation.

**User story**

As a student, I want to create an account so I can keep my career records private.

**Acceptance criteria**

- [ ] Accept valid registration data and reject malformed or duplicate submissions.
- [ ] Store a hashed password and keep it out of API responses.

<a id="cf-013"></a>

### CF-013 — Establish secure session handling

| Field | Value |
| --- | --- |
| Sprint | 2 · Authentication & Profile |
| Priority | High |
| Story Points | 3 |
| Module | Authentication |
| Status | Backlog |
| Depends on | [CF-012](#cf-012) |
| GitHub issue | Pending reconciliation |

**Description**

Set the session lifecycle and credential handling rules used by the authentication flows.

**User story**

As a student, I want to have a secure session so my account stays protected.

**Acceptance criteria**

- [ ] Configure session expiry and secure transport and cookie settings where applicable.
- [ ] Verify invalid and expired sessions fail and credentials stay out of logs.

<a id="cf-014"></a>

### CF-014 — Implement login and logout

| Field | Value |
| --- | --- |
| Sprint | 2 · Authentication & Profile |
| Priority | High |
| Story Points | 5 |
| Module | Authentication |
| Status | Backlog |
| Depends on | [CF-013](#cf-013) |
| GitHub issue | Pending reconciliation |

**Description**

Connect the sign-in and sign-out interface to the session lifecycle.

**User story**

As a student, I want to sign in and sign out so I can access my workspace and end my session.

**Acceptance criteria**

- [ ] Valid credentials establish a session and invalid credentials show generic feedback.
- [ ] Logging out invalidates the session and returns the user to a public page.

<a id="cf-015"></a>

### CF-015 — Protect private routes

| Field | Value |
| --- | --- |
| Sprint | 2 · Authentication & Profile |
| Priority | High |
| Story Points | 3 |
| Module | Authentication |
| Status | Backlog |
| Depends on | [CF-014](#cf-014) |
| GitHub issue | Pending reconciliation |

**Description**

Apply authentication guards to the private workspace and API entry points.

**User story**

As a student, I want to restrict access to my workspace so my career information stays private.

**Acceptance criteria**

- [ ] Require authentication at both the UI and API boundaries.
- [ ] Verify anonymous requests fail and signed-in users can access the intended routes.

<a id="cf-016"></a>

### CF-016 — Implement password reset

| Field | Value |
| --- | --- |
| Sprint | 2 · Authentication & Profile |
| Priority | High |
| Story Points | 5 |
| Module | Authentication |
| Status | Backlog |
| Depends on | [CF-013](#cf-013) |
| GitHub issue | Pending reconciliation |

**Description**

Add a password recovery flow that protects account existence and limits token use.

**User story**

As a student, I want to reset a forgotten password so I can regain account access.

**Acceptance criteria**

- [ ] Return a generic response for reset requests and deliver instructions through the configured channel.
- [ ] Verify reset tokens are expiring and single-use and the new password works.

<a id="cf-017"></a>

### CF-017 — Implement user profile management

| Field | Value |
| --- | --- |
| Sprint | 2 · Authentication & Profile |
| Priority | Medium |
| Story Points | 5 |
| Module | Profile |
| Status | Backlog |
| Depends on | [CF-015](#cf-015) |
| GitHub issue | Pending reconciliation |

**Description**

Provide a private profile screen and persistence for the fields approved in the SRS. The owner-directed scope update adds verified email changes and self-service account deletion to this existing Sprint 2 task.

**User story**

As a student, I want to view and edit my profile so my identity and career information stay current.

**Acceptance criteria**

- [ ] Persist approved profile fields and validate inputs.
- [ ] Restrict reads and updates to the authenticated account. Verify the new email before replacing the existing one.
- [ ] Require re-authentication and explicit confirmation for self-service account deletion. Verify sessions are revoked and owned data is inaccessible.

<a id="cf-018"></a>

### CF-018 — Implement internship application CRUD

| Field | Value |
| --- | --- |
| Sprint | 3 · Application Management |
| Priority | High |
| Story Points | 8 |
| Module | Applications |
| Status | Backlog |
| Depends on | [CF-010](#cf-010), [CF-015](#cf-015) |
| GitHub issue | Pending reconciliation |

**Description**

Add the application data model, authenticated CRUD operations, and tracker interface.

**User story**

As a student, I want to create, list, update, and delete applications so I can maintain an accurate tracker.

**Acceptance criteria**

- [ ] Persist company, role, and optional opportunity information. Allow Saved applications without an applied date. Require a date outside Saved and when transitioning out of Saved.
- [ ] Validate writes, confirm deletes, and verify cross-account access is denied.

<a id="cf-019"></a>

### CF-019 — Track application status changes

| Field | Value |
| --- | --- |
| Sprint | 3 · Application Management |
| Priority | High |
| Story Points | 3 |
| Module | Applications |
| Status | Backlog |
| Depends on | [CF-018](#cf-018) |
| GitHub issue | Pending reconciliation |

**Description**

Add recruiting stage transitions and maintain a timestamped application history.

**User story**

As a student, I want to record recruiting progress so I can see the latest status and when it changed.

**Acceptance criteria**

- [ ] Support the approved stages and persist timestamped changes.
- [ ] Display the current stage and verify status history survives reload.

<a id="cf-020"></a>

### CF-020 — Add application search and filtering

| Field | Value |
| --- | --- |
| Sprint | 3 · Application Management |
| Priority | Medium |
| Story Points | 3 |
| Module | Applications |
| Status | Backlog |
| Depends on | [CF-018](#cf-018), [CF-019](#cf-019) |
| GitHub issue | Pending reconciliation |

**Description**

Provide combined search and filter controls on the tracker list.

**User story**

As a student, I want to find relevant applications so I can focus on the opportunities I need.

**Acceptance criteria**

- [ ] Search company and role and combine search with status filters.
- [ ] Verify reset results and a clear no-results state.

<a id="cf-021"></a>

### CF-021 — Build the application detail view

| Field | Value |
| --- | --- |
| Sprint | 3 · Application Management |
| Priority | High |
| Story Points | 3 |
| Module | Applications |
| Status | Backlog |
| Depends on | [CF-018](#cf-018), [CF-019](#cf-019) |
| GitHub issue | Pending reconciliation |

**Description**

Add an owned application detail screen with its fields and stage history.

**User story**

As a student, I want to open a single application so I can review its details and status history.

**Acceptance criteria**

- [ ] Show stored application fields, current status, and timestamped history.
- [ ] Handle missing or inaccessible records without revealing other users' data.

<a id="cf-022"></a>

### CF-022 — Implement the statistics API

| Field | Value |
| --- | --- |
| Sprint | 4 · Dashboard & Interviews |
| Priority | High |
| Story Points | 5 |
| Module | Analytics |
| Status | Backlog |
| Depends on | [CF-019](#cf-019) |
| GitHub issue | Pending reconciliation |

**Description**

Aggregate application statistics for the authenticated dashboard.

**User story**

As a student, I want to get accurate statistics for my applications so I can assess my search progress.

**Acceptance criteria**

- [ ] Return totals and stage counts only for owned records.
- [ ] Verify empty results and date boundaries against known fixtures.

<a id="cf-023"></a>

### CF-023 — Build dashboard analytics

| Field | Value |
| --- | --- |
| Sprint | 4 · Dashboard & Interviews |
| Priority | High |
| Story Points | 5 |
| Module | Dashboard |
| Status | Backlog |
| Depends on | [CF-022](#cf-022) |
| GitHub issue | Pending reconciliation |

**Description**

Build the dashboard view using the statistics API and accessible metric displays.

**User story**

As a student, I want to view my application activity at a glance so I can identify where to focus.

**Acceptance criteria**

- [ ] Render total and stage metrics from the statistics API.
- [ ] Provide loading, failure, and empty states plus text equivalents for charts.

<a id="cf-024"></a>

### CF-024 — Implement interview scheduling

| Field | Value |
| --- | --- |
| Sprint | 4 · Dashboard & Interviews |
| Priority | High |
| Story Points | 5 |
| Module | Interviews |
| Status | Backlog |
| Depends on | [CF-021](#cf-021) |
| GitHub issue | Pending reconciliation |

**Description**

Add interview records tied to applications and controls to manage their schedule.

**User story**

As a student, I want to schedule and update application interviews so I can keep interview details current.

**Acceptance criteria**

- [ ] Create, edit, and cancel interviews with a date, time, and optional notes.
- [ ] Validate application ownership and display dates in the expected time zone.

<a id="cf-025"></a>

### CF-025 — Build the interview calendar

| Field | Value |
| --- | --- |
| Sprint | 4 · Dashboard & Interviews |
| Priority | Medium |
| Story Points | 5 |
| Module | Interviews |
| Status | Backlog |
| Depends on | [CF-024](#cf-024) |
| GitHub issue | Pending reconciliation |

**Description**

Display scheduled interviews in a calendar that reflects the user's local dates.

**User story**

As a student, I want to view my upcoming interviews on a calendar so I can plan around scheduled interviews.

**Acceptance criteria**

- [ ] Display scheduled interviews on the correct local dates and link them to details.
- [ ] Verify navigation, no-event states, and updates after editing or cancellation.

<a id="cf-026"></a>

### CF-026 — Manage profile skills

| Field | Value |
| --- | --- |
| Sprint | 5 · Career Management |
| Priority | Medium |
| Story Points | 3 |
| Module | Skills |
| Status | Backlog |
| Depends on | [CF-017](#cf-017) |
| GitHub issue | Pending reconciliation |

**Description**

Add a profile skills editor and persist each student's skills.

**User story**

As a student, I want to add and remove skills so I can maintain my career profile.

**Acceptance criteria**

- [ ] Persist an owned skill list and allow adding, editing, and removing entries.
- [ ] Reject empty or duplicate skill names according to documented matching rules.

<a id="cf-027"></a>

### CF-027 — Manage career goals

| Field | Value |
| --- | --- |
| Sprint | 5 · Career Management |
| Priority | Medium |
| Story Points | 5 |
| Module | Career Goals |
| Status | Backlog |
| Depends on | [CF-017](#cf-017) |
| GitHub issue | Pending reconciliation |

**Description**

Provide a career-goal workspace with target dates and progress tracking.

**User story**

As a student, I want to set goals and track their progress so I can plan my professional development.

**Acceptance criteria**

- [ ] Create, edit, and delete goals with a target date and progress status.
- [ ] Verify completed goals and changes persist across sessions.

<a id="cf-028"></a>

### CF-028 — Implement secure CV uploads

| Field | Value |
| --- | --- |
| Sprint | 5 · Career Management |
| Priority | High |
| Story Points | 5 |
| Module | CV Management |
| Status | Backlog |
| Depends on | [CF-017](#cf-017) |
| GitHub issue | Pending reconciliation |

**Description**

Store CV files privately and enforce upload validation and download authorization.

**User story**

As a student, I want to upload and manage my CV privately so I can keep my application materials available.

**Acceptance criteria**

- [ ] Validate file type and size and store uploaded files privately.
- [ ] Verify only the owner can retrieve or delete a file and that rejected uploads leave no accessible file.

<a id="cf-029"></a>

### CF-029 — Implement application reminders

| Field | Value |
| --- | --- |
| Sprint | 5 · Career Management |
| Priority | High |
| Story Points | 5 |
| Module | Reminders |
| Status | Backlog |
| Depends on | [CF-021](#cf-021) |
| GitHub issue | Pending reconciliation |

**Description**

Add an in-app reminder workflow tied to application deadlines and follow-ups.

**User story**

As a student, I want to set reminders for application follow-ups and deadlines so I can act on time.

**Acceptance criteria**

- [ ] Create, edit, and complete dated reminders associated with owned applications.
- [ ] Show due and overdue reminders separately and exclude completed reminders from active lists.

<a id="cf-030"></a>

### CF-030 — Implement light and dark mode

| Field | Value |
| --- | --- |
| Sprint | 5 · Career Management |
| Priority | Medium |
| Story Points | 3 |
| Module | Accessibility |
| Status | Backlog |
| Depends on | [CF-023](#cf-023), [CF-025](#cf-025) |
| GitHub issue | Pending reconciliation |

**Description**

Provide a persistent light or dark theme choice across the app.

**User story**

As a student, I want to choose light or dark mode so I can use the workspace in my preferred theme.

**Acceptance criteria**

- [ ] Apply the selected theme throughout public and authenticated pages and persist the preference.
- [ ] Check readable contrast and visible focus in both modes.

<a id="cf-031"></a>

### CF-031 — Add integration and end-to-end tests

| Field | Value |
| --- | --- |
| Sprint | 6 · Testing & Deployment |
| Priority | High |
| Story Points | 5 |
| Module | Quality |
| Status | Backlog |
| Depends on | [CF-016](#cf-016), [CF-020](#cf-020), [CF-024](#cf-024), [CF-026](#cf-026), [CF-027](#cf-027), [CF-028](#cf-028), [CF-029](#cf-029), [CF-030](#cf-030) |
| GitHub issue | Pending reconciliation |

**Description**

Add automated checks across service boundaries and browser workflows.

**User story**

As a maintainer, I want to verify core workflows with repeatable tests so I can catch regressions before release.

**Acceptance criteria**

- [ ] Cover registration, password reset, applications, scheduling, and career workflows.
- [ ] Use isolated test data and verify successful runs from a clean environment.

<a id="cf-032"></a>

### CF-032 — Review application security

| Field | Value |
| --- | --- |
| Sprint | 6 · Testing & Deployment |
| Priority | High |
| Story Points | 5 |
| Module | Security |
| Status | Backlog |
| Depends on | [CF-016](#cf-016), [CF-021](#cf-021), [CF-022](#cf-022), [CF-025](#cf-025), [CF-026](#cf-026), [CF-027](#cf-027), [CF-028](#cf-028), [CF-029](#cf-029) |
| GitHub issue | Pending reconciliation |

**Description**

Review private data handling and identity controls using isolated test accounts.

**User story**

As a maintainer, I want to verify sensitive workflows and account isolation so I can release with reviewed security controls.

**Acceptance criteria**

- [ ] Verify session, reset, attachment, and cross-account authorization controls using separate test accounts.
- [ ] Record findings with severity, remediation criteria, and verification evidence.

<a id="cf-033"></a>

### CF-033 — Fix and retest release-blocking bugs

| Field | Value |
| --- | --- |
| Sprint | 6 · Testing & Deployment |
| Priority | High |
| Story Points | 5 |
| Module | Quality |
| Status | Backlog |
| Depends on | [CF-031](#cf-031), [CF-032](#cf-032) |
| GitHub issue | Pending reconciliation |

**Description**

Resolve release-blocking findings and keep evidence of regression checks.

**User story**

As a maintainer, I want to resolve issues found during testing and review so I can approve a stable release candidate.

**Acceptance criteria**

- [ ] Record fixes against reproducible findings and retest affected workflows.
- [ ] Verify open release blockers are resolved before sign-off.

<a id="cf-034"></a>

### CF-034 — Configure GitHub Actions

| Field | Value |
| --- | --- |
| Sprint | 6 · Testing & Deployment |
| Priority | High |
| Story Points | 3 |
| Module | CI/CD |
| Status | Backlog |
| Depends on | [CF-008](#cf-008), [CF-009](#cf-009), [CF-031](#cf-031) |
| GitHub issue | Pending reconciliation |

**Description**

Set up GitHub Actions for pull-request validation.

**User story**

As a maintainer, I want to validate pull requests automatically so I can review consistent build and test results.

**Acceptance criteria**

- [ ] Run dependency installation, checks, builds, and tests with pinned runtime configuration.
- [ ] Verify a failed check fails the workflow and secrets stay out of logs.

<a id="cf-035"></a>

### CF-035 — Deploy and verify the release candidate

| Field | Value |
| --- | --- |
| Sprint | 6 · Testing & Deployment |
| Priority | High |
| Story Points | 5 |
| Module | Deployment |
| Status | Backlog |
| Depends on | [CF-033](#cf-033), [CF-034](#cf-034) |
| GitHub issue | Pending reconciliation |

**Description**

Deploy the reviewed candidate after approval and verify the hosted revision.

**User story**

As a maintainer, I want to deploy the approved revision so I can validate the hosted application.

**Acceptance criteria**

- [ ] Obtain deployment approval and deploy an identified revision with environment-managed secrets and migrations.
- [ ] Verify health and a core workflow and record the revision and rollback steps. Rehearse restoring in isolation and reconciling account and document deletions before reopening.

<a id="cf-036"></a>

### CF-036 — Complete final project documentation

| Field | Value |
| --- | --- |
| Sprint | 6 · Testing & Deployment |
| Priority | Medium |
| Story Points | 3 |
| Module | Documentation |
| Status | Backlog |
| Depends on | [CF-033](#cf-033), [CF-034](#cf-034), [CF-035](#cf-035) |
| GitHub issue | Pending reconciliation |

**Description**

Document how to run, test, and evaluate the finished application.

**User story**

As a portfolio reviewer, I want to understand and run CareerFlow so I can evaluate the implementation and reproduce setup.

**Acceptance criteria**

- [ ] Document setup, architecture, workflow, tests, and deployment with synthetic examples.
- [ ] Verify the setup instructions from a clean checkout.

<a id="cf-037"></a>

### CF-037 — Prepare and publish release v1.0.0

| Field | Value |
| --- | --- |
| Sprint | 6 · Testing & Deployment |
| Priority | High |
| Story Points | 2 |
| Module | Release |
| Status | Backlog |
| Depends on | [CF-035](#cf-035), [CF-036](#cf-036) |
| GitHub issue | Pending reconciliation |

**Description**

Prepare the release notes and publish the approved application version after authorization.

**User story**

As a maintainer, I want to publish the approved release so reviewers can identify the tested version.

**Acceptance criteria**

- [ ] Record the approved revision, test evidence, known limitations, and release notes.
- [ ] After approval, verify the v1.0.0 tag and release point to the approved deployed revision.
