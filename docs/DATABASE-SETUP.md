# CareerFlow local database setup

CF-010 · Sprint 1 · Verification pending until PostgreSQL and Prisma are available

This setup uses PostgreSQL 17 and Prisma ORM 7.10.0 with its PostgreSQL driver adapter. Node.js 24.14.1 and TypeScript 5.9.3 meet the documented Prisma 7 requirements. The initial migration is a SQL draft with the 12 approved tables, including SQL-only checks and application indexes with null dates last. The Express health route remains independent of the database. [Prisma system requirements](https://docs.prisma.io/docs/orm/reference/system-requirements) · [Prisma 7 configuration](https://docs.prisma.io/docs/orm/v7/reference/prisma-config-reference)

## 1. Install PostgreSQL on Windows

From PowerShell with access to the approved installer source:

```powershell
winget show --id PostgreSQL.PostgreSQL.17 --exact --source winget
winget install --id PostgreSQL.PostgreSQL.17 --exact --source winget --interactive
```

If WinGet is unavailable, open the official Windows download page and choose the PostgreSQL 17 Windows x86-64 interactive installer. In the installer, include PostgreSQL Server and Command Line Tools. Keep the default service port 5432 if it is unused. Set a strong administrator password in the installer. Store it securely. Stack Builder is optional. Apply this procedure only to a new local installation or use an existing server without reinitializing its data directory. [PostgreSQL Windows installers](https://www.postgresql.org/download/windows/)

With the default installation path, check service and listener status:

```powershell
Get-Service -Name 'postgresql*'
& "$env:ProgramFiles\PostgreSQL\17\bin\pg_isready.exe" -h 127.0.0.1 -p 5432
```

Use the actual installation directory or port if you selected different values.

## 2. Create a dedicated database and login

Start an interactive administrator session. The password prompt keeps the password out of the command line.

```powershell
& "$env:ProgramFiles\PostgreSQL\17\bin\psql.exe" -h 127.0.0.1 -p 5432 -U postgres -d postgres -W
```

In `psql`, check for an existing use of the intended names before creating anything:

```sql
SELECT datname FROM pg_database WHERE datname = 'careerflow_dev';
SELECT rolname FROM pg_roles WHERE rolname = 'careerflow_dev';
```

Proceed only if both return no rows. If either exists, verify its ownership and purpose before any changes. Use the following in that same interactive `psql` session. The `\password` command prompts privately for a new password for the restricted development login.

```sql
CREATE ROLE careerflow_dev LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
\password careerflow_dev
CREATE DATABASE careerflow_dev OWNER careerflow_dev;
\q
```

## 3. Set the local connection URL

From the repository root, enter `backend`. This example adds the URL to a new ignored `.env` and refuses to replace an existing file. For an existing `.env`, edit only the `DATABASE_URL` entry in a local editor. Percent-encode the development password as a URL component. Never put it in `.env.example`, commands you share, or logs.

```powershell
Set-Location backend
if (Test-Path -LiteralPath .env) { throw 'Edit the existing ignored .env without replacing it.' }
$careerFlowSecret = Read-Host 'PostgreSQL password for careerflow_dev' -AsSecureString
try {
    $careerFlowEncoded = [Uri]::EscapeDataString([Net.NetworkCredential]::new('', $careerFlowSecret).Password)
    Set-Content -LiteralPath .env -Encoding ascii -Value "DATABASE_URL=postgresql://careerflow_dev:${careerFlowEncoded}@127.0.0.1:5432/careerflow_dev"
} finally {
    Remove-Variable careerFlowSecret, careerFlowEncoded -ErrorAction SilentlyContinue
}
git check-ignore .env
```

The Prisma configuration accepts the local development login and database at `127.0.0.1`. It also accepts a process-scoped `DATABASE_URL`; clear or check any inherited value before running database commands. A different local port can be used if the URL, PostgreSQL service, and readiness check agree.

## 4. Install Prisma and verify the migration

In `backend`, with permitted npm registry access:

```powershell
npm.cmd install --save-exact @prisma/client@7.10.0 @prisma/adapter-pg@7.10.0 --engine-strict
npm.cmd install --save-dev --save-exact prisma@7.10.0 --engine-strict
npm.cmd run db:validate
npm.cmd run db:generate
```

Keep the npm-generated lockfile. The existing backend lockfile remains intact until npm successfully adds Prisma. Generation does not need a live database. Confirm the versions with `npm.cmd ls prisma @prisma/client @prisma/adapter-pg --depth=0`.

On the newly created, empty dedicated database only:

```powershell
npm.cmd run db:migrate
npm.cmd run db:status
npm.cmd run db:check
```

The migration command uses `prisma migrate deploy` to apply the checked-in SQL. It does not use a shadow database. Review the migration before applying it, and leave any existing database untouched. Schema validation alone does not test the SQL. A successful connectivity check verifies the connected database, role, and all 12 application tables through the generated client. It prints no URL or credentials.

The initial migration creates the physical schema only. Authentication, application workflows, and other features remain in their approved sprints. CF-010 needs an empty baseline and has no seed requirement. Future disposable integration fixtures should use synthetic accounts and records following the [database design](DATABASE-DESIGN.md).

## Verification record

CF-009 checks passed on 2 December 2026. Both direct and Vite-proxied health checks returned HTTP 200 and the same service response. CF-010 checks passed on 30 December 2026 on PostgreSQL 17 and Prisma 7.10.0: `db:validate`, `db:generate`, `db:migrate` (`20261202000000_initial`), `db:status`, `db:check` (12 baseline tables verified), and backend `typecheck`, `lint`, `format:check`, `test`, and `build` all succeeded.
