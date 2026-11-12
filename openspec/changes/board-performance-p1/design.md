# Design

## Context

The column `select` structure exists (`board-display`). The drawer is statically imported today, and its first-open time was recorded in `task-drawer-edit` as the "before" value.

## Goals / Non-Goals

**Goals:**
- Measurable improvements with recorded numbers.

**Non-Goals:**
- React Compiler (PERF-26, P2). INP benchmark in CI (PERF-07, P2).

## Decisions

### 1. Prefetch
`prefetchBoard(qc, projectId)` calls `prefetchQuery` for the project, board tasks and members. These respect `staleTime`, so cached and fresh data is not refetched. Sidebar rows and project cards call it in `onPointerEnter` and `onFocus`, through a `useCallback` that is stable per id. No delay timer is needed: prefetches are deduped and cheap (vercel-react-best-practices `bundle-preload`).

### 2. Lazy drawer with preload
`const TaskDrawer = dynamic(() => import("@/features/tasks/components/task-drawer"), { ssr: false, loading: () => null })`. `preloadDrawer = () => import("@/features/tasks/components/task-drawer")` is called on card `pointerenter` and `focus` (once, through a module flag). The drawer renders only when `task` is set. A deep link with `?task=` loads it right away.

### 3. Measurements
Use Chrome DevTools with 4× CPU throttling and 100 seeded tasks. Record: first-drawer-open INP before and after, the board route first-load JavaScript before and after (from the build output), and the profiler render counts for one remote update. Write the numbers to `docs/perf/board.md` with date, commit and method.

## Risks / Trade-offs

- [Touch devices have no hover] → `focus` and `pointerdown` still preload, and the drawer still opens fast because the chunk is small.
