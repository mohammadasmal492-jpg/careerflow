# CareerFlow UI/UX design specification

Revision 0.2 · Sprint 1 · CF-004 · Owner review pending

CareerFlow presents a calm, professional workspace for students managing internship applications and career development. The Sprint 1 page introduces the product and shows a labeled illustration. The private screens below document future navigation and layout within their approved sprints.

[Design system](design/DESIGN-SYSTEM.md) · [User flows](design/USER-FLOWS.md) · [Requirements](REQUIREMENTS.md) · [Approved roadmap](SPRINT-BACKLOG.md)

## Landing page wireframes

Open the SVG files in a browser or an SVG preview in VS Code. The files are self-contained, with embedded vector artwork and a system font fallback. The GitHub links point to the repository. Section and disclosure behavior is specified below for implementation.

| Reference | Wireframe | Layout |
| --- | --- | --- |
| Desktop · 1440 px | [landing-desktop.svg](design/wireframes/landing-desktop.svg) | Inline nav with GitHub link, two-column hero, three-column features and steps |
| Tablet · 768 px | [landing-tablet.svg](design/wireframes/landing-tablet.svg) | Inline nav with GitHub link, stacked hero, two-column features |
| Mobile · 390 px | [landing-mobile.svg](design/wireframes/landing-mobile.svg) | Expanded disclosure shown for review, stacked hero and cards, compact dashboard rail |

## Public page content and component hierarchy

```text
LandingPage
  SiteHeader > SkipLink, BrandLink, SectionNav, GitHubRepositoryLink, MobileDisclosure
  Main
    Hero > Heading, Description, ActionGroup, DashboardIllustration
      DashboardIllustration > Sidebar, MetricCards, ActivityChart, RecentApplicationsTable
    Features > SectionHeading, FeatureCardGrid
    HowItWorks > SectionHeading, OrderedSteps
    Benefits > SectionHeading, BenefitList
    FinalCallToAction > Heading, Description, RepositoryLink
  SiteFooter > BrandLink, GitHubRepositoryLink
```

| Section | Content and interaction |
| --- | --- |
| Navigation | Brand links to the top. Desktop and tablet show Features, How it works, and Benefits, with a separate GitHub repository link. Mobile keeps the mark and wordmark visible and exposes all four destinations in a Menu disclosure. The SVG depicts the expanded state. The implemented menu starts collapsed and follows the documented keyboard flow. |
| Brand | An indigo rounded-square mark contains a rising path with connected points. Pair it with the CareerFlow wordmark. Treat the mark as decorative beside the text. |
| Hero | H1 reads “Take control of your career. One opportunity at a time.” The description reads “Track internship applications, organize interviews, build your skills and achieve your career goals — all in one workspace.” Set “One opportunity at a time.” in primary indigo. Keep the headline a single H1 with a readable wrap. Add the visible qualifier “In development · workspace features are planned.” |
| Hero actions | Primary “Explore features” goes to `#features`. Secondary “See how it works” goes to `#how-it-works`. Both are public anchor links with valid destinations in Sprint 1. |
| Dashboard illustration | Static “Dashboard preview” with a visible “Illustrative preview · synthetic data” caption covering every record and statistic. Show workspace navigation, three metrics (24 applications, 6 shortlisted, 3 interviews), a four-week activity chart (3, 6, 5, 10), and recent roles at Example Studio, Sample Labs, and Demo Analytics. Use Applied, Interview Scheduled, and Shortlisted as visible status labels. Sidebar items, stats, chart, and table are illustrative and have no workspace actions. |
| Six feature cards | Application tracker, Interview calendar, Skills management, Career goals, Private CVs, and In-app reminders. Introduce the grid as planned functionality. Cards share the same icon tile, inset, heading baseline, and copy spacing. Use thin borders and a short, low-opacity shadow. The icons use a consistent Lucide-style outline. |
| How it works | Present the planned student journey in order. Record an opportunity, track its progress, and plan the next step. |
| Benefits | Describe design intent with three grounded outcomes. Keep details together, see what needs attention, and organize career materials privately when the workspace is available. |
| Final call to action | “Follow CareerFlow’s progress” introduces “View on GitHub.” The link goes to the existing repository. |
| Footer | CareerFlow wordmark and “GitHub repository” linking to the existing public destination. Use the standard same-tab navigation pattern. [CareerFlow repository](https://github.com/mohammadasmal492-jpg/careerflow) |

Sprint 1 has no sign-in, registration, trial, or workspace entry controls. All feature language below the hero makes the planned status clear. Example records are fictional product data. Testimonials, adoption counts, and customer logos are outside the landing content.

## Responsive behavior

| Range | Shell and navigation | Content |
| --- | --- | --- |
| 320–767 px | 16–20 px gutters. Header disclosure expands in normal flow. Visible controls have at least 44 px design targets. | Stack hero text, actions, preview, cards, steps, benefits, and footer in reading order. Use an icon-only illustration rail, retain readable metric and status labels, and keep the recent application rows within the panel. If the panel cannot fit at narrow or zoomed widths, put the equivalent text beside or below it. |
| 768–1023 px | 32 px gutters. Inline navigation may wrap or use the disclosure when enlarged text no longer fits. | Stack hero and illustration. Use two feature columns and a single-column sequence for steps. |
| 1024 px and above | Center content at a maximum width of 1200 px, with flexible side gutters. | Use a two-column hero with a wider dashboard panel and a three-column grid for features and steps. Wrap secondary text within its own column. |

Aim for little or no motion. Reserve illustration dimensions before loading, keep the hero headline as text, and keep decorative elements lightweight to support NFR-007. At 320 CSS px and at increased text zoom, content stays in logical order and remains readable. Normal navigation and form actions receive visible focus.

## Future screen wireframes

Each row gives the low-fidelity top-to-bottom structure. Desktop uses a workspace sidebar and content column. Tablet keeps the content column and collapses the sidebar when it no longer fits. Mobile uses a top bar and disclosure navigation with cards, one-column forms, and full-width actions where useful. These screens describe later work within the approved sprints.

| Screen | Sprint / task | Wireframe structure | Mobile behavior |
| --- | --- | --- | --- |
| Login and registration | S2 · CF-012, CF-014 | Public brand header → centered form card → email and password → submit → switch account action. Login includes recovery link. Registration explains the 12-character minimum. | Single column, visible labels, password manager and paste support. |
| Forgot password | S2 · CF-016 | Brand → email form → generic confirmation. A separate reset state has new password, confirmation, and an expired-link recovery action. | Keep status close to the form and move focus to the result heading on a view change. |
| User dashboard | S4 · CF-022, CF-023 | Workspace nav → Dashboard heading → date controls where supported → metric cards → stage breakdown with text equivalent. | Stack metrics and keep the tabular equivalent readable without chart interaction. |
| Application list | S3 · CF-018, CF-020 | Heading and Add action → search and status controls → table of company, role, applied date, and stage → row details link. | Stack search and filter. Convert rows to cards with visible stage labels. |
| Add and edit application | S3 · CF-018 | Heading → role, company, stage context, applied date (optional in Saved), and approved optional fields → validation summary → save and cancel actions. | Single column. Preserve input after recoverable errors. |
| Application details | S3 · CF-019, CF-021 | Back to applications → company and role → stage action → record details → dated history → edit and delete actions. | Stack sections and keep destructive actions separate. Deletion opens a confirmation. |
| Interview calendar | S4 · CF-024, CF-025 | Header and period controls → calendar → accessible agenda → interview detail and authorized edit or cancel. | Agenda-first view with reachable period controls. Show the configured time zone near the schedule. |
| Skills management | S5 · CF-026 | Heading → add field → skills list with named edit and remove actions → empty or feedback state. | Stack actions without clipping long skill names. |
| Career goals | S5 · CF-027 | Heading and Add goal → goal items with target date and labeled progress → edit and delete. | One goal per row with wrapping title and status. |
| Document manager | S5 · CF-028 | Heading → labeled file picker with “PDF only, up to 5 MB per file” → upload feedback → private document list and owner actions. | Preserve a keyboard-accessible file picker and show filenames with wrapping. |
| Profile and settings | S2 · CF-017; S5 · CF-030 | Heading → name, email, university, degree, career interests → configured time zone → save feedback → theme selection when available. Use a separate email change flow that shows the current email until verification succeeds. Account deletion is a separate destructive action with re-authentication and explicit confirmation. | Single-column fields and logically grouped settings. |

The [user flow specification](design/USER-FLOWS.md) covers entry points, transitions, errors, and recovery. The [design system](design/DESIGN-SYSTEM.md) defines shared controls and loading, empty, error, and success states.

## Requirements traceability and review

| Design area | Approved tasks | Requirements |
| --- | --- | --- |
| Public landing and tokens | CF-004, CF-011 | FR-001, NFR-001, NFR-002, NFR-007 |
| Account and recovery | CF-012–CF-017 | FR-002–FR-007, NFR-001, NFR-003–NFR-005 |
| Application tracker | CF-018–CF-021 | FR-008–FR-011, NFR-004, NFR-008, NFR-011 |
| Dashboard and interview experience | CF-022–CF-025 | FR-012–FR-015, NFR-001, NFR-007, NFR-011 |
| Career tools and themes | CF-026–CF-030 | FR-016–FR-020, NFR-001, NFR-004, NFR-006, NFR-010 |
| Verification handoff | CF-031, CF-032 | NFR-001, NFR-002, NFR-004, NFR-008 |

Review the three landing layouts, exact hero copy, CTA destinations, synthetic label visibility, and later-screen coverage against [CF-004](PRODUCT-BACKLOG.md#cf-004). Formal browser, accessibility, and performance verification requires the implemented product. CF-003 and CF-004 remain pending owner approval.
