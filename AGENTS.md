# CareerFlow repository instructions

## Approved sprint roadmap

| Sprint | Approved name | Dedicated branch |
| ---: | --- | --- |
| 1 | Planning & Foundation | `sprint-01/planning-foundation` |
| 2 | Authentication & Profile | `sprint-02/authentication-profile` |
| 3 | Application Management | `sprint-03/application-management` |
| 4 | Dashboard & Interviews | `sprint-04/dashboard-interviews` |
| 5 | Career Management | `sprint-05/career-management` |
| 6 | Testing & Deployment | `sprint-06/testing-deployment` |

## Scope, branches, and approvals

- Work on one sprint at a time and use its dedicated branch. Never develop directly on `main`. Create a future sprint branch only when it starts, from the latest reviewed `main`.
- Inspect branch and working tree before changes. Preserve tracked and untracked work, including uncommitted planning documents. Stop and coordinate if a branch switch would overwrite changes.
- Keep task IDs, sprint scope, and estimates aligned with the approved backlog. Avoid implementing future sprint features or adjacent work without authorization. CF-008 establishes the frontend foundation. CF-009 owns backend initialization, CF-010 owns database configuration, and CF-011 owns the landing page.
- Obtain the owner’s approval before changing the roadmap, committing, pushing, merging, deploying, or marking an item Done. Reuse existing issues and iterations. Report access blockers and keep authorized work local when remote access is unavailable.

## Project layout and technology

```text
frontend/                    React application and npm tooling
  src/
    assets/                  project-owned assets
    components/              shared UI
    layouts/                 reusable page shells
    pages/                   route-level views
    styles/                  global styles and design tokens
    types/                   shared types when needed
    utils/                   shared helpers when needed
backend/                     future Express project and Prisma schema
docs/                        requirements, design, architecture, and planning
tests/                       future cross-application and end-to-end tests
.github/workflows/            future CI workflows
```

Use React, TypeScript, Vite, Tailwind CSS, Lucide React, React Router, and Vitest in the frontend. The approved backend stack is Node.js, Express, TypeScript, PostgreSQL, Prisma, and a REST API with secure server-side sessions. Use Git and GitHub for source review, GitHub Actions for CI, and Playwright for end-to-end verification when their tasks begin. Keep hosting, password-reset delivery, and private storage providers provisional until their implementation stages.

## Coding conventions and TypeScript

- Use strict TypeScript, narrow unknown data at external boundaries, and avoid `any`. Type public interfaces and use type-only imports for type symbols. Keep UI state local until a shared need arises.
- Use descriptive names, PascalCase for React components, and camelCase for functions and values. Keep route composition, page layouts, and reusable UI separate. Prefer small cohesive modules over unused abstractions.
- Follow ESLint and Prettier configuration. Keep package versions compatible with the documented Node and npm versions, and retain the generated npm lockfile. Use `npm ci` for reproducible installs after a lockfile exists.
- Prefer semantic HTML and reusable UI components. Follow the [design system](docs/design/DESIGN-SYSTEM.md) for Inter, approved tokens, consistent spacing, mobile-first layouts, keyboard controls, visible focus, and WCAG 2.2 AA. Describe planned features accurately in public UI.

## Security and privacy

- Validate inputs and enforce authorization on the server. Use Secure, HttpOnly production cookies, CSRF defenses, a 24-hour absolute limit, and a 30-minute idle timeout. Apply the 12-character password minimum and single-use 15-minute reset policy.
- Verify a new email address before activating it. Account deletion requires re-authentication and explicit confirmation. Reconcile deletion records before reopening any restored service.
- Keep credentials and private data out of source, browser storage, and logs. Use only synthetic data in tests and previews. Restrict CV access to the owner through server authorization and apply the private PDF and 5 MB requirements.
- Review the [SRS](docs/SRS.md), [requirements catalog](docs/REQUIREMENTS.md), [architecture](docs/ARCHITECTURE.md), and [database design](docs/DATABASE-DESIGN.md) before changing security-sensitive behavior.

## Testing and Definition of Done

- Run the task-relevant type checks, lint, formatting check, Vitest tests, and production build. Verify the feature’s normal entry point. Apply Playwright to approved end-to-end flows when in scope.
- Verify the backlog acceptance criteria and record the revision, checks, and supporting evidence. Record any gap or unverified result. Keep documentation and requirement traceability current.
- Use synthetic fixtures to cover failures, boundary values, and cross-account isolation when relevant. Preserve prior working behavior unless the approved task changes it.
- Mark a task Done only when its checks and acceptance criteria are verified and the owner approves the update. Keep current sprint work Todo and future sprint work Backlog.

## Git commit conventions

When a commit is authorized, use a concise imperative subject with a type, optional scope, and task ID. Example `chore(frontend): initialize Vite foundation (CF-008)`. Keep each commit focused and review the diff for unrelated changes, generated outputs, and secrets before committing.
