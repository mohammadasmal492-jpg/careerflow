# CareerFlow

CareerFlow is a full-stack web application for students and job seekers to organize internship applications, track recruiting stages, schedule interviews, manage career goals and skills, store private PDF CVs, and stay on top of follow-up reminders.

## Features

- **Public Landing Page** — Responsive desktop, tablet, and mobile showcase with a labeled synthetic dashboard preview and WCAG 2.2 AA accessibility practices.
- **Authentication & Security** — Registration (12-character password minimum, `scrypt` salted hashing), server-side sessions (24-hour absolute / 30-minute idle expiry), `HttpOnly` cookies, CSRF protection, password reset (15-minute single-use tokens), protected routes, verified email change, and re-authenticated self-service account deletion.
- **Internship Application Management** — Create, edit, delete, search, and filter applications across all 7 recruiting stages (`Saved`, `Applied`, `Shortlisted`, `Interview Scheduled`, `Offer Received`, `Rejected`, `Withdrawn`) with atomic timestamped stage history.
- **Dashboard Analytics & Interview Calendar** — Pipeline KPIs, applied-date range filtering, 7-stage breakdown, per-application interview scheduling, and a timezone-aware monthly interview agenda.
- **Career Management & Accessibility** — Profile skills (with normalized duplicate checks), career goals, private PDF CV uploads (server-side `%PDF-` validation, 5 MB limit, owner-only downloads), in-app reminders (`Overdue`, `Due today`, `Upcoming`, `Completed`), and persistent Light/Dark mode.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide React, Vitest |
| Backend | Node.js 24, Express 5, TypeScript, Helmet, Supertest, Vitest |
| Database | PostgreSQL 17, Prisma ORM 7 (`@prisma/adapter-pg`) |
| CI/CD | GitHub Actions (`.github/workflows/ci.yml`) |

## Local Setup

### Prerequisites

- Node.js `>= 24.0.0` and npm `>= 10`
- PostgreSQL 17 running locally (see [docs/DATABASE-SETUP.md](docs/DATABASE-SETUP.md) for detailed Windows setup)

### 1. Backend & Database

```bash
cd backend
npm ci
# Create backend/.env from backend/.env.example with your local DATABASE_URL
npm run db:generate
npm run db:migrate
npm run db:check
npm run dev
```

The API server listens on `http://127.0.0.1:5000`.

### 2. Frontend

```bash
cd frontend
npm ci
npm run dev
```

Open `http://127.0.0.1:5173` in your browser. Vite proxies `/api` requests to `http://127.0.0.1:5000`.

## Running Checks & Tests

```bash
# Backend
cd backend
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build

# Frontend
cd frontend
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Project Documentation

- [SRS](docs/SRS.md) · [Requirements Catalog](docs/REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md) · [API Documentation](docs/API-DOCUMENTATION.md)
- [Database Design](docs/DATABASE-DESIGN.md) · [Database Setup](docs/DATABASE-SETUP.md)
- [UI/UX Design](docs/UI-UX-DESIGN.md) · [Design System](docs/design/DESIGN-SYSTEM.md)
- [Sprint Backlog](docs/SPRINT-BACKLOG.md) · [Security Review](docs/SECURITY-REVIEW.md)
- [v1.0.0 Release Notes](docs/RELEASE-NOTES-v1.0.0.md)
