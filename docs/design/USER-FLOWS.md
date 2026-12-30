# CareerFlow user flows

Sprint 1 design reference · CF-004 · Pending owner review

## Sprint 1 public navigation

```text
Landing
  ├─ Brand → top of landing
  ├─ Features / Explore features → planned features
  ├─ How it works / See how it works → planned workflow
  ├─ Benefits → product benefits
  └─ View on GitHub / GitHub repository → existing repository
```

The header disclosure is collapsed initially on mobile. Enter or Space toggles it. Focus stays on the toggle when it opens and the next Tab reaches the revealed links. Escape closes it and returns focus to the toggle. Selecting a link closes the disclosure and transfers focus to the destination heading when necessary to preserve navigation context. The skip link reaches the main content. The labeled illustration is static. Account actions become visible only when their routes are available in the approved Sprint 2 work.

## Future workspace and screen transitions

| Sprint | Entry and primary path | Alternate path and focus |
| --- | --- | --- |
| 2 | Landing → registration or login → private workspace → profile and settings | Registration validates before success. Login failure keeps focus on actionable feedback. Anonymous private navigation returns to sign-in; return destinations must stay within CareerFlow. |
| 2 | Login → Forgot password → email submission → generic result → delivered reset link → new password → login | Expired or used token leads to a new reset request. On expiry during workspace use, direct the user to sign in and explain that the session ended. |
| 3 | Workspace → Applications → search and filter → details → edit or update stage | No results offers Clear filters. A missing or inaccessible record shows the same unavailable state. On save, return to the updated details. |
| 3 | Applications → Add application → save an undated draft in Saved or provide an applied date → application details | Preserve input on failure. Cancel returns to the originating list. Delete requires confirmation and returns to the list upon success. |
| 4 | Workspace → Dashboard → review summary and stage breakdown | Empty state can link to the existing application list. Use a text equivalent for the breakdown. Show retry when data cannot be fetched. |
| 4 | Application details → schedule interview → calendar or agenda → interview details → edit or cancel | Calendar links expose names and meaningful dates. Edits and cancellation update the schedule. Show the current account time zone. |
| 5 | Career workspace → Skills or Career goals → add/edit → updated list | Validation focuses actionable feedback. Empty states offer Add skill or Add goal. |
| 5 | Career workspace → Document manager → select PDF → upload → owner retrieval or deletion | Explain the 5 MB limit before selection. Invalid or interrupted uploads show actionable feedback. Confirm document deletion. |
| 5 | Application details → add a dated reminder → in-app notifications → open application or mark complete | Distinguish due from overdue using text. Completing an item removes it from active notifications and announces the result. |
| 2 | Profile and settings → request email change → verify at the new address → show the updated current email | The previous email remains active until verification. Expired or already used requests do not change it. |
| 2 | Profile and settings → delete account → re-enter password and explicitly confirm → public page | Cancel leaves the account intact. Failed re-authentication leaves data unchanged. On success clear the session and private UI state. |
| 2 and 5 | Workspace → Profile and settings → save profile or time zone → later select light or dark appearance | Default time zone is Asia/Colombo. Changing it updates displayed instants. Theme persists in the browser. Keep focus on the control during a theme change. |

## Shared navigation and feedback rules

- Use visible current-page states and headings. Account owners can reach Applications, Dashboard, Calendar, Career tools, and Profile as each feature is delivered. Use descriptive links for back navigation.
- Keep essential form instructions near the input. Discarding unsaved input should require explicit confirmation when the user has made changes and the context would otherwise be lost.
- Announce important async outcomes without moving focus unless a new page or dialog opens. Restore focus after dialogs. Keep every workflow usable with the keyboard.
- Use existing and future route names conceptually. Exact paths and API contracts belong to later implementation work.

See the [screen wireframes and traceability](../UI-UX-DESIGN.md#future-screen-wireframes) and [component states](DESIGN-SYSTEM.md#result-states).
