# Tasks

## 1. Data

- [ ] 1.1 Pull the spec and check that `listTasks` returns `{ tasks: TaskListItem[], pagination }` with a populated `assignedTo` and `subtaskCount` (backend `ef713d7`); stop and report a difference
- [ ] 1.2 Create `features/tasks/{api,queries}.ts` with `taskKeys` and `boardTasksOptions`; verify an MSW test that the query string is `limit=100&sort=-updatedAt` and that the result is `Page<TaskListItem>`
- [ ] 1.3 Create `features/members/{api,queries}.ts` with `memberKeys` and `membersOptions`; verify with an MSW test
- [ ] 1.4 Build or reuse `UserAvatar` (image from `avatar.url`, else initials) per design decision 4; verify RTL tests for an image, a `fullname`, and a username only

## 2. Board structure

- [ ] 2.1 Add the nuqs parser file and the thin routes (`[projectId]/page.tsx` redirect, `board/page.tsx` with Suspense); verify that `/projects/abc` redirects and `pnpm build` passes
- [ ] 2.2 Build `BoardPage` with the three parallel queries, `QueryBoundary` (403 and 404 both show the not found copy), `PageHeader` with the project name and a "New task" button, and `DocumentTitle`; verify with an MSW test that three requests start together
- [ ] 2.3 Build `Column` with the memoized `select` per status, the lane well and the header per design decision 5; verify unit tests of the selector (filter and order), and that all four lanes are fully visible at 1280 and 1440 px while at 1100 px only the board area scrolls
- [ ] 2.4 Build memoized `TaskCard` with the avatar or dashed circle and the `?task=` link; verify RTL tests for content and URL change

## 3. States

- [ ] 3.1 Build `BoardSkeleton` (4 × 3, same sizes); verify visually that there is no layout shift when data arrives (DevTools CLS in the Performance panel ≤ 0.05)
- [ ] 3.2 Add the empty-project text in Backlog and the 100-task notice in the data render; verify RTL tests with 0 tasks and `pagination.total: 140`

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 Seed 100 tasks and use the React DevTools Profiler: change one task in the cache from the console and confirm that only its card and column render
- [ ] 4.3 Check the board with the keyboard (Tab reaches each card in column order, Enter opens `?task=`, focus rings are not clipped by the lanes), check the forbidden and not-found states with another user, and run the design QA checklist (design system section 15) with a 250-character title that has no spaces
