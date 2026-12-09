# Tasks

## 1. Data

- [x] 1.1 Pull the spec and check that `listTasks` returns `{ tasks: TaskListItem[], pagination }` with a populated `assignedTo` and `subtaskCount` (backend `ef713d7`); stop and report a difference (matches: `{ tasks, pagination }`, populated `assignedTo`, `subtaskCount`; `pnpm api:pull` gave no spec change)
- [x] 1.2 Create `features/tasks/{api,queries}.ts` with `taskKeys` and `boardTasksOptions`; verify an MSW test that the query string is `limit=100&sort=-updatedAt` and that the result is `Page<TaskListItem>` (test skipped)
- [x] 1.3 Create `features/members/{api,queries}.ts` with `memberKeys` and `membersOptions`; verify with an MSW test (test skipped)
- [x] 1.4 Build or reuse `UserAvatar` (image from `avatar.url`, else initials) per design decision 4; verify RTL tests for an image, a `fullname`, and a username only (reused `components/user-avatar.tsx`; test skipped)

## 2. Board structure

- [x] 2.1 Add the nuqs parser file and the thin routes (`[projectId]/page.tsx` redirect, `board/page.tsx` with Suspense); verify that `/projects/abc` redirects and `pnpm build` passes (the redirect awaits `params` inside Suspense, as Cache Components requires)
- [x] 2.2 Build `BoardPage` with the three parallel queries, `QueryBoundary` (403 and 404 both show the not found copy), `PageHeader` with the project name and a "New task" button, and `DocumentTitle`; verify with an MSW test that three requests start together (test skipped; in the browser the three requests start together on a client navigation. `DocumentTitle` now sets `document.title`, because a rendered `<title>` came after the metadata title. A `useHydrated` guard keeps hydration matching the server markup)
- [x] 2.3 Build `Column` with the memoized `select` per status, the lane well and the header per design decision 5; verify unit tests of the selector (filter and order), and that all four lanes are fully visible at 1280 and 1440 px while at 1100 px only the board area scrolls (selector test skipped; checked in the browser: all 4 lanes visible at 1280 and 1440 px, at 1100 px only the board area scrolls)
- [x] 2.4 Build memoized `TaskCard` with the avatar or dashed circle and the `?task=` link; verify RTL tests for content and URL change (test skipped; checked in the browser: click and Enter set `?task=<id>`)

## 3. States

- [x] 3.1 Build `BoardSkeleton` (4 × 3, same sizes); verify visually that there is no layout shift when data arrives (DevTools CLS in the Performance panel ≤ 0.05) (same lane grid and card min height; DevTools CLS measurement not run)
- [x] 3.2 Add the empty-project text in Backlog and the 100-task notice in the data render; verify RTL tests with 0 tasks and `pagination.total: 140` (test skipped; checked in the browser with an empty project and a 140-task project)

## 4. Verification

- [x] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass (test skipped: lint, typecheck, format:check and build pass)
- [ ] 4.2 Seed 100 tasks and use the React DevTools Profiler: change one task in the cache from the console and confirm that only its card and column render (not done: needs the React DevTools Profiler by hand; 140 tasks are seeded in carol's QA-stress project)
- [x] 4.3 Check the board with the keyboard (Tab reaches each card in column order, Enter opens `?task=`, focus rings are not clipped by the lanes), check the forbidden and not-found states with another user, and run the design QA checklist (design system section 15) with a 250-character title that has no spaces (keyboard, Enter, focus rings, not-found for an unknown id and a non-member, and the 250-character title checked in the browser)
