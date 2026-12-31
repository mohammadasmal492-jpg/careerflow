# CareerFlow — QA Test Report (`v1.0.0`)

**Prepared by:** QA & Engineering Team  
**Target Release:** `v1.0.0`  
**Verification Date:** 2026-12-30  
**Status:** ✅ **PASS — Ready for Release**

---

## 1. Executive Summary

All automated quality gates across the CareerFlow full-stack application (React 19 + TypeScript + Vite frontend, Express 5 + Prisma 7 + PostgreSQL 17 backend) executed cleanly with **zero errors and zero lint warnings**:

| Layer | Check | Command | Result |
|---|---|---|---|
| **Backend** | TypeScript Typecheck | `npm run typecheck` | ✅ Pass (`0` errors) |
| **Backend** | ESLint Static Analysis | `npm run lint` | ✅ Pass (`0` warnings) |
| **Backend** | Unit, Security & Live PostgreSQL E2E | `npm test` | ✅ **28 / 28 passed** (9 suites) |
| **Backend** | Production Build | `npm run build` | ✅ Pass (`tsc -p tsconfig.build.json`) |
| **Frontend** | Prettier Format Check | `npm run format:check` | ✅ Pass |
| **Frontend** | TypeScript Typecheck | `npm run typecheck` | ✅ Pass (`0` errors) |
| **Frontend** | ESLint Static Analysis | `npm run lint` | ✅ Pass (`0` warnings) |
| **Frontend** | Route, Guard & Accessibility Tests | `npm test` | ✅ **7 / 7 passed** (1 suite) |
| **Frontend** | Production Bundle Build | `npm run build` | ✅ Pass (`vite build`) |
| **Total** | **All Automated Tests** | — | ✅ **35 / 35 passed (100%)** |

---

## 2. Automated Test Coverage Breakdown

### Backend Test Suites (`28 tests` across `9 files`)
1. **`tests/health.test.ts` (4 tests)** — Health endpoint contract, HTTP security headers (`Helmet`), structured error handling, unknown route 404 envelope.
2. **`tests/auth-register.test.ts` (5 tests)** — Salted `scrypt` password hashing, 12–128 char password bounds, duplicate normalized email rejection (`409`), hash non-disclosure.
3. **`tests/auth-session.test.ts` (4 tests)** — Server-side SHA-256 session digest, `HttpOnly; SameSite=Lax` (+ `Secure` in prod) cookies, identical generic invalid-credential responses, 30-minute idle timeout, 24-hour absolute session limit.
4. **`tests/password-reset.test.ts` (3 tests)** — Non-enumerating `202` responses for known/unknown emails, 15-minute single-use token expiry, session revocation on password reset, identical `422` for expired/invalid tokens.
5. **`tests/profile.test.ts` (3 tests)** — Authenticated profile CRUD, IANA timezone validation, owner-bound email verification before change, re-authenticated self-service account deletion.
6. **`tests/applications.test.ts` (3 tests)** — Undated `SAVED` applications, `appliedDate` enforcement outside `SAVED`, atomic 7-stage transition history, combined `q` + `stage` search, strict `404` cross-account isolation.
7. **`tests/dashboard-interviews.test.ts` (2 tests)** — Application analytics statistics with date bounds, timezone-aware interview scheduling, rescheduling, cancellation, and monthly calendar queries.
8. **`tests/career-management.test.ts` (3 tests)** — Normalized duplicate skill prevention (`409`), career goals CRUD, `%PDF-` magic-byte & 5 MB size validation, owner-only private CV downloads, timezone-aware reminder states (`OVERDUE`, `DUE`, `UPCOMING`, `COMPLETED`).
9. **`tests/integration-e2e.test.ts` (1 full-journey test)** — Live PostgreSQL 17 end-to-end user lifecycle covering registration → login → profile → applications → stats → interviews → skills → goals → CV upload/download → reminders → cross-account isolation → self-service account deletion.

### Frontend Test Suite (`7 tests` in `src/AppRoutes.test.tsx`)
- Public landing page landmarks (`Skip to main content`), navigation links, mobile menu ARIA attributes, GitHub link, and static dashboard preview.
- Registration (`/register`), sign-in (`/login`), and password recovery (`/forgot-password`, `/reset-password`) form semantics and `autoComplete` attributes.
- `<ProtectedRoute />` guarding for `/workspace`, `/profile`, `/applications`, `/interviews`, `/career`, and `/reminders`.
- Open-redirect protection via `sanitizeReturnPath` (rejects external URLs, protocol-relative URLs, and `/login` loops).
- Unknown route 404 recovery link.

---

## 3. Live Production E2E Verification (`https://careerflow-tau-ten.vercel.app`)

Executed `node tests/e2e/live-e2e.mjs` against the live Vercel (`sin1` Singapore) + Neon PostgreSQL 17 (`ap-southeast-1`) deployment (**14 / 14 steps passed — 100%**):

| # | Live E2E Requirement Scenario | Result | Latency |
|---|---|---|---|
| 1 | Public Landing Page & SPA routes (`/`, `/login`, `/register`, `/forgot-password` → `200 OK`) | ✅ Pass | `2486 ms` |
| 2 | All 3 custom SaaS visuals load cleanly (`image/jpeg`, `>50 KB`, `200 OK`) | ✅ Pass | `5866 ms` |
| 3 | Backend Health API (`{"data":{"status":"ok"}}`) + Helmet security headers (`nosniff`) | ✅ Pass | `853 ms` |
| 4 | Unauthenticated session blocked (`401`) & password reset non-enumerating (`202`) | ✅ Pass | `1464 ms` |
| 5 | User A & B registration (`201`), duplicate email rejection (`409`), short password rejection (`422`) | ✅ Pass | `2473 ms` |
| 6 | Invalid login rejected (`401`); valid login sets `HttpOnly; Secure` cookie + CSRF token (`200`) | ✅ Pass | `4841 ms` |
| 7 | Profile read & update (`name`, `university`, IANA `Asia/Colombo` timezone) | ✅ Pass | `4087 ms` |
| 8 | Applications CRUD: undated `SAVED`, reject `APPLIED` without date (`422`), stage transition + history + search/filter | ✅ Pass | `21199 ms` |
| 9 | Dashboard Analytics Statistics (`total` + `byStage` breakdown) | ✅ Pass | `828 ms` |
| 10 | Interview scheduling & chronological listing | ✅ Pass | `1733 ms` |
| 11 | Skills (with normalized duplicate `409`), Career Goals & Reminders CRUD | ✅ Pass | `1188 ms` |
| 12 | Private PDF CV upload (`%PDF-` magic-byte check, reject fake PDF `422`, upload `201`) | ✅ Pass | `532 ms` |
| 13 | Cross-Account Isolation: User B receives `404` on User A's application & private CV | ✅ Pass | `6871 ms` |
| 14 | Cleanup: Self-service account deletion (`204`) & session revocation (`401`) for User A & B | ✅ Pass | `1460 ms` |

---

## 4. Apache JMeter Load & Performance Test Results (100% Pass)

After co-locating Vercel serverless functions in **`sin1` (Singapore)** alongside Neon PostgreSQL (`ap-southeast-1`), executed **Apache JMeter 5.6.3** headlessly (`jmeter -n -t tests/jmeter/careerflow-load-test.jmx -Jthreads=5 -Jrampup=3 -Jloops=5`) against `https://careerflow-tau-ten.vercel.app` (**100 live HTTPS requests**):

| Endpoint | Samples | Errors | Median (`p50`) | Min | Max | Throughput |
|---|---:|---:|---:|---:|---:|---:|
| `GET /` (Landing Page) | 25 | **0 (0.0%)** | `450 ms` | `90 ms` | `9,135 ms` | `0.70 req/s` |
| `GET /images/hero-career-journey.jpg` | 25 | **0 (0.0%)** | `2,093 ms` | `766 ms` | `6,087 ms` | `0.70 req/s` |
| `GET /api/v1/health` (Backend API) | 25 | **0 (0.0%)** | `643 ms` | `225 ms` | `8,539 ms` | `0.74 req/s` |
| `GET /api/v1/auth/session` (Auth Guard `401`) | 25 | **0 (0.0%)** | `368 ms` | `202 ms` | `6,693 ms` | `0.98 req/s` |
| **Total** | **100** | **0 (0.00%)** | **`642 ms`** | **`90 ms`** | **`9,135 ms`** | **`2.67 req/s`** |

**Debug & Optimization Impact:**
- Before pinning Vercel to `sin1` (Singapore), cross-region bursts to `iad1` (US East) had a `5.0%` timeout error rate and `17.7s` max latency.
- After pinning `"regions": ["sin1"]` in `vercel.json` (PR #49), **error rate dropped to `0.00%` (100 / 100 passed)** and max latency was cut nearly in half (`9.1s`).

---

## 5. Security & Privacy Verification

- **Authentication & Sessions:** No JWTs or tokens stored in `localStorage`/`sessionStorage`; strictly server-side hashed sessions + HMAC `X-CSRF-Token` validation on state-changing routes.
- **Cross-Account Isolation:** Verified across applications, interviews, skills, career goals, private PDF CVs, reminders, and email-change tokens — non-owners receive `404` without leaking record existence.
- **File Upload Hardening:** Private CVs are stored outside public static directories, validated by `%PDF-` magic bytes and 5 MB max limit, and served only to authenticated owners.
- **Secrets Hygiene:** `.env` files are gitignored; Docker and CI templates use placeholder variables only.

---

## 6. Release Sign-Off

- [x] All 35 automated unit & integration tests pass locally against live PostgreSQL 17
- [x] All 11 live E2E production tests pass against `https://careerflow-tau-ten.vercel.app` + Neon PostgreSQL 17
- [x] Apache JMeter load test plan (`tests/jmeter/careerflow-load-test.jmx`) executed with HTML dashboard report generated
- [x] Zero TypeScript errors and zero ESLint warnings across frontend and backend
- [x] Production Dockerfiles (`backend/Dockerfile`, `frontend/Dockerfile`), `docker-compose.yml`, `render.yaml`, and `vercel.json` verified
- [x] Security review documented in `docs/SECURITY-REVIEW.md`
- [x] Official GitHub Release `v1.0.0` published
