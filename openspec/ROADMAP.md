# Build order

Apply one change at a time, in this order. Each change is one PR. Sources: `PRD-frontend.md` (v1.4.1) for behavior and copy, `docs/design-system.md` for visual design. Every UI change ends with the design QA checklist (design system section 15).

Backend status is from PRD section 21, re-checked on 2026-11-13 against the backend at commit `343cc9e`. The API contract (OpenAPI) is the same as at `ef713d7`; the commits since then add tests and logging, make non-members get 404 (BE-26) and allow `X-Request-Id` in CORS (part of BE-15). Before you start a change, pull the spec (`pnpm api:pull`) and check its open items again.

## Before you start change 1

1. Commit the applied `setup-foundation` work first (the `src/` move, `package.json`, ESLint). One change is one PR.
2. Run the backend with `pnpm dev` and `pnpm seed` in `project-camp`. Set `FRONTEND_URL` and `CORS_ORIGIN` to `http://localhost:3000`.
3. For changes 2 and 7 (refresh flow, session end), set `ACCESS_TOKEN_EXPIRY=1m` in the backend `.env`. The real `.env` has `150m`, so the refresh path does not run in normal dev. Set it back after the test.
4. Changes 1 to 7 need no backend work. Change 8 needs BE-08 (see the table). Change 17 needs BE-18 and the `X-Socket-Id` CORS header. Build both in the backend before you start them.

| # | Change | Milestone | Backend: open items (done items are not listed) |
|---|---|---|---|
| ✓ | `setup-foundation` | M0 Setup | — (applied) |
| 1 | `brand-identity` | M0 Setup | — |
| 2 | `setup-api-client` | M0 Setup | BE-15 (partial: `X-Request-Id` is allowed now, `X-Socket-Id` is not. Soft: the tracing-headers flag stays off until both work), BE-23 docs UI (not needed) |
| 3 | `setup-shared-ui` | M0 Setup | — |
| 4 | `setup-ci-deploy` | M0 Setup | — |
| 5 | `setup-monitoring` | M0 Setup | BE-15 (soft: breadcrumbs without request id) |
| 6 | `auth-login-register` | M1 Auth | BE-28 (soft: 429 path does not trigger yet) |
| 7 | `auth-guard-session` | M1 Auth | — |
| 8 | `auth-email-verification` | M1 Auth | **BE-08 (required: the email link opens the API)**, BE-25 (soft: resend hidden) |
| 9 | `app-shell` | M1 Auth | — |
| 10 | `projects-list-create` | M2 Projects and board | — |
| 11 | `board-display` | M2 Projects and board | — (BE-26 is done: a non-member gets 404. The 403 mapping stays as a defense) |
| 12 | `board-filters` | M2 Projects and board | — |
| 13 | `board-drag-quick-add` | M2 Projects and board | — |
| 14 | `task-drawer-edit` | M2 Projects and board | — |
| 15 | `task-drawer-create-delete` | M2 Projects and board | — |
| 16 | `members-list-add` | M3 Members | — |
| 17 | `realtime-connection` | M4 Real-time | **BE-18 (required)**, **BE-15 (required: only `X-Socket-Id` is still missing)** |
| 18 | `realtime-task-events` | M4 Real-time | **BE-18 (required)** |
| — | **P0 done: first public deploy** | | |
| 19 | `theme-dark-mode` | M5 P1 features | — |
| 20 | `subtasks` | M5 P1 features | BE-27 (soft: the UI does not read `Subtask.createdBy`) |
| 21 | `task-list-view` | M5 P1 features | — |
| 22 | `project-notes` | M5 P1 features | — |
| 23 | `members-manage` | M5 P1 features | — |
| 24 | `project-settings` | M5 P1 features | BE-10 (soft: the UI checks 1000 on `PATCH`) |
| 25 | `account-page` | M5 P1 features | — |
| 26 | `auth-recovery-demo` | M5 P1 features | — (demo user from the backend `pnpm seed`) |
| 27 | `realtime-p1-events` | M5 P1 features | **BE-18 (required)** |
| 28 | `board-card-actions` | M5 P1 features | — |
| 29 | `board-live-feedback` | M5 P1 features | **BE-18 (required)** |
| 30 | `board-performance-p1` | M5 P1 features | — |
| 31 | `responsive-layout` | M6 Quality | — |
| 32 | `component-tests` | M6 Quality | — |
| 33 | `ci-quality-gates` | M6 Quality | BE-22. **Blocked:** depends on the deferred `e2e-tests` (see below) |
| 34 | `perf-case-study` | M6 Quality | — |
| — | **P1 done: portfolio complete** | | |

"Soft" means the PRD gives an interim frontend behavior, so the change can start without it. "Required" means stop and wait (PRD 22.4 rule 5).

## Deferred

| Change | Why | What it affects |
|---|---|---|
| `e2e-tests` | Owner decision (2026-11-04): no E2E tests for now. The change is kept but not updated to PRD v1.4.0. Update it with `/opsx:update e2e-tests` before you pick it up. Also fix the health path there: the API serves `/api/v1/health`, not `/healthcheck` or `/api/v1/healthcheck`. | `ci-quality-gates` lists it as a prerequisite and uses its Playwright setup for the `e2e` and `smoke` jobs. Several proposals name E2E IDs that "are tested later in `e2e-tests`"; those tests do not exist until it comes back. |

**Why members (M3) come before real-time (M4).** The backend builds the Socket.IO server (BE-18) after the frontend has auth, the board and the members page, so it has a client to test against (PRD 15.1, D-20). M0 to M3 need no backend work except BE-08.

**Why `project-notes` comes after `task-list-view`.** It reuses the `Pagination` component and the `Page<T>` list pattern from the list view.

**Why `theme-dark-mode` comes first in M5.** The dark tokens exist and pass the contrast check from `setup-foundation` on. Switching them on right after the P0 deploy means each P1 screen is built and checked in both themes once, instead of a retrofit pass over every screen at the end.

**Why `responsive-layout` stays in M6.** It changes components from several M5 changes. Until it lands, each UI change checks that its own content reflows (no fixed widths) at 375 px, even though the shell does not fit a phone yet.
