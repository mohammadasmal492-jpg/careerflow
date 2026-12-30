# CareerFlow sprint backlog

Sprint 1 is the current planning sprint. Review the [product backlog](PRODUCT-BACKLOG.md) for issue descriptions, user stories, acceptance criteria, and GitHub reconciliation. Estimates cover all approved work. Completed tasks require verification evidence.

| Sprint | Approved name | Dedicated branch | Tasks | Story points | Verified Done | Pending |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 1 | Planning & Foundation | `sprint-01/planning-foundation` | 11 | 31 | 11 | 0 |
| 2 | Authentication & Profile | `sprint-02/authentication-profile` | 6 | 26 | 0 | 6 |
| 3 | Application Management | `sprint-03/application-management` | 4 | 17 | 0 | 4 |
| 4 | Dashboard & Interviews | `sprint-04/dashboard-interviews` | 4 | 20 | 0 | 4 |
| 5 | Career Management | `sprint-05/career-management` | 5 | 21 | 0 | 5 |
| 6 | Testing & Deployment | `sprint-06/testing-deployment` | 7 | 28 | 0 | 7 |
| **Total** | | | **37** | **143** | **11** | **26** |

**Status** · 0 Todo · 26 Backlog · 11 Done

## Sprint 1 — Planning & Foundation

Establish the approved requirements and design, initialize the stack, and deliver a responsive public landing page.

| ID | Task | Module | Priority | Points | Status | Depends on |
| --- | --- | --- | --- | ---: | --- | --- |
| [CF-001](PRODUCT-BACKLOG.md#cf-001) | Create GitHub repository | Project Planning | High | 1 | Done | None |
| [CF-002](PRODUCT-BACKLOG.md#cf-002) | Configure Agile Project Board | Project Planning | High | 2 | Done | [CF-001](PRODUCT-BACKLOG.md#cf-001) |
| [CF-003](PRODUCT-BACKLOG.md#cf-003) | Define SRS and requirements | Requirements | High | 3 | Done | [CF-002](PRODUCT-BACKLOG.md#cf-002) |
| [CF-004](PRODUCT-BACKLOG.md#cf-004) | Design UI/UX wireframes | Design | High | 3 | Done | [CF-003](PRODUCT-BACKLOG.md#cf-003) |
| [CF-005](PRODUCT-BACKLOG.md#cf-005) | Design system architecture | Architecture | High | 3 | Done | [CF-003](PRODUCT-BACKLOG.md#cf-003) |
| [CF-006](PRODUCT-BACKLOG.md#cf-006) | Design database ERD | Database | High | 3 | Done | [CF-003](PRODUCT-BACKLOG.md#cf-003), [CF-005](PRODUCT-BACKLOG.md#cf-005) |
| [CF-007](PRODUCT-BACKLOG.md#cf-007) | Configure Codex and AGENTS.md | Project Planning | High | 2 | Done | [CF-002](PRODUCT-BACKLOG.md#cf-002) |
| [CF-008](PRODUCT-BACKLOG.md#cf-008) | Initialize frontend project | Frontend | High | 3 | Done | [CF-004](PRODUCT-BACKLOG.md#cf-004), [CF-005](PRODUCT-BACKLOG.md#cf-005), [CF-007](PRODUCT-BACKLOG.md#cf-007) |
| [CF-009](PRODUCT-BACKLOG.md#cf-009) | Initialize backend project | Backend | High | 3 | Done | [CF-005](PRODUCT-BACKLOG.md#cf-005), [CF-007](PRODUCT-BACKLOG.md#cf-007) |
| [CF-010](PRODUCT-BACKLOG.md#cf-010) | Configure PostgreSQL and Prisma | Database | High | 3 | Done | [CF-006](PRODUCT-BACKLOG.md#cf-006), [CF-009](PRODUCT-BACKLOG.md#cf-009) |
| [CF-011](PRODUCT-BACKLOG.md#cf-011) | Develop responsive landing page | Frontend | High | 5 | Done | [CF-004](PRODUCT-BACKLOG.md#cf-004), [CF-008](PRODUCT-BACKLOG.md#cf-008) |

## Sprint 2 — Authentication & Profile

Students can manage their accounts and access a private workspace. CF-017 includes verified email changes and re-authenticated, explicitly confirmed self-service account deletion. The existing estimate is retained for owner review.

| ID | Task | Module | Priority | Points | Status | Depends on |
| --- | --- | --- | --- | ---: | --- | --- |
| [CF-012](PRODUCT-BACKLOG.md#cf-012) | Implement user registration | Authentication | High | 5 | Backlog | [CF-008](PRODUCT-BACKLOG.md#cf-008), [CF-009](PRODUCT-BACKLOG.md#cf-009), [CF-010](PRODUCT-BACKLOG.md#cf-010) |
| [CF-013](PRODUCT-BACKLOG.md#cf-013) | Establish secure session handling | Authentication | High | 3 | Backlog | [CF-012](PRODUCT-BACKLOG.md#cf-012) |
| [CF-014](PRODUCT-BACKLOG.md#cf-014) | Implement login and logout | Authentication | High | 5 | Backlog | [CF-013](PRODUCT-BACKLOG.md#cf-013) |
| [CF-015](PRODUCT-BACKLOG.md#cf-015) | Protect private routes | Authentication | High | 3 | Backlog | [CF-014](PRODUCT-BACKLOG.md#cf-014) |
| [CF-016](PRODUCT-BACKLOG.md#cf-016) | Implement password reset | Authentication | High | 5 | Backlog | [CF-013](PRODUCT-BACKLOG.md#cf-013) |
| [CF-017](PRODUCT-BACKLOG.md#cf-017) | Implement user profile management | Profile | Medium | 5 | Backlog | [CF-015](PRODUCT-BACKLOG.md#cf-015) |

## Sprint 3 — Application Management

Students can manage and find their own internship applications. CF-018 permits an undated Saved record and requires an applied date for other stages.

| ID | Task | Module | Priority | Points | Status | Depends on |
| --- | --- | --- | --- | ---: | --- | --- |
| [CF-018](PRODUCT-BACKLOG.md#cf-018) | Implement internship application CRUD | Applications | High | 8 | Backlog | [CF-010](PRODUCT-BACKLOG.md#cf-010), [CF-015](PRODUCT-BACKLOG.md#cf-015) |
| [CF-019](PRODUCT-BACKLOG.md#cf-019) | Track application status changes | Applications | High | 3 | Backlog | [CF-018](PRODUCT-BACKLOG.md#cf-018) |
| [CF-020](PRODUCT-BACKLOG.md#cf-020) | Add application search and filtering | Applications | Medium | 3 | Backlog | [CF-018](PRODUCT-BACKLOG.md#cf-018), [CF-019](PRODUCT-BACKLOG.md#cf-019) |
| [CF-021](PRODUCT-BACKLOG.md#cf-021) | Build the application detail view | Applications | High | 3 | Backlog | [CF-018](PRODUCT-BACKLOG.md#cf-018), [CF-019](PRODUCT-BACKLOG.md#cf-019) |

## Sprint 4 — Dashboard & Interviews

Students can review application metrics and schedule interviews.

| ID | Task | Module | Priority | Points | Status | Depends on |
| --- | --- | --- | --- | ---: | --- | --- |
| [CF-022](PRODUCT-BACKLOG.md#cf-022) | Implement the statistics API | Analytics | High | 5 | Backlog | [CF-019](PRODUCT-BACKLOG.md#cf-019) |
| [CF-023](PRODUCT-BACKLOG.md#cf-023) | Build dashboard analytics | Dashboard | High | 5 | Backlog | [CF-022](PRODUCT-BACKLOG.md#cf-022) |
| [CF-024](PRODUCT-BACKLOG.md#cf-024) | Implement interview scheduling | Interviews | High | 5 | Backlog | [CF-021](PRODUCT-BACKLOG.md#cf-021) |
| [CF-025](PRODUCT-BACKLOG.md#cf-025) | Build the interview calendar | Interviews | Medium | 5 | Backlog | [CF-024](PRODUCT-BACKLOG.md#cf-024) |

## Sprint 5 — Career Management

Students can organize career development and personalize their workspace.

| ID | Task | Module | Priority | Points | Status | Depends on |
| --- | --- | --- | --- | ---: | --- | --- |
| [CF-026](PRODUCT-BACKLOG.md#cf-026) | Manage profile skills | Skills | Medium | 3 | Backlog | [CF-017](PRODUCT-BACKLOG.md#cf-017) |
| [CF-027](PRODUCT-BACKLOG.md#cf-027) | Manage career goals | Career Goals | Medium | 5 | Backlog | [CF-017](PRODUCT-BACKLOG.md#cf-017) |
| [CF-028](PRODUCT-BACKLOG.md#cf-028) | Implement secure CV uploads | CV Management | High | 5 | Backlog | [CF-017](PRODUCT-BACKLOG.md#cf-017) |
| [CF-029](PRODUCT-BACKLOG.md#cf-029) | Implement application reminders | Reminders | High | 5 | Backlog | [CF-021](PRODUCT-BACKLOG.md#cf-021) |
| [CF-030](PRODUCT-BACKLOG.md#cf-030) | Implement light and dark mode | Accessibility | Medium | 3 | Backlog | [CF-023](PRODUCT-BACKLOG.md#cf-023), [CF-025](PRODUCT-BACKLOG.md#cf-025) |

## Sprint 6 — Testing & Deployment

Verify the integrated application and prepare an approved v1.0.0 release. CF-035 includes an isolated restore and deletion reconciliation rehearsal.

| ID | Task | Module | Priority | Points | Status | Depends on |
| --- | --- | --- | --- | ---: | --- | --- |
| [CF-031](PRODUCT-BACKLOG.md#cf-031) | Add integration and end-to-end tests | Quality | High | 5 | Backlog | [CF-016](PRODUCT-BACKLOG.md#cf-016), [CF-020](PRODUCT-BACKLOG.md#cf-020), [CF-024](PRODUCT-BACKLOG.md#cf-024), [CF-026](PRODUCT-BACKLOG.md#cf-026), [CF-027](PRODUCT-BACKLOG.md#cf-027), [CF-028](PRODUCT-BACKLOG.md#cf-028), [CF-029](PRODUCT-BACKLOG.md#cf-029), [CF-030](PRODUCT-BACKLOG.md#cf-030) |
| [CF-032](PRODUCT-BACKLOG.md#cf-032) | Review application security | Security | High | 5 | Backlog | [CF-016](PRODUCT-BACKLOG.md#cf-016), [CF-021](PRODUCT-BACKLOG.md#cf-021), [CF-022](PRODUCT-BACKLOG.md#cf-022), [CF-025](PRODUCT-BACKLOG.md#cf-025), [CF-026](PRODUCT-BACKLOG.md#cf-026), [CF-027](PRODUCT-BACKLOG.md#cf-027), [CF-028](PRODUCT-BACKLOG.md#cf-028), [CF-029](PRODUCT-BACKLOG.md#cf-029) |
| [CF-033](PRODUCT-BACKLOG.md#cf-033) | Fix and retest release-blocking bugs | Quality | High | 5 | Backlog | [CF-031](PRODUCT-BACKLOG.md#cf-031), [CF-032](PRODUCT-BACKLOG.md#cf-032) |
| [CF-034](PRODUCT-BACKLOG.md#cf-034) | Configure GitHub Actions | CI/CD | High | 3 | Backlog | [CF-008](PRODUCT-BACKLOG.md#cf-008), [CF-009](PRODUCT-BACKLOG.md#cf-009), [CF-031](PRODUCT-BACKLOG.md#cf-031) |
| [CF-035](PRODUCT-BACKLOG.md#cf-035) | Deploy and verify the release candidate | Deployment | High | 5 | Backlog | [CF-033](PRODUCT-BACKLOG.md#cf-033), [CF-034](PRODUCT-BACKLOG.md#cf-034) |
| [CF-036](PRODUCT-BACKLOG.md#cf-036) | Complete final project documentation | Documentation | Medium | 3 | Backlog | [CF-033](PRODUCT-BACKLOG.md#cf-033), [CF-034](PRODUCT-BACKLOG.md#cf-034), [CF-035](PRODUCT-BACKLOG.md#cf-035) |
| [CF-037](PRODUCT-BACKLOG.md#cf-037) | Prepare and publish release v1.0.0 | Release | High | 2 | Backlog | [CF-035](PRODUCT-BACKLOG.md#cf-035), [CF-036](PRODUCT-BACKLOG.md#cf-036) |
