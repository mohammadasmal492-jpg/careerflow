# CareerFlow v1.0.0 Release Notes

Date: 30 December 2026

## Highlights

CareerFlow v1.0.0 delivers the complete 6-sprint approved scope for student internship and career management:

- **Sprint 1 — Planning & Foundation**: Requirements, architecture, ERD, responsive wireframes, React/Vite + Express/TypeScript initialization, PostgreSQL 17 + Prisma 7 baseline (12 tables), and responsive public landing page.
- **Sprint 2 — Authentication & Profile**: User registration, secure server-side sessions (24h absolute / 30m idle), login/logout, CSRF defenses, private route protection, 15-minute single-use password reset, student profile management, verified email change, and re-authenticated account deletion.
- **Sprint 3 — Application Management**: Full CRUD for internship applications, undated `Saved` records, atomic stage transitions with timestamped history, combined search & stage filtering, and dedicated application detail view.
- **Sprint 4 — Dashboard & Interviews**: Owner-scoped statistics API with date filtering, accessible dashboard analytics, per-application interview scheduling, and timezone-aware monthly interview calendar with rescheduling and cancellation.
- **Sprint 5 — Career Management**: Profile skills, career goals, private PDF CV uploads (magic-byte + 5 MB validation, owner-only downloads), timezone-aware in-app reminders, and Light/Dark mode.
- **Sprint 6 — Testing, Security & CI**: Full-stack PostgreSQL integration test covering two-account isolation, security review ([SECURITY-REVIEW.md](SECURITY-REVIEW.md)), GitHub Actions CI workflow (`.github/workflows/ci.yml`), and final documentation.

## Verification Evidence

- Backend: `typecheck`, `lint`, `format:check`, `test` (28 tests across 9 suites including live PostgreSQL end-to-end journey), and `build` passed.
- Frontend: `typecheck`, `lint`, `format:check`, `test` (7 tests), and `build` passed.

## Known Provisional Items

- External email delivery for password reset and email verification uses a provisional no-op notifier until a production email provider is configured.
- Production cloud hosting (`CF-035`) remains ready for owner-selected deployment with `NODE_ENV=production` and managed PostgreSQL 17.
