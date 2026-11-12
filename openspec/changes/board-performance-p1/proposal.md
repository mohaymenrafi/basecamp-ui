# Proposal

## Why

The P1 performance rules make the board feel instant at its two slowest moments: arriving at a project and opening the drawer for the first time. They also produce two of the three "before and after" studies for the README (D-13).

## What Changes

- Prefetch a project's board data (project, board tasks, members) when the user hovers over or focuses a project link (sidebar and project cards). `next/link` already prefetches the route code.
- Load the task drawer with `next/dynamic`, and preload its code on `pointerenter` and `focus` of a card, so that the first open stays fast while the board's initial JavaScript shrinks.
- Confirm that each column re-renders only for its own tasks (the column `select` from `board-display`), and record the profiler evidence.
- Record before-and-after measurements for the drawer change and the board responsiveness study.

PRD IDs covered: PERF-17, PERF-21 (verification), PERF-23, 18.1.9 (study data for "Board responsiveness" and "Lazy drawer with preload").

Backend dependencies: none.

Changes that must be applied before this one: `board-card-actions`, `board-live-feedback`, `subtasks` (so that the measured drawer is complete).

## Capabilities

### New Capabilities
- `board-performance`: Fast arrival at a project and a fast first drawer open, through prefetching and on-demand code loading.

### Modified Capabilities
<!-- none -->

## Impact

- New file: `src/features/board/prefetch.ts`. `TaskDrawer` is imported through `next/dynamic` in the board and list pages.
- `docs/perf/` gains the measurement notes used by `perf-case-study`.
