# Proposal

## Why

P0 real-time covers tasks only. Members also expect live subtask progress, live member changes, and a clear exit when a project is deleted or their access is revoked. Without those, a removed user could keep looking at data they may no longer see (RT-02).

## What Changes

- Handle `task:bulk-deleted` like `task:deleted` for each id.
- Handle `subtask:created`, `subtask:updated` and `subtask:deleted`: update `subtasks` in the task detail cache (there is no separate subtask query, D-19) and `subtaskCount` on the task in the detail and board caches.
- Handle `member:added`, `member:updated` and `member:removed`: invalidate the members query. When the current user's own role changes, invalidate the project. When a member is removed, invalidate the board too.
- Handle `project:updated`: set the project cache and update it in the project list.
- Handle `project:deleted`: remove the caches. If the user is in that project, go to `/projects` with "<actor> deleted this project."
- Handle the user-room events `project:access-granted` ("<actor> added you to <project>.") and `project:access-revoked` (remove caches, leave the project if open, "You no longer have access to <projectName>.").

PRD IDs covered: RT-02, 15.7 (all P1 rows: task bulk, subtask, member, project, user room).

Backend dependencies: BE-18 (events), BE-23 (event schemas, which come with BE-18).

Changes that must be applied before this one: `realtime-task-events`, `subtasks`, `members-manage`, `project-settings`.

## Capabilities

### New Capabilities
- `realtime-project-events`: How subtasks, members, project details and the user's own access follow changes made by others, including leaving a project that was deleted or that the user was removed from.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/realtime/{subtask-handlers,member-handlers,project-handlers,user-handlers}.ts` (+ tests).
- `events.ts` registers the new handlers. User-room events skip the current-room check.
