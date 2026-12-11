# Tasks

## 1. Permissions

- [x] 1.1 Implement `src/lib/permissions.ts` with the `Action` union, `MATRIX` and `can()` per design decision 1; verify `pnpm typecheck`
- [ ] 1.2 Write `permissions.test.ts` covering all 15 actions × 3 roles, undefined role, owner target, self target and the owner role on add; verify `pnpm test --run` passes (skipped: tests are paused)

## 2. Formatting and avatar

- [x] 2.1 Implement `src/lib/format.ts` (`formatRelative`, `formatDate`, `initials`, `hasAvatarImage`) with cached `Intl` formatters; verify unit tests for minutes, hours, days and "yesterday" (test skipped)
- [x] 2.2 Implement `UserAvatar` (image or initials, unassigned dashed variant); verify tests that no `<img>` renders for `avatar: {}` or the placehold.co default, and that initials use `fullname` before `username` (test skipped)
- [x] 2.3 Implement `src/lib/identity.ts` (FNV-1a hash of the id → one of six identity names) and use it in `UserAvatar`; verify a unit test that the same id always maps to the same name and that all six names occur over 600 random ids (test skipped)
- [x] 2.4 Implement `Blaze` and `Notice` per design decision 4; verify RTL tests that the blaze is `aria-hidden` and that both notice variants render their icon and text (test skipped)

## 3. State components

- [x] 3.1 Implement `DelayedSkeleton` with the CSS delay; verify that a fast render shows no skeleton and a slow one shows it after 200 ms
- [x] 3.2 Implement `EmptyState`, `ErrorState` (with Retry), `ForbiddenState` and `NotFoundState` with PRD 17.2 copy; verify RTL tests for copy and the Retry callback (test skipped)
- [x] 3.3 Implement `QueryBoundary` mapping status 403 → forbidden (or not found with `forbidden="not-found"`), 404 → not found, other errors → error state; verify RTL tests with MSW for each status and both `forbidden` values (test skipped)
- [x] 3.4 Implement `ConfirmDialog` on shadcn AlertDialog with focus on Cancel; verify an RTL test that Enter right after opening cancels and focus returns to the trigger (test skipped)
- [x] 3.5 Implement `Spinner` per design decision 4 (700 ms rotation that keeps turning under reduced motion); verify visually with reduced-motion emulation

## 4. Verification

- [x] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass (lint, typecheck and build pass; `pnpm test` not run: tests are paused)
- [x] 4.2 Render every state, avatar size and identity hue on a temporary dev page, in light and with `class="dark"`; run the design QA checklist (design system section 15), then delete the page

## Implementation notes

- Tests were paused by owner decision at the time, so no test files were added. Behavior was checked on a temporary dev page in light and dark: avatar sizes and hues, the unassigned slot, the placehold.co default (no `<img>`), blazes, notices, the delayed skeleton, all four states, and the confirm dialog (focus starts on Cancel, Enter cancels, focus returns to the trigger).
- `Spinner` already existed from `setup-foundation` and matches design decision 4 (no `motion-reduce` override, so it keeps turning).
- `UserAvatar` uses `next/image` with `unoptimized` and a fixed size, so no `images.remotePatterns` entry is needed (the proposal listed one; design decision 4 says it is not needed). Revisit when avatar upload exists.
- `ConfirmDialog` is built on a new restyled `src/components/ui/alert-dialog.tsx`. The avatar primitive now takes `Identity` from `src/lib/identity.ts`.
- `GoToProjects` casts `/projects` to `Route` until `projects-list-create` adds that page (typed routes reject unknown paths).
- Under Cache Components, calling `formatRelative()` (which reads `Date.now()`) while a client component prerenders raises "unstable value `Date.now()`". Features that show relative times must render them inside a `<Suspense>` boundary or after mount.

