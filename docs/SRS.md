# CareerFlow software requirements specification

## 1. Document control and version history

| Field | Value |
| --- | --- |
| Document ID | CF-SRS |
| Version | 0.3 |
| Date | 2 December 2026 |
| Work item | [CF-003](PRODUCT-BACKLOG.md#cf-003), Sprint 1 |
| Status | Draft submitted for project owner review |
| Intended readers | Project owner, internship reviewers, developers, and testers |
| Companion records | [Requirements catalog](REQUIREMENTS.md), [product backlog](PRODUCT-BACKLOG.md), [sprint backlog](SPRINT-BACKLOG.md) |

| Version | Date | Change | Review |
| --- | --- | --- | --- |
| 0.1 | 2 December 2026 | Initial scope, requirements, acceptance criteria, and traceability | Initial review draft |
| 0.2 | 2 December 2026 | Incorporated owner decisions on authentication, profile, CVs, time zones, reminders, browser support, LCP, accessibility, stages, and landing actions | Closure pending approval |
| 0.3 | 2 December 2026 | Owner-directed updates for Saved dates, verified email changes, account deletion, and restore reconciliation | Closure pending approval |

## 2. Introduction

CareerFlow is a browser-based internship and career management application for students and job seekers. This specification uses an IEEE 29148-inspired structure for describing the system, its constraints, and its verification plan. The requirements catalog holds the normative statements and detailed acceptance criteria. Section 18 records the owner’s decisions and the remaining implementation choices.

## 3. Purpose

The SRS establishes a reviewable baseline for the approved v1.0.0 scope. It gives subsequent sprint work a common description of user behavior, data ownership, interfaces, and acceptance evidence.

## 4. Project scope

| Sprint | Approved name | Scope |
| ---: | --- | --- |
| 1 | Planning & Foundation | Planning, SRS, wireframes, architecture, ERD, repository guidance, frontend and backend initialization, PostgreSQL and Prisma setup, and a responsive landing page |
| 2 | Authentication & Profile | Registration, secure sessions, sign-in and sign-out, password recovery, protected routes, and private profile |
| 3 | Application Management | Application CRUD, stage history, search and filtering, and application details |
| 4 | Dashboard & Interviews | Statistics API, dashboard analytics, interview scheduling, and interview calendar |
| 5 | Career Management | Skills, goals, private CV management, in-app application reminders, and light and dark mode |
| 6 | Testing & Deployment | Integration and end-to-end tests, security review, bug fixes, GitHub Actions, authorized deployment, final documentation, and v1.0.0 release |

The release excludes recruitment portals, team collaboration, external calendar sync, job discovery integrations, application submission automation, native mobile apps, AI review of CVs, and email or push application reminders.

## 5. Problem statement

Students often track applications, interview appointments, follow-up dates, and career documents across spreadsheets, notes, calendars, and folders. A fragmented record makes it harder to reconstruct application progress or notice a deadline. CareerFlow provides a private workspace for these related records and summarizes the data students enter.

## 6. Project objectives

- Demonstrate the full progression from public discovery and account creation to application tracking, interview scheduling, and career planning.
- Show consistent application totals and stages using a known dataset and preserve stage history across sessions.
- Protect career data and CV files through server-side access checks verified with two separate accounts.
- Provide a reproducible release with automated test results, setup documentation, and evidence tied to the approved revision.

## 7. Definitions and abbreviations

| Term | Meaning |
| --- | --- |
| SRS, FR, NFR | Software requirements specification, functional requirement, and non-functional requirement |
| BR, UR, TR | Business, user, and technical requirement |
| CRUD | Create, read, update, and delete |
| CV | Curriculum vitae |
| REST API | HTTP interface through which the browser reads resources and submits changes |
| ERD, ORM | Entity relationship diagram and object-relational mapper |
| LCP | Largest Contentful Paint |
| CI, E2E | Continuous integration and end-to-end testing |
| Owned record | Data associated with the authenticated account, directly or through its parent record |
| Stage | Current recruiting state of an application |
| Effective local date | Calendar date in the account’s configured time zone, defaulting to Asia/Colombo |
| MoSCoW | Must, Should, Could, and Won't this release |

## 8. Overall system description

A visitor opens CareerFlow in a browser. After signing in, a student uses the private workspace to manage applications and career records. The React client exchanges requests with the Express REST API. The API validates input and authorizes operations before accessing PostgreSQL through Prisma or a private file store. Password recovery uses an external delivery channel selected before implementation. Analytics derive from the student's saved applications. The interview calendar and reminders use application-linked data.

The logical boundary includes the browser client, API, relational data, and private CV storage. Service boundaries, topology, and implementation diagrams belong to CF-005. The physical schema belongs to CF-006.

## 9. Target users and user roles

| Role | Needs | Access |
| --- | --- | --- |
| Visitor | Understand the product and reach account workflows | Public landing page and available account entry points |
| Registered student or job seeker | Track applications, interviews, and personal career information | Own workspace, records, and files |
| Project maintainer | Verify, release, and diagnose the system | Repository and operational tooling according to assigned permissions |
| Portfolio reviewer | Review the documented product and demonstration | Public materials or a synthetic test account |

Maintainer is an operational role. The approved scope defines no privileged application role for browsing student records.

## 10. User stories and use cases

| Use case | User story | Preconditions and main flow | Alternative or outcome | Requirements |
| --- | --- | --- | --- | --- |
| UC-01 Discover and register | As a visitor, I want to understand CareerFlow and create an account so I can track my search. | Visitor opens the public page, selects registration when available, and submits valid details. | Invalid or duplicate details create no additional account. | FR-001, FR-002 |
| UC-02 Sign in and recover access | As a student, I want to sign in or recover access so I can use my private workspace. | Account holder signs in, uses a private page, then signs out. Recovery uses the configured delivery channel when needed. | Invalid credentials fail generically. An expired or reused reset credential fails. | FR-003–FR-006 |
| UC-03 Maintain an application | As a student, I want to track applications and their progress so I can find the right opportunity. | Signed-in student adds an application, records a stage change, searches for it, and opens details. | Invalid input preserves existing data. Unavailable records show a generic result. Deletion requires confirmation. | FR-008–FR-011 |
| UC-04 Review progress and plan interviews | As a student, I want to see my pipeline and appointments so I can plan my week. | Student views dashboard counts, schedules an interview against an application, and opens it from the calendar. | Empty data has a clear state. Rescheduling and cancellation update the calendar. | FR-012–FR-015 |
| UC-05 Manage career records | As a student, I want to maintain my profile, skills, goals, and CV so my career materials stay organized. | Student edits their profile, records a skill and goal, and uploads and retrieves a permitted CV. | Duplicate skills, invalid goals, and rejected files leave the previous state intact. | FR-007, FR-016–FR-018 |
| UC-06 Follow up and set preferences | As a student, I want to track reminders and choose a theme so I can manage my work comfortably. | Student creates a reminder, sees its due state, completes it, and changes the theme. | Completed reminders leave the active list. The theme survives reload. | FR-019, FR-020 |

## 11. Functional requirements

- [FR-001](REQUIREMENTS.md#fr-001) · **Public landing page.** The system shall present CareerFlow’s purpose and public navigation on a responsive landing page.
- [FR-002](REQUIREMENTS.md#fr-002) · **Account registration.** The system shall allow registration with a valid email and a password of at least 12 characters, and enforce account uniqueness.
- [FR-003](REQUIREMENTS.md#fr-003) · **Session lifecycle.** The system shall use secure session-based authentication with Secure and HttpOnly cookies in production. Sessions expire at 24 hours from issuance or after 30 minutes of inactivity, whichever comes first.
- [FR-004](REQUIREMENTS.md#fr-004) · **Sign in and sign out.** The system shall let account holders sign in and end their current session.
- [FR-005](REQUIREMENTS.md#fr-005) · **Private route access.** The system shall require authentication for private screens and API operations.
- [FR-006](REQUIREMENTS.md#fr-006) · **Password recovery.** The system shall deliver a single-use password reset token expiring 15 minutes after issuance through the configured channel. Replacement passwords shall be at least 12 characters.
- [FR-007](REQUIREMENTS.md#fr-007) · **Private profile.** The system shall show the account owner their name, email, university, degree, and career interests. It shall support profile edits and a configurable account time zone defaulting to Asia/Colombo. Verify a proposed new email before replacing the existing one. Provide self-service account deletion after re-authentication and explicit confirmation.
- [FR-008](REQUIREMENTS.md#fr-008) · **Application records.** The system shall allow students to create, list, update, and delete their own internship applications. A Saved application may omit its applied date. Other stages require an applied date.
- [FR-009](REQUIREMENTS.md#fr-009) · **Application status history.** The system shall use these application stages: Saved, Applied, Shortlisted, Interview Scheduled, Offer Received, Rejected, and Withdrawn. It shall store the current stage and timestamp stage changes in UTC.
- [FR-010](REQUIREMENTS.md#fr-010) · **Application search and filtering.** The system shall support company and role search combined with a status filter.
- [FR-011](REQUIREMENTS.md#fr-011) · **Application details.** The system shall show an owned application’s saved fields, stage, and dated history.
- [FR-012](REQUIREMENTS.md#fr-012) · **Statistics API.** The API shall provide totals and counts by current stage for owned applications with an optional applied-date range. A dated filter excludes undated Saved records, and unfiltered totals include them.
- [FR-013](REQUIREMENTS.md#fr-013) · **Dashboard analytics.** The system shall show the student’s total and stage counts from the statistics API.
- [FR-014](REQUIREMENTS.md#fr-014) · **Interview scheduling.** The system shall allow students to schedule, edit, and cancel interviews tied to their owned applications, storing scheduled instants in UTC.
- [FR-015](REQUIREMENTS.md#fr-015) · **Interview calendar.** The system shall display scheduled interviews on calendar dates in the user’s configured time zone, defaulting to Asia/Colombo.
- [FR-016](REQUIREMENTS.md#fr-016) · **Skills management.** The system shall let students add, edit, and remove skills from their private profile.
- [FR-017](REQUIREMENTS.md#fr-017) · **Career goals.** The system shall let students create, update, and delete private career goals with target dates and progress states.
- [FR-018](REQUIREMENTS.md#fr-018) · **Private CV management.** The system shall allow the server-authorized owner to upload, retrieve, and delete private PDF CVs up to 5 MB per file (5,000,000 bytes).
- [FR-019](REQUIREMENTS.md#fr-019) · **Application reminders.** The system shall notify students in-app about dated reminders on their owned applications and support creating, editing, and completing reminders.
- [FR-020](REQUIREMENTS.md#fr-020) · **Light and dark themes.** The system shall let users switch between light and dark themes across public and private views.

## 12. Non-functional requirements

The catalog defines measurement conditions and detailed pass criteria. These checks define planned verification for the approved targets.

| Requirement | Measurable acceptance summary |
| --- | --- |
| NFR-001 | WCAG 2.2 AA target with automated and manual checks of applicable criteria across complete journeys and both themes |
| NFR-002 | Latest two stable versions of Chrome, Firefox, Edge, and Safari, with tested versions and widths recorded |
| NFR-003 | HTTPS and Secure, HttpOnly production session cookies, a 12-character password minimum, and expiry at 24 hours or 30 minutes idle |
| NFR-004 | Zero observed data disclosures or unauthorized writes in anonymous and two-account verification |
| NFR-005 | Generic reset responses, verified throttling, single use, and expiry at 15 minutes |
| NFR-006 | Private, server-authorized PDF uploads with a 5 MB limit and rejection of invalid content and over-limit files |
| NFR-007 | p75 LCP of at most 2.5 seconds per selected route and device profile under documented cold-cache test conditions |
| NFR-008 | Sanitized validation and failure responses and no partial visible state after simulated write failures |
| NFR-009 | Successful clean setup, migration, and CI, with evidence that a failing test fails the workflow and release identifiers match |
| NFR-010 | CV retention through document or account deletion, subject to documented backup retention, with no live retrieval after deletion and isolated restore reconciliation for deleted accounts and documents |
| NFR-011 | UTC instants displayed in the configured account zone, default Asia/Colombo, plus stable date-only values and atomic writes |
| NFR-012 | Zero open release-blocking defects, passing required checks, documented security review, hosted smoke test, rollback steps, and owner approval |

## 13. External interface requirements

| Interface | Required behavior | Related requirements |
| --- | --- | --- |
| Browser and API | Use REST over HTTPS in deployment. Exchange structured JSON for ordinary resources, multipart form data for file upload, and an authorized attachment response for CV retrieval. | TR-002, FR-005, FR-012, FR-018 |
| PostgreSQL | Backend accesses relational records through Prisma. Migrations and configuration are reproducible. | TR-003, NFR-011 |
| Recovery delivery | Use the configured service to deliver a reset credential. Handle provider failure without changing the user-facing response based on account existence. | FR-006, NFR-005 |
| Private CV storage | Restrict storage and retrieval to authorized backend operations. Avoid public storage paths. | FR-018, NFR-006 |
| GitHub Actions | Run the required checks against an identified revision and make results available for review. | TR-004, NFR-009 |

The accessibility and LCP verification references are the [W3C WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/) and the [web.dev LCP measurement guide](https://web.dev/articles/lcp).

## 14. User interface requirements

Use a modern, professional SaaS interface with Inter typography, mobile-first layouts, consistent spacing and hierarchy, accessible forms and navigation, and reusable components. The approved light palette uses primary `#4F46E5`, background `#F8FAFC`, headings `#0F172A`, and surface `#FFFFFF`. Text and controls must satisfy NFR-001 in both themes. Show loading, empty, failure, and success states where applicable. Validation messages identify the relevant field and available correction. Sprint 1 actions lead to public content or the repository and account or workspace features are labeled as planned. Detailed layouts and component states are specified in [the CF-004 design](UI-UX-DESIGN.md).

## 15. Security and privacy requirements

- Protect every private API operation with server-side authentication and ownership checks. Browser route guards improve navigation and complement API enforcement.
- Enforce a minimum of 12 characters and hash passwords with a salted adaptive algorithm. Use HTTPS and Secure, HttpOnly session cookies in production with an appropriate SameSite setting and CSRF protection for writes. Enforce a maximum session lifetime of 24 hours and a 30-minute inactivity timeout on the server. Revoke sessions on logout or successful recovery as specified in the catalog.
- Generate single-use reset tokens that expire after 15 minutes. Protect their stored representation, limit repeated requests, and keep public responses generic.
- Accept PDFs only, up to 5 MB per file (5,000,000 bytes). Validate type, content signature, and byte count on the server. Keep files in private storage and authorize retrieval and deletion on the server. Serve CVs as attachments.
- Keep passwords, tokens, and CV contents out of diagnostics. Use synthetic test and demo data. Retain CVs until document or account deletion, subject to documented backup retention. Verify new email addresses before switching account identity. Require re-authentication and explicit confirmation to delete an account. Reconcile prior deletions while restoring in isolation.

## 16. Data requirements

| Data group | Minimum information and integrity expectations |
| --- | --- |
| Account, session, and recovery | Unique normalized email, password hash, and account reference for session or recovery state, with expiry and invalidation as applicable |
| Profile and skills | Account-owned name, email, university, degree, career interests, configured time zone, and skill names with an agreed duplicate rule |
| Applications and stage history | Owner, company, role, applied date (optional for Saved only), optional opportunity information, current stage, and timestamped stage changes linked to the application |
| Interviews | Application reference, scheduled instant, optional notes, and cancellation state or equivalent |
| Goals and reminders | Owned goal with target date and progress state. Reminder with application reference, due date, and completion state for in-app notification display |
| CV metadata | Owner, private storage identifier, original filename for display, file type, size, and upload time |
| Theme preference | Selected theme retained across reload in the same browser |

Preserve referential integrity and account ownership for child records. Keep applied, target, and due dates as calendar dates, and store instants in UTC and display them in the user’s configured IANA time zone, defaulting to Asia/Colombo. Handle linked records on application deletion under the approved lifecycle policy. D-04 and D-05 record remaining time-input and retention implementation decisions. CF-006 defines the physical model.

## 17. System constraints

- Client uses React, TypeScript, Vite, and Tailwind CSS. Server uses Node.js and Express with a REST API. Relational persistence uses PostgreSQL and Prisma.
- Source and review use Git and GitHub. CI uses GitHub Actions. Verification uses Vitest and Playwright as appropriate.
- Work stays within the approved six-sprint roadmap, on one dedicated branch per sprint. The owner approves any roadmap change, commit, push, merge, or deployment.
- The public landing page is a Sprint 1 deliverable. Account-dependent routes and behaviors arrive in their assigned sprints.

## 18. Assumptions, dependencies, and open decisions

Students maintain their own data, and dashboard quality depends on the records they enter. Development and verification assume access to a disposable PostgreSQL database and isolated synthetic accounts. Password recovery depends on the chosen delivery channel, CV management depends on private storage, and release verification depends on hosting, GitHub Actions access, and owner approval.

| Decision | Open question or scope boundary | Resolve before |
| --- | --- | --- |
| D-01 | Resolved. Sprint 1 actions navigate to public sections or the GitHub repository. Feature previews are labeled as planned or illustrative. | CF-004 and CF-011 |
| D-02 | Session, password, and reset limits are set. Select the reset delivery channel and provider, throttle limits, and cookie SameSite and CSRF policy. | CF-012, CF-013, CF-016 |
| D-03 | Profile fields and recruiting stages are set. Email changes require verification and self-service account deletion requires re-authentication and explicit confirmation under CF-017. Saved may omit the applied date. Confirm provider and verification token policy, required profile fields, optional application fields, allowed stage transitions, and goal states. | CF-006, CF-017–CF-019, CF-027 |
| D-04 | UTC storage and the configurable Asia/Colombo default are set. Confirm the handling of ambiguous or nonexistent local input times. Statistics use calendar applied dates. An applied-date filter excludes undated Saved records; an unfiltered total can include them. | CF-022, CF-024, CF-025, CF-029 |
| D-05 | PDFs up to 5 MB stay private until document or account deletion. Reconcile account and document deletions before a restored service reopens. Select the storage provider and backup retention window at the relevant implementation stage and confirm related-record cleanup. | CF-006, CF-018, CF-028, and before release |
| D-06 | The browser, LCP, and WCAG targets are set. Specify the release test environment, mobile and desktop profiles, and hosting provider before verification. | CF-031, CF-035 |
| D-07 | Confirm normalization for duplicate skill names and review the browser-local theme persistence baseline. | CF-026 and CF-030 |

The existing GitHub board and issue links remain unverified locally. That limits remote reconciliation while leaving this review draft usable against the approved local backlog.

## 19. Error handling requirements

| Condition | Expected behavior |
| --- | --- |
| Invalid fields or date range | Return a consistent client error with field-level details. Preserve valid input in the UI and leave stored data unchanged. |
| Missing, expired, or revoked session | Return 401 from private APIs and direct the user to sign in where applicable. |
| Missing or non-owned private record | Use the same unavailable response for those cases, typically 404 for a resource lookup. |
| Password recovery or sign-in failure | Use the generic feedback specified in FR-004 and FR-006. Keep infrastructure diagnostics internal. |
| Disallowed or oversized upload | Reject the request with an actionable message and leave no retrievable artifact. |
| Network or service interruption | Show a recoverable failure state where appropriate. Preserve in-progress input and avoid blind resubmission when the original write outcome is uncertain. |
| Unexpected service error | Return a sanitized error identifier or code and log diagnostic context without stack traces in client responses or private data in logs. |

## 20. Requirements traceability matrix

Each functional and non-functional requirement maps to existing work and a planned verification reference. S1–S6 refer to the approved iterations. Additional business, user, and technical traceability appears in the [requirements catalog](REQUIREMENTS.md).

| Requirement | Capability or quality target | Approved tasks and sprints | Planned verification ref |
| --- | --- | --- | --- |
| [FR-001](REQUIREMENTS.md#fr-001) | Public landing page | [CF-011](PRODUCT-BACKLOG.md#cf-011) (S1) | AT-001 |
| [FR-002](REQUIREMENTS.md#fr-002) | Account registration | [CF-012](PRODUCT-BACKLOG.md#cf-012) (S2) | AT-002 |
| [FR-003](REQUIREMENTS.md#fr-003) | Session lifecycle | [CF-013](PRODUCT-BACKLOG.md#cf-013) (S2) | AT-003 |
| [FR-004](REQUIREMENTS.md#fr-004) | Sign in and sign out | [CF-014](PRODUCT-BACKLOG.md#cf-014) (S2) | AT-004 |
| [FR-005](REQUIREMENTS.md#fr-005) | Private route access | [CF-015](PRODUCT-BACKLOG.md#cf-015) (S2) | AT-005 |
| [FR-006](REQUIREMENTS.md#fr-006) | Password recovery | [CF-016](PRODUCT-BACKLOG.md#cf-016) (S2) | AT-006 |
| [FR-007](REQUIREMENTS.md#fr-007) | Private profile | [CF-017](PRODUCT-BACKLOG.md#cf-017) (S2) | AT-007 |
| [FR-008](REQUIREMENTS.md#fr-008) | Application records | [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3) | AT-008 |
| [FR-009](REQUIREMENTS.md#fr-009) | Application status history | [CF-019](PRODUCT-BACKLOG.md#cf-019) (S3) | AT-009 |
| [FR-010](REQUIREMENTS.md#fr-010) | Application search and filtering | [CF-020](PRODUCT-BACKLOG.md#cf-020) (S3) | AT-010 |
| [FR-011](REQUIREMENTS.md#fr-011) | Application details | [CF-021](PRODUCT-BACKLOG.md#cf-021) (S3) | AT-011 |
| [FR-012](REQUIREMENTS.md#fr-012) | Statistics API | [CF-022](PRODUCT-BACKLOG.md#cf-022) (S4) | AT-012 |
| [FR-013](REQUIREMENTS.md#fr-013) | Dashboard analytics | [CF-023](PRODUCT-BACKLOG.md#cf-023) (S4) | AT-013 |
| [FR-014](REQUIREMENTS.md#fr-014) | Interview scheduling | [CF-024](PRODUCT-BACKLOG.md#cf-024) (S4) | AT-014 |
| [FR-015](REQUIREMENTS.md#fr-015) | Interview calendar | [CF-025](PRODUCT-BACKLOG.md#cf-025) (S4) | AT-015 |
| [FR-016](REQUIREMENTS.md#fr-016) | Skills management | [CF-026](PRODUCT-BACKLOG.md#cf-026) (S5) | AT-016 |
| [FR-017](REQUIREMENTS.md#fr-017) | Career goals | [CF-027](PRODUCT-BACKLOG.md#cf-027) (S5) | AT-017 |
| [FR-018](REQUIREMENTS.md#fr-018) | Private CV management | [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5) | AT-018 |
| [FR-019](REQUIREMENTS.md#fr-019) | Application reminders | [CF-029](PRODUCT-BACKLOG.md#cf-029) (S5) | AT-019 |
| [FR-020](REQUIREMENTS.md#fr-020) | Light and dark themes | [CF-030](PRODUCT-BACKLOG.md#cf-030) (S5) | AT-020 |
| [NFR-001](REQUIREMENTS.md#nfr-001) | Accessible interaction | [CF-004](PRODUCT-BACKLOG.md#cf-004) (S1), [CF-011](PRODUCT-BACKLOG.md#cf-011) (S1), [CF-023](PRODUCT-BACKLOG.md#cf-023) (S4), [CF-030](PRODUCT-BACKLOG.md#cf-030) (S5), [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6) | VT-001 |
| [NFR-002](REQUIREMENTS.md#nfr-002) | Responsive layout and browser support | [CF-004](PRODUCT-BACKLOG.md#cf-004) (S1), [CF-008](PRODUCT-BACKLOG.md#cf-008) (S1), [CF-011](PRODUCT-BACKLOG.md#cf-011) (S1), [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6) | VT-002 |
| [NFR-003](REQUIREMENTS.md#nfr-003) | Credential and session protection | [CF-012](PRODUCT-BACKLOG.md#cf-012) (S2), [CF-013](PRODUCT-BACKLOG.md#cf-013) (S2), [CF-014](PRODUCT-BACKLOG.md#cf-014) (S2), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6) | VT-003 |
| [NFR-004](REQUIREMENTS.md#nfr-004) | Private data isolation | [CF-015](PRODUCT-BACKLOG.md#cf-015) (S2), [CF-017](PRODUCT-BACKLOG.md#cf-017) (S2), [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3), [CF-021](PRODUCT-BACKLOG.md#cf-021) (S3), [CF-022](PRODUCT-BACKLOG.md#cf-022) (S4), [CF-024](PRODUCT-BACKLOG.md#cf-024) (S4), [CF-025](PRODUCT-BACKLOG.md#cf-025) (S4), [CF-026](PRODUCT-BACKLOG.md#cf-026) (S5), [CF-027](PRODUCT-BACKLOG.md#cf-027) (S5), [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5), [CF-029](PRODUCT-BACKLOG.md#cf-029) (S5), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6) | VT-004 |
| [NFR-005](REQUIREMENTS.md#nfr-005) | Recovery abuse protection | [CF-013](PRODUCT-BACKLOG.md#cf-013) (S2), [CF-016](PRODUCT-BACKLOG.md#cf-016) (S2), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6) | VT-005 |
| [NFR-006](REQUIREMENTS.md#nfr-006) | Upload safety | [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6) | VT-006 |
| [NFR-007](REQUIREMENTS.md#nfr-007) | Largest Contentful Paint | [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3), [CF-020](PRODUCT-BACKLOG.md#cf-020) (S3), [CF-022](PRODUCT-BACKLOG.md#cf-022) (S4), [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6) | VT-007 |
| [NFR-008](REQUIREMENTS.md#nfr-008) | Error recovery and diagnostics | [CF-009](PRODUCT-BACKLOG.md#cf-009) (S1), [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3), [CF-023](PRODUCT-BACKLOG.md#cf-023) (S4), [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6), [CF-035](PRODUCT-BACKLOG.md#cf-035) (S6) | VT-008 |
| [NFR-009](REQUIREMENTS.md#nfr-009) | Reproducible build and release | [CF-008](PRODUCT-BACKLOG.md#cf-008) (S1), [CF-009](PRODUCT-BACKLOG.md#cf-009) (S1), [CF-010](PRODUCT-BACKLOG.md#cf-010) (S1), [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6), [CF-034](PRODUCT-BACKLOG.md#cf-034) (S6), [CF-035](PRODUCT-BACKLOG.md#cf-035) (S6), [CF-036](PRODUCT-BACKLOG.md#cf-036) (S6), [CF-037](PRODUCT-BACKLOG.md#cf-037) (S6) | VT-009 |
| [NFR-010](REQUIREMENTS.md#nfr-010) | Data minimization and retention | [CF-005](PRODUCT-BACKLOG.md#cf-005) (S1), [CF-006](PRODUCT-BACKLOG.md#cf-006) (S1), [CF-017](PRODUCT-BACKLOG.md#cf-017) (S2), [CF-018](PRODUCT-BACKLOG.md#cf-018) (S3), [CF-028](PRODUCT-BACKLOG.md#cf-028) (S5), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6), [CF-036](PRODUCT-BACKLOG.md#cf-036) (S6) | VT-010 |
| [NFR-011](REQUIREMENTS.md#nfr-011) | Data integrity and date handling | [CF-006](PRODUCT-BACKLOG.md#cf-006) (S1), [CF-010](PRODUCT-BACKLOG.md#cf-010) (S1), [CF-019](PRODUCT-BACKLOG.md#cf-019) (S3), [CF-022](PRODUCT-BACKLOG.md#cf-022) (S4), [CF-024](PRODUCT-BACKLOG.md#cf-024) (S4), [CF-025](PRODUCT-BACKLOG.md#cf-025) (S4), [CF-029](PRODUCT-BACKLOG.md#cf-029) (S5), [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6) | VT-011 |
| [NFR-012](REQUIREMENTS.md#nfr-012) | Release evidence and risk closure | [CF-031](PRODUCT-BACKLOG.md#cf-031) (S6), [CF-032](PRODUCT-BACKLOG.md#cf-032) (S6), [CF-033](PRODUCT-BACKLOG.md#cf-033) (S6), [CF-035](PRODUCT-BACKLOG.md#cf-035) (S6), [CF-036](PRODUCT-BACKLOG.md#cf-036) (S6), [CF-037](PRODUCT-BACKLOG.md#cf-037) (S6) | VT-012 |

## 21. Testing and acceptance requirements

- Use `AT-nnn` for the functional acceptance group and `VT-nnn` for the non-functional verification group. In each group, the corresponding catalog entry supplies the pass criteria. Record individual cases under the group when one criterion needs multiple scenarios.
- Use Vitest for logic and API integration checks with isolated data. Use Playwright for representative browser journeys, viewport checks, and visible error states. Supplement automation with keyboard and contrast inspection, configuration review, privacy checks, and deployment smoke testing.
- Verify positive and negative behavior using empty and populated fixtures, two distinct accounts, boundary dates, invalid inputs, and simulated failures as appropriate. Capture the tested revision, environment, test data, expected and observed results, and linked defects without private user content.
- Before release, reconcile acceptance evidence with the matrix, close and retest release-blocking defects, record remaining approved limitations, and obtain owner approval for deployment and release. Test execution and release verification belong to their approved tasks.
- For CF-003, verify that both documents cover the approved scope, preserve the approved task mappings, and disclose open decisions. Record the owner's feedback before marking the task Done. Revision 0.3 records owner feedback. The CF-017 acceptance expansion is explicit and does not change its task ID, sprint, or estimate. Closure remains pending approval.

## 22. Future enhancements

Candidates for a later roadmap review include external calendar synchronization, email or push application reminders, application data export, and richer analytics. Each would require an explicit scope decision and its own privacy, interface, and acceptance review.
