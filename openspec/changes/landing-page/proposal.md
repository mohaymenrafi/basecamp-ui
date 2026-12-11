# Proposal

## Why

Upwork clients and reviewers open Project Camp before they log in. Today `/` only redirects to `/projects`, and a logged-out visitor lands on a bare login card. They must understand the product before they try it (Goal 4, UC-09, D-22). Since D-23 the auth pages have no side panel (design system 12.3), so the product story moves to a public landing page at `/`.

## What Changes

- `/` renders a static landing page instead of redirecting to `/projects`. It makes no API call on load and does not check the session.
- Header: the wordmark, "Log in" and "Try the demo".
- Hero: one sentence on what Project Camp does, a primary "Try the demo" button, a secondary "Create an account" link, and a real screenshot of the board in the current theme.
- Three feature blocks with real screens: the board with drag and drop, the task drawer, and roles and members.
- A "How it is built" block for technical reviewers, with links to both GitHub repositories.
- Footer: author name and portfolio link.
- "Try the demo" uses the demo login of FR-AUTH-11 and lands on `/projects`. When the demo variables are missing, it is a link to `/login`.
- Screenshots of the board, the board mid-drag, the drawer and the members page, light and dark, captured from the seeded app by a script, served with `next/image` from static imports (explicit sizes, no layout shift).

**Deviation from PRD 11.18, recorded on purpose.** PRD 11.18 lists "real-time updates from teammates" as a feature block and Socket.IO in the "How it is built" block. Real-time is not built: it waits on the backend's Socket.IO server (BE-18, changes `realtime-connection`, `realtime-task-events`, `board-live-feedback`). A portfolio page must not show a feature a reviewer cannot try. This change ships the task drawer block in its place and leaves Socket.IO out of the build block. Task 5.2 stays open to swap them in when `board-live-feedback` ships.

PRD IDs covered: 11.18 (content 1 to 5), FR-LAND-01, FR-LAND-02, FR-LAND-03, FR-LAND-04, D-22, 9.1 (`/`), UC-09, 1.2 Goal 4, 17.3 (copy), 17.5 (design system), 18.1.4 (`/login` budgets apply to `/`).

PRD IDs partly covered: 11.18 item 3 (real-time block deferred) and item 4 (Socket.IO deferred), both until BE-18.

Backend dependencies: none at runtime (the page is static). BE-12 (done) for the demo user `alice` and the seed data in the screenshots.

Changes that must be applied before this one: `auth-recovery-demo` (demo login), the board and drawer changes (`board-display`, `task-drawer-edit`, `subtasks`), `members-list-add`, `theme-dark-mode` (dark captures).

## Capabilities

### New Capabilities
- `landing-page`: The public page at `/` that explains the product and starts the demo.

### Modified Capabilities
- `route-guard`: `/` no longer redirects to `/projects`; it renders the landing page for everyone.

## Impact

- `src/app/page.tsx` renders the landing page (no redirect).
- New feature folder `src/features/landing/` (components and the screenshot images).
- New script `scripts/capture-landing.mjs` to recapture the screenshots.
- `src/app/globals.css`, `docs/design-system.md` and `DESIGN.md`: one new type token for the landing headline (design decision 4).
- No new dependency.
