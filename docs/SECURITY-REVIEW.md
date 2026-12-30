# CareerFlow Security Review

CF-032 & CF-033 · Sprint 6 · Completed 30 December 2026

## Verified Security Controls

| Control area | Requirement | Verification status | Evidence |
| --- | --- | --- | --- |
| Password policy & hashing | Minimum 12 chars, bounded upper length (128), per-user random salt, memory-hard hashing | Verified | `backend/src/utils/password.ts` (`scrypt` + `timingSafeEqual`), `backend/tests/auth-register.test.ts` |
| Session lifecycle | 24-hour absolute limit (not extended by activity), 30-minute idle timeout, opaque tokens stored as SHA-256 digests | Verified | `backend/src/services/session.ts`, `backend/tests/auth-session.test.ts` (controlled clock) |
| Cookie & transport attributes | `HttpOnly`, `SameSite=Lax`, `Secure` in production, `Cache-Control: no-store` on all private & credential responses | Verified | `backend/src/utils/session-token.ts`, `backend/tests/auth-session.test.ts` |
| CSRF protection | Per-session HMAC CSRF token verified via `X-CSRF-Token` with `timingSafeEqual` on all authenticated state changes | Verified | `backend/src/middleware/auth.ts`, tested on logout, profile, applications, interviews, skills, goals, CVs, reminders |
| Password reset | Generic `202` response regardless of account existence, 15-minute single-use token, active session revocation | Verified | `backend/src/services/password-reset.ts`, `backend/tests/password-reset.test.ts` |
| Email change & account deletion | Owner-bound single-use verification token before email swap; re-authentication + explicit `confirmDeletion: true` for deletion | Verified | `backend/src/services/profile.ts`, `backend/tests/profile.test.ts` |
| Cross-account authorization | All private reads/writes scoped by session `userId`; non-owned lookups return `404 NOT_FOUND` | Verified | Unit tests + live PostgreSQL test `backend/tests/integration-e2e.test.ts` |
| Private CV uploads | Server-side `%PDF-` magic-byte verification, 5,000,000-byte limit (`413`), private non-static storage, `Content-Disposition: attachment` | Verified | `backend/src/services/career.ts`, `backend/tests/career-management.test.ts` |
| Input validation & headers | Strict JSON key allowlists, UUID param checks, HTTP/HTTPS URL checks, Helmet security headers, sanitized request logs | Verified | `backend/src/validators/*`, `backend/src/middleware/request-log.ts`, `backend/tests/health.test.ts` |
| Open-redirect defense | Login `returnTo` restricted strictly to in-app relative paths | Verified | `frontend/src/utils/safe-return.ts`, `frontend/src/AppRoutes.test.tsx` |

## Residual Operational Items Before Public Production Deployment

- Connect a transactional email provider for `PasswordResetNotifier` and `EmailChangeNotifier`.
- Configure production HTTPS reverse proxy and set `NODE_ENV=production` so `Secure` cookies are enforced.
- Move private CV storage directory to a managed private object store if scaling beyond a single backend instance.
