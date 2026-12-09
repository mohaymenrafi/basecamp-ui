# Build order

Apply one change at a time, in this order. Each change is one PR. Sources: `PRD-frontend.md` (v1.5.0) for behavior and copy, `docs/design-system.md` for visual design. Every UI change ends with the design QA checklist of the design system.

Backend status is from PRD section 21, re-checked on 2026-12-09 against the backend at PR #14 (commit `8883c25`). Before you start a change, pull the spec (`pnpm api:pull`, then `pnpm api:generate`) and check its open items again.

## Local setup

1. Run the backend in Docker from `../project-camp`: `docker compose up -d --build`, then `pnpm seed:docker`. Demo user: `alice` / `Password123!`. Mail goes to Mailpit at http://localhost:8025. The access token lasts 15 minutes in Docker, so the refresh flow runs in normal use.
2. The API allows `http://localhost:3000`. To run the web app on 3001, the local, uncommitted `docker-compose.override.yml` in `../project-camp` adds 3001 to `CORS_ORIGIN` and points `FRONTEND_URL` at it.
3. Tests: unit tests only, where needed (PRD 19, D-21). Verify with `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and a manual check in the browser.

## Redesign first (2026-12-09)

The "Trailhead" look is replaced by "Braun Instrument" (PRD D-23). Done on 2026-12-09, before change 11:

1. ✓ `PRODUCT.md`, `DESIGN.md` and the new `docs/design-system.md`; new `globals.css` tokens and shared primitives.
2. ✓ The screens already built (auth, shell, project list) are restyled. This was done directly, not as a separate `redesign-foundation` change.
3. ✓ The open changes no longer cite Trailhead tokens. `auth-recovery-demo` drops the trailhead panel; the landing page tells the product story instead.

Branches started before this date (board work in `.claude/worktrees/`) still use the old tokens and must be restyled when they merge.

| # | Change | Milestone | Backend: open items (done items are not listed) |
|---|---|---|---|
| ✓ | `setup-foundation` | M0 Setup | — (applied) |
| ✓ | `brand-identity` | M0 Setup | — (applied; archive it) |
| ✓ | `setup-api-client` | M0 Setup | — (applied; archive it) |
| ✓ | `setup-shared-ui` | M0 Setup | — (applied; archive it) |
| ✓ | `setup-ci-deploy` | M0 Setup | — (applied; archive it) |
| ✓ | `setup-monitoring` | M0 Setup | — (applied; archive it) |
| ✓ | `auth-login-register` | M1 Auth | — (applied; archive it) |
| ✓ | `auth-guard-session` | M1 Auth | — (applied; archive it) |
| ✓ | `auth-email-verification` | M1 Auth | — (applied; archive it) |
| ✓ | `app-shell` | M1 Auth | — (applied; archive it) |
| ✓ | `projects-list-create` | M2 Projects and board | — (applied; archive it) |
| 11 | `board-display` | M2 Projects and board | — (BE-26 is done: a non-member gets 404. The 403 mapping stays as a defense) |
| 12 | `board-filters` | M2 Projects and board | — |
| 13 | `board-drag-quick-add` | M2 Projects and board | — |
| 14 | `task-drawer-edit` | M2 Projects and board | — |
| 15 | `task-drawer-create-delete` | M2 Projects and board | — |
| 16 | `members-list-add` | M3 Members | — |
| 17 | `realtime-connection` | M4 Real-time | **BE-18 (required, still open at `8883c25`)** |
| 18 | `realtime-task-events` | M4 Real-time | **BE-18 (required)** |
| — | **P0 done: first public deploy** | | |
| 19 | `theme-dark-mode` | M5 P1 features | — |
| 20 | `subtasks` | M5 P1 features | BE-27 (soft: the UI does not read `Subtask.createdBy`) |
| 21 | `task-list-view` | M5 P1 features | — |
| 22 | `project-notes` | M5 P1 features | — |
| 23 | `members-manage` | M5 P1 features | — |
| 24 | `project-settings` | M5 P1 features | BE-10 (soft: the UI checks 1000 on `PATCH`) |
| 25 | `account-page` | M5 P1 features | — |
| 26 | `auth-recovery-demo` | M5 P1 features | — (demo user `alice` from `pnpm seed:docker`) |
| 26a | `landing-page` (to propose) | M5 P1 features | — (PRD 11.18; needs real screenshots, so after the board and drawer) |
| 27 | `realtime-p1-events` | M5 P1 features | **BE-18 (required)** |
| 28 | `board-card-actions` | M5 P1 features | — |
| 29 | `board-live-feedback` | M5 P1 features | **BE-18 (required)** |
| 30 | `board-performance-p1` | M5 P1 features | — |
| 31 | `responsive-layout` | M6 Quality | — |
| 33 | `ci-quality-gates` | M6 Quality | — (contract drift and bundle report only) |
| 34 | `perf-case-study` | M6 Quality | — |
| — | **P1 done: portfolio complete** | | |

"Soft" means the PRD gives an interim frontend behavior, so the change can start without it. "Required" means stop and wait (PRD 22.4 rule 5).

## Removed

| Change | Why |
|---|---|
| `e2e-tests` | Owner decision (2026-12-09, PRD D-21): no E2E, smoke or Lighthouse CI. The E2E IDs in PRD 19 stay as names for manual checks. |
| `component-tests` | Same decision: no component (RTL) or MSW tests. Necessary unit tests go into the change that adds the logic. |

**Why members (M3) come before real-time (M4).** The backend builds the Socket.IO server (BE-18) after the frontend has auth, the board and the members page, so it has a client to test against (PRD 15.1, D-20). M0 to M3 need no backend work (BE-08 is done).

**Why `project-notes` comes after `task-list-view`.** It reuses the `Pagination` component and the `Page<T>` list pattern from the list view.

**Why `theme-dark-mode` comes first in M5.** The dark tokens exist and pass the contrast check from `setup-foundation` on. Switching them on right after the P0 deploy means each P1 screen is built and checked in both themes once, instead of a retrofit pass over every screen at the end.

**Why `responsive-layout` stays in M6.** It changes components from several M5 changes. Until it lands, each UI change checks that its own content reflows (no fixed widths) at 375 px, even though the shell does not fit a phone yet.
