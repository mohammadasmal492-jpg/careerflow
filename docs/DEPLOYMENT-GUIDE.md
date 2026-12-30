# CareerFlow — Deployment & DevOps Guide

This guide explains how to run **CareerFlow** in production using **Docker Compose** or deploy it to managed cloud platforms (**Render**, **Railway**, or **Vercel + Render**).

---

## 1. Architecture Overview

CareerFlow consists of three production components:

1. **PostgreSQL 17** — Primary relational database managed via Prisma 7 migrations (`prisma migrate deploy`).
2. **Backend API (`Express 5 + Node 24`)** — Serves `/api/v1/*`, manages server-side sessions, CSRF protection, and private PDF CV storage (`/app/storage/private-cvs`).
3. **Frontend Web App (`React 19 + Vite + Nginx`)** — Serves the static production bundle and reverse-proxies `/api/*` to the backend service.

---

## 2. Option A — One-Command Docker Compose Deployment

### Prerequisites
- Docker Engine 24+ and Docker Compose v2+

### Steps

1. Copy the Docker environment template at the repository root:
   ```bash
   cp .env.docker.example .env
   ```
2. Edit `.env` and set a strong `POSTGRES_PASSWORD`. If deploying behind HTTPS, set:
   ```env
   FRONTEND_ORIGIN=https://your-domain.example
   COOKIE_SECURE=true
   ```
3. Build and start all services:
   ```bash
   docker compose up -d --build
   ```
4. Verify container health:
   ```bash
   docker compose ps
   curl -fsS http://localhost:8080/api/v1/health
   ```
   Expected response: `{"status":"ok",...}`

5. Open `http://localhost:8080` in your browser.

### Persistence & Backups
- Database data is persisted in the `careerflow_pgdata` volume.
- Uploaded private PDF CVs are persisted in the `careerflow_cvs` volume.

---

## 3. Option B — Managed Cloud Deployment (Render + PostgreSQL)

### 3.1 Provision Managed PostgreSQL
1. Create a **PostgreSQL 17** database in Render (or Neon / Supabase).
2. Copy the internal/external connection string (`DATABASE_URL`).

### 3.2 Deploy Backend Web Service
- **Root Directory:** `backend`
- **Runtime:** Docker (`backend/Dockerfile`) or Node 24
- **Build Command (if Node):** `npm ci && npm run db:generate && npm run build`
- **Start Command:** `npx prisma migrate deploy && npm start`
- **Health Check Path:** `/api/v1/health`
- **Persistent Disk:** Mount at `/app/storage/private-cvs` (1 GB+) for private CV uploads.
- **Environment Variables:**
  | Variable | Example / Notes |
  |---|---|
  | `NODE_ENV` | `production` |
  | `PORT` | `5000` |
  | `DATABASE_URL` | `postgresql://user:pass@host:5432/dbname?sslmode=require` |
  | `FRONTEND_ORIGIN` | `https://careerflow.yourdomain.com` |
  | `COOKIE_SECURE` | `true` |

### 3.3 Deploy Frontend Static Site (Render Static Site or Vercel)
- **Root Directory:** `frontend`
- **Build Command:** `npm ci && npm run build`
- **Output Directory:** `dist`
- **Rewrites / Proxy:**
  - Proxy `/api/*` → `https://<your-backend-service-url>/api/*`
  - SPA fallback `/*` → `/index.html`

---

## 4. CI/CD Pipeline (GitHub Actions)

Every push and pull request to `main` automatically triggers `.github/workflows/ci.yml`:
- **Frontend CI:** `npm ci`, `format:check`, `typecheck`, `lint`, `test`, `build`
- **Backend CI:** Spins up a live `postgres:17` service container, runs `db:validate`, `db:generate`, `db:migrate`, `db:check`, `typecheck`, `lint`, `test` (28 tests including full PostgreSQL E2E), and `build`.

---

## 5. Pre-Production Checklist

- [ ] `COOKIE_SECURE=true` enabled behind HTTPS/TLS
- [ ] `FRONTEND_ORIGIN` matches the exact production origin
- [ ] Strong, unique `POSTGRES_PASSWORD` configured via secret manager (never committed)
- [ ] Persistent volume mounted for `/app/storage/private-cvs`
- [ ] `/api/v1/health` returning HTTP `200`
