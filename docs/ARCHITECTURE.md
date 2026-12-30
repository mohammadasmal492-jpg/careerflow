# CareerFlow system architecture

Draft 0.1 · CF-005 · Sprint 1 · Owner review pending

This document proposes the architecture for the approved CareerFlow roadmap. The [SRS](SRS.md), [requirements catalog](REQUIREMENTS.md), and [sprint backlog](SPRINT-BACKLOG.md) govern scope. See the [system diagram](diagrams/system-architecture.svg), [authentication flow](diagrams/authentication-flow.svg), [request flow](diagrams/request-response-flow.svg), [database design](DATABASE-DESIGN.md), and [REST contract](API-DOCUMENTATION.md).

## System overview and three tiers

| Tier | Responsibilities | Boundary |
| --- | --- | --- |
| Presentation | React, TypeScript, Vite, Tailwind CSS, approved UI components, route and form state, accessible feedback | Browser receives static assets and calls the REST API. It holds neither database credentials nor private storage credentials. |
| Application | Node.js, Express, TypeScript, routing, session and CSRF enforcement, controller and service logic, storage and recovery adapters | API is the authority for identity, ownership, validation, and private resource access. A background worker handles file cleanup. |
| Data | PostgreSQL via Prisma for relational state; private file storage for CV bytes | API and worker use restricted service credentials. An independently scoped deployment role applies migrations. |

Propose a modular monolith with one frontend and one backend, organized by feature. A TLS edge serves static assets and forwards `/api/v1/*` to Express under the same origin. Internal API-to-data traffic uses private connectivity and transport protection appropriate to the selected service. The password recovery adapter calls a provider from the backend.

## Frontend architecture

Use feature modules for identity, applications, interviews, dashboard, and career tools. Shared components implement the approved design system and shared API handling. The browser calls the same-origin API with cookies and an in-memory CSRF token for authenticated writes. A session bootstrap request establishes signed-in state after reload. Route guards handle navigation and the API enforces access independently. On 401, clear user-specific cached state and route to sign-in. On logout, clear sensitive views and state. Do not put session credentials, private records, or reset tokens in browser storage. Theme preference is browser-local.

Sprint 1 includes the public landing page and foundation health check. The landing page has public links and a static synthetic dashboard illustration. Account and workspace screens enter in their approved sprints.

## Backend and REST API architecture

Use resource-based paths under `/api/v1`, JSON for ordinary messages, multipart for upload, and an authorized PDF attachment response for downloads. See the [REST contract](API-DOCUMENTATION.md) for methods, payloads, and response rules.

1. **Middleware** assigns a request ID, applies body limits, checks origin, validates the session where required, and enforces CSRF and rate limits as applicable. Public authentication writes require the approved same-origin request policy.
2. **Controller** parses and validates route, query, and body values, passes a typed command and the authenticated actor to a service, and maps results to HTTP.
3. **Service** applies business rules and ownership policy and controls the transaction. It coordinates the database and storage adapters for file lifecycle work.
4. **Data access** accepts explicit owner-scoped parameters and uses Prisma and PostgreSQL constraints. Controllers do not access Prisma directly. Owned child records are reached through their owned parent, never by trusting a user ID from the request.
5. **Error middleware** returns a sanitized error envelope. It logs a correlated internal event and leaves detailed causes in restricted diagnostics.

Use allowlists for fields and enum values. Validate UUIDs, normalized email, IANA zones, dates and instants, field length, query bounds, and file characteristics on the server. Parameterize database access. PostgreSQL enforces uniqueness and referential integrity. Concurrent mutations rely on transactions, constraints, and row locks where needed. Status changes update the current stage and append history atomically. Screen-level validation supports usability.

## Identity and session management

- Register with normalized email and a password of at least 12 characters. Store only a salted adaptive hash. Argon2id is proposed, with parameters evaluated before implementation. Login failures use generic messaging.
- Login creates a fresh cryptographically random opaque session credential. Store a digest server-side and send the credential only in a host-scoped, Secure, HttpOnly production cookie. Use `Path=/`, no Domain attribute, and propose SameSite=Lax. A production `__Host-` cookie name is proposed. The local development exception applies only to loopback HTTP.
- Use the server clock. Reject sessions at 24 hours since issuance or 30 minutes since last authenticated activity, whichever comes first. Count successful authentication of an active API request as activity. Do not poll solely to keep sessions alive. Update activity monotonically and only while the session is valid. Logout revokes the session and clears the cookie.
- For authenticated writes, propose a synchronizer token separate from the cookie and held in memory. Bootstrap it from the authenticated session endpoint and validate it in a request header against the session. Check the configured origin on browser mutations, including public identity operations. Keep cross-origin API access disabled under the proposed topology. Confirm cookie and CSRF details under SRS D-02.
- Recovery responses are generic. Apply rate limits without revealing account existence. Deliver a single-use token expiring after 15 minutes via the configured channel. Persist only a digest. Consume it, update the password, invalidate other reset tokens, and revoke all sessions in one transaction. Before issuing a session, verify the password state has not changed since credential verification so a concurrent reset cannot leave an old-password session active.
- Email change creates a separate single-use proof delivered to the new address. Keep the old email active until proof succeeds. Serialize the commit on the account, enforce email uniqueness at confirmation and invalidate outstanding password-reset tokens for the old address.
- Self-service account deletion requires the signed-in user to re-enter their current password and explicitly confirm. Check the session, CSRF protection and rate limits, revoke sessions, remove accessible user data, and queue private-object cleanup. Record the deletion in the independently recoverable reconciliation ledger described in the database design.
- Treat public authentication endpoints as rate-limited. Restrict return destinations to internal routes. Remove the recovery token from the browser URL after reading it, avoid analytics on recovery pages, and send no referrer from that page.

## Error handling, logging, and security

Return stable public error codes, field-specific validation where safe, and a request ID. Return 401 for missing or invalid sessions, 404 for missing or non-owned private resources, and generic fallback for unexpected failures. Show safe recovery guidance in the UI and avoid retrying a write blindly after an uncertain response. Use structured logs with route template, duration, response status, request ID, and operational event class. Exclude passwords, cookies, authorization headers, tokens, reset URLs, CV contents, and unnecessary personal data from application and infrastructure logs. Redact at ingress as well as in services.

Use HTTPS, least-privilege environment credentials, sensitive-response caching directives, security headers, and restricted database and storage access. Verify private operations with two synthetic accounts. Document the supported browser matrix, WCAG 2.2 AA checks, and p75 LCP target of 2.5 seconds or less under recorded conditions before release.

## Private CV storage

Use the API as the only browser access path. Accept PDF only, up to 5,000,000 bytes. Validate the size and PDF content server-side, use bounded streaming or temporary buffering, and generate the private storage key independently of the filename. Fetch the owner-scoped, active metadata before streaming the file as an attachment with a sanitized name, non-cacheable headers, and content sniffing disabled. Keep bucket and object paths out of API responses.

Use a pending metadata record during upload and promote it only after successful storage. Expired or rejected uploads enter cleanup and are never downloadable. For document or account deletion, use one database transaction to enqueue affected object keys and remove access to the metadata. An idempotent worker deletes objects with retry and restricted diagnostics. The [database design](DATABASE-DESIGN.md) covers staging, cleanup races, and restore restrictions. Keep restores isolated until the independently recoverable deletion ledger has been replayed and verified. The private storage provider and backup retention window remain provisional.

## Environments and configuration

| Environment | Proposed configuration |
| --- | --- |
| Local development | Vite dev server proxies same-origin API requests to Express on loopback. Use a disposable PostgreSQL database, private storage emulator or isolated local adapter, and a test delivery sink. |
| CI and testing | Isolated database and storage fixtures, fake recovery delivery, Vitest for logic and integration, Playwright for browser journeys, and GitHub Actions for review checks in Sprint 6. |
| Staging and production | TLS edge with static assets and same-origin API routing, managed or equivalent PostgreSQL, private storage, restricted worker, and configured recovery provider. Separate environments and credentials. |

Validate configuration at startup. Proposed groups are application origin, port, database connection, session and CSRF settings, private storage and worker settings, recovery provider configuration, and log level. Keep secrets server-side and external to source control. Document placeholders only. Restrict trusted proxy settings to the actual TLS edge and validate forwarded headers accordingly. Health output contains no dependency credentials or topology. Choose providers, capacity, and recovery procedures before Sprint 6 deployment review.

## Proposed folder structure

```text
frontend/
  src/
    assets/           project-owned visual assets
    components/       shared UI
    layouts/          page shells
    pages/            route-level UI
    styles/           global styles and tokens
    types/            shared types as needed
    utils/            shared helpers as needed
backend/              future Express project
  src/
    config/           typed runtime configuration
    middleware/       request, origin, session and error handling
    modules/          feature controllers, services, repositories
    adapters/         storage and recovery delivery
    workers/          document cleanup and expiry maintenance
  prisma/             schema and migrations when authorized
tests/                cross-app and Playwright scenarios
docs/                 specification and review material
.github/workflows/    Sprint 6 validation
```

## Architecture decisions and tradeoffs

| Decision | Rationale and tradeoff |
| --- | --- |
| Modular monolith | A single API deployment reduces operational overhead. Maintain module boundaries to avoid coupling controllers to persistence. |
| Same-origin API | Simplifies browser integration and cookie policy. Edge routing becomes part of the deployment contract. CSRF defenses are still required. |
| PostgreSQL session and token state | Supports expiry, revocation, and transactional recovery. Requires indexed lookup, cleanup, and activity-write monitoring. |
| External private file storage | Keeps file bytes out of relational backups and isolates access. A cleanup queue and restore policy are required for consistency across stores. |
| UTC instants plus calendar dates | Preserves chronology and user-local display. Ambiguous local input and deletion policy still need owner decisions. |
| Synchronous HTTP reads and targeted background cleanup | Avoids a message-broker dependency. Recovery email dispatch is provisional and must preserve generic responses and document failure behavior. |

## Requirements traceability and review

| Architecture area | Requirements | Approved scope |
| --- | --- | --- |
| Public UI, responsiveness, browser support, and performance | FR-001, FR-020, NFR-001, NFR-002, NFR-007, TR-001 | S1 CF-004/008/011, S5 CF-030, S6 CF-031 |
| API foundation and persistence | NFR-008, NFR-009, NFR-011, TR-002, TR-003 | S1 CF-005/006/009/010 |
| Sessions, credentials, and ownership | FR-002–FR-007, NFR-003–NFR-005 | S2 CF-012–CF-017, S6 CF-032 |
| Application, dashboard, and calendar modules | FR-008–FR-015, NFR-004, NFR-011 | S3 CF-018–CF-021, S4 CF-022–CF-025 |
| Career tools and private storage | FR-016–FR-020, NFR-004, NFR-006, NFR-010 | S5 CF-026–CF-030 |
| Verification and release | NFR-009, NFR-012, TR-004 | S6 CF-031–CF-037 |

These are architecture coverage links. The [requirements catalog](REQUIREMENTS.md) retains the authoritative task mappings. Confirm email verification token lifetime, stage and goal state rules, reset delivery and throttle policy, time input edge cases, private storage and backup retention windows, hosting, and release test conditions before the affected work begins.
