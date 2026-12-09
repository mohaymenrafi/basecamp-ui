# Proposal

## Why

With the socket connected, the board must actually follow what teammates do: new tasks appear, moved tasks move, deleted tasks vanish (UC-04, RT-01). This is the main portfolio proof (E2E-04). Duplicate, late and out-of-window events must never put wrong data on screen (RT-13 to RT-15).

## What Changes

- Add `features/realtime/events.ts`: the event envelope types (from the generated `Event*` schemas), a dedupe buffer of the last 200 `eventId`s, and a handler registry. Only this module writes socket data to the query cache.
- Handle `task:created`: add the task to the board cache if it is missing, and invalidate the list queries.
- Handle `task:updated`: replace the task in the board and detail caches. Ignore it if it is older than the cached version. If the task is not cached, add it only if it falls inside the 100-task window.
- Handle `task:deleted`: remove the task from the caches. If the drawer shows it, close the drawer and show "<actor> deleted this task."

PRD IDs covered: RT-01, RT-04 (client side), RT-13, RT-14, RT-15, 15.6, 15.7 (P0 task rows), 7.1 rule 5, section 19 unit tests (event dedupe), E2E-04 behavior.

Deferred: the changed-card highlight (FR-BOARD-13) and the edit conflict notice (FR-TASK-11) are in `board-live-feedback`. `task:bulk-deleted` (P1) is in `realtime-p1-events`.

Backend dependencies: BE-18, BE-23 (done except the event schemas, which come with BE-18).

Changes that must be applied before this one: `realtime-connection`, `task-drawer-create-delete`.

## Capabilities

### New Capabilities
- `realtime-task-events`: How the board and drawer follow task changes made by other members, including duplicate, stale and out-of-window events.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/realtime/{events,dedupe,task-handlers}.ts` (+ tests).
- `lifecycle.ts` registers the handlers on connect.
