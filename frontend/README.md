# CareerFlow frontend

Sprint 1 foundation for CF-008. The root route renders the project foundation page. An unmatched route displays a link back home. The full landing page is planned under CF-011.

## Setup

Use Node.js 22.12 or later on a supported release line and npm 10 or later. The target development environment for this scaffold is Node.js 24.14.1 and npm 11.11.0.

From the repository root in PowerShell:

```powershell
Set-Location frontend
npm.cmd install --engine-strict
npm.cmd run dev
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). The server uses a fixed loopback port. If it is already in use, stop the conflicting process or choose a different port explicitly.

The first successful install generates `package-lock.json`. Preserve it and use `npm.cmd ci --engine-strict` on later clean installs.

## Checks

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npm.cmd test
npm.cmd run build
```

Use `npm.cmd run preview` after building to serve the production bundle on [http://127.0.0.1:4173/](http://127.0.0.1:4173/).
