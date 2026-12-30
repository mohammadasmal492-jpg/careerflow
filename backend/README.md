# CareerFlow backend

CF-009 establishes the Express and TypeScript backend. The [API plan](../docs/API-DOCUMENTATION.md)
uses the versioned prefix `/api/v1`. The health endpoint measures HTTP service availability.
Database setup and its separate readiness check are documented in
[CareerFlow local database setup](../docs/DATABASE-SETUP.md).

## Local setup

Use Node.js 24 or later and npm 10 or later. From the repository root in PowerShell:

```powershell
Set-Location backend
npm.cmd install --engine-strict
npm.cmd run dev
```

The first successful install creates `package-lock.json`. Keep it and use
`npm.cmd ci --engine-strict` for subsequent clean installs.

The server defaults to `HOST=127.0.0.1` and `PORT=5000`. Add overrides to an ignored local `.env` as
needed. A configured host must be an IP address. Match the Vite proxy target if you change the
development port. Set `DATABASE_URL` only when following the local database setup.

```powershell
curl.exe --fail http://127.0.0.1:5000/api/v1/health
curl.exe --fail http://127.0.0.1:5173/api/v1/health
```

The second request uses the Vite development proxy and requires the frontend server.

Direct and proxied responses verified on 2 December 2026, both with HTTP 200:

```json
{ "data": { "application": "CareerFlow", "status": "ok" } }
```

## Checks and production startup

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npm.cmd test
npm.cmd run build
npm.cmd start
```

The build emits JavaScript into `dist/`. Stop the development server before starting the production
build on the same address. The frontend production deployment needs same-origin routing for
`/api` at the edge. Request logs include a generated request ID, method, known route template,
status, and latency. They omit user input, URLs with query strings, headers, and request bodies.
