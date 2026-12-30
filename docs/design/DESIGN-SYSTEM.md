# CareerFlow design system

Sprint 1 design reference · CF-004 · Pending owner review

The design uses a quiet neutral canvas, indigo actions, white surfaces, restrained borders, Inter typography, and Lucide icons. Content hierarchy provides emphasis through typography, spacing, and layout.

## Visual tokens

| Token | Value | Intended use |
| --- | --- | --- |
| Primary | `#4F46E5` | Primary actions, links, focus outline on light surfaces |
| Heading | `#0F172A` | Headings, body text, control labels |
| Background | `#F8FAFC` | Main page canvas |
| Surface | `#FFFFFF` | Cards and form surfaces |
| Secondary text | `#64748B` | Secondary copy on assessed light surfaces |
| Border | `#E2E8F0` | Decorative card dividers and separators |
| Strong border | `#64748B` | Input boundaries where they convey the control shape |
| Success | `#22C55E` | Status accent with text label |
| Warning | `#F59E0B` | Status accent with text label |
| Error | `#EF4444` | Status accent with text label |
| Success text | `#166534` | Text on pale green `#DCFCE7` |
| Warning text | `#92400E` | Text on pale amber `#FEF3C7` |
| Error text | `#991B1B` | Text on pale red `#FEE2E2` |

Use white text on primary indigo. Use heading or tested semantic text colors for status labels. The bright status accents and light decorative border are unsuitable as the sole indicator of state or control boundaries. Use underlines or another non-color cue for embedded links. Retest text, icon, focus, and control-boundary pairings across all interactive states and both themes. The future dark palette should use separate tested semantic values during CF-030.

## Typography, spacing, shape, and depth

| Token | Specification |
| --- | --- |
| Font | Inter with system sans-serif fallback |
| Hero | 56/61 desktop, 46/51 tablet, 37/43 mobile, weight 750. Use indigo for the second sentence over the page background. |
| Section heading | 32/40 desktop and 26/34 mobile, weight 700 |
| Card heading | 18/26, weight 650 or nearest available weight |
| Body | 16/24 default, with 18/28 hero supporting copy |
| Supporting label | 14/20, reserved for labels and brief metadata |
| Spacing | 4, 8, 12, 16, 24, 32, 40, 48, 64, and 80 px |
| Radius | 8 px controls, 12 px cards and panels |
| Shadow | Subtle surface separation, approximately `0 3px 8px rgba(15, 23, 42, 0.055)` on feature cards and `0 8px 20px rgba(15, 23, 42, 0.11)` around the dashboard illustration |
| Icons | Lucide outline icons at 16, 20, or 24 px. Name icon-only controls and hide decorative icons from assistive technology. |
| Focus | Clearly visible 2 px outline with an offset for light surfaces. Use a contrasting outline on indigo and on dark surfaces. |

## Reusable components

| Component | Anatomy and behavior |
| --- | --- |
| Brand link | Decorative mark plus wordmark. Accessible name is CareerFlow. |
| Header and disclosure | Landmark, skip link, original brand mark and wordmark, section links, and labeled GitHub repository link. The mobile toggle opens an in-flow panel with the same destinations and keeps its accessible name between states. |
| Action | Text label, optional icon, visible hover and focus states. Use a link for navigation and a button for commands. Primary action takes visual precedence. |
| Card | Heading, optional decorative icon, content, and optional explicit link. Feature cards use a consistent 38 px icon tile, inset, baseline, border, and soft shadow. Avoid nested interactive elements. |
| Field | Visible label, control, optional help, and linked error text. Use a meaningful input purpose and appropriate completion hints. |
| Status label | Text describing the state plus optional icon or accent. Use the seven approved application stage names as visible text in tracker contexts. |
| Notice | Heading or short status, useful guidance, and a retry action when appropriate. Use a polite status region for ordinary results and an alert for urgent failures. |
| Confirmation dialog | Title, consequence, cancel, and explicit destructive action. Initial focus goes to the safe action when appropriate. Restore focus to the initiating control or logical successor. |
| Responsive data display | Native table on wide displays and a semantic list of labeled records where tables become impractical. Charts and calendars include text or agenda alternatives. |
| Dashboard illustration | Labeled static figure with sidebar, metric cards, activity chart, and recent applications table with text status chips. The visible synthetic-data label applies to all numbers and records. Provide a text equivalent for the chart and illustrative records. Sidebar labels collapse to decorative icons on mobile and stay outside the focus order. |

## Result states

| State | Presentation | Accessibility and recovery |
| --- | --- | --- |
| Loading | Stable placeholder or progress text. Keep surrounding layout slots reserved. | For asynchronous results, expose busy state on the affected region and a polite status where useful. Avoid pulsing or announcements for every placeholder. |
| Empty | Explain whether there are no records or no matching filters. | Offer the relevant first action or clear filters. Maintain page landmarks and heading context. |
| Error | Place field errors next to controls and an error summary above long forms when useful. For failed queries, show a clear message and safe retry. | Associate help with controls, keep valid input, and take focus to the summary on failed submission when needed. |
| Success | Confirm what changed in plain language. Keep the new record or state visible. | Announce important outcomes politely. Move focus only when the flow changes context. |

## Accessibility review criteria

Target WCAG 2.2 AA for the implemented experience. Review heading order, landmark names, keyboard access, focus visibility and obstruction, 320 CSS px reflow, 200% text resize, form labels and errors, accessible authentication, and status announcements with assistive technology. Use 44 × 44 CSS px as the design target for primary controls and review applicable WCAG target-size requirements across the interface. Verify normal text at 4.5:1, large text at 3:1, and applicable non-text controls at 3:1. Keep keyboard order aligned with reading order. Honor reduced-motion preferences and avoid auto-playing or decorative motion. [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)

Implementation checks are planned under [NFR-001](../REQUIREMENTS.md#nfr-001) and [NFR-002](../REQUIREMENTS.md#nfr-002).
