# Proposal

## Why

With up to 100 cards, people need to find their own work and a specific task fast. Filters in the URL also make a filtered board shareable. The search box is one of the three risky interactions for INP (PRD 18.1.1), so it has to be built responsive from the start.

## What Changes

- Add a filter bar above the board: a search box ("Search tasks…") and an assignee select ("Assignee: All").
- Search filters the loaded tasks by title on the client, case-insensitive. The input updates at once. The filtering uses `useDeferredValue`. The value goes to the `q` search param with a 150 ms debounce.
- The assignee filter offers All, Me, Unassigned and each member, in the `assignee` search param (`me`, `unassigned`, or a user id), and filters on the client by comparing with `assignedTo.id`.
- When the filters hide every task: "No tasks match the filters." and a "Clear filters" button.

PRD IDs covered: FR-BOARD-07, FR-BOARD-08, FR-BOARD-14, PERF-22, 7.3 (shareable screen state in the URL).

Backend dependencies: BE-04 (member names for the select), BE-05 (populated `assignedTo`). Both done.

Changes that must be applied before this one: `board-display`.

## Capabilities

### New Capabilities
- `board-filters`: Narrowing the board by title text and by assignee, kept in the URL, with a clear way back to all tasks.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/board/components/{board-filters,assignee-filter,search-box}.tsx`, `src/features/board/filter-tasks.ts` (+ test).
- `features/board/search-params.ts` gains `q` and `assignee`. The column selector accepts the filter values.
