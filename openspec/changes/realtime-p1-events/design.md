# Design

## Context

The handler registry, dedupe and room check come from `realtime-task-events`. The subtask cache helpers come from `subtasks`. Subtasks live in `TaskDetail.subtasks` in the task detail cache (D-19). The member and project keys exist.

## Goals / Non-Goals

**Goals:**
- Every PRD 15.7 row handled by a pure, tested function.

**Non-Goals:**
- Presence (P2).

## Decisions

### 1. Two event scopes
Project-room events go through the current-room check. User-room events (`project:access-*`) skip it, because they arrive in `user:<id>`.

### 2. Leaving a project
A shared `leaveProjectIfOpen(projectId, toastText)` checks `pathname.startsWith("/projects/" + id)` through a registered router callback, then calls `router.replace("/projects")`, `removeQueries(["projects", id])`, and updates `["projects"]` by filtering the id out. The toast shows after the navigation, in the next frame (PERF-24). The room hook's cleanup emits `project:leave`. The server has already removed the socket from the room (PRD 15.7), so that emit is harmless.

### 3. Subtasks
Subtask events use the same stale check as tasks (`updatedAt`), and `adjustSubtaskCount` only when the cached `TaskDetail.subtasks` does not already contain the change. When the task detail is not cached (the drawer is closed), they adjust only the board count from the event payload.

### 4. Members
`member:updated` with `payload.member.user.id === me.id` → invalidate `["projects", id]` and `["projects"]` (the role changed). This re-runs `can()` everywhere through `useProjectRole`.

## Risks / Trade-offs

- [Toast spam during a burst of member events] → Member events do not toast. Only access and delete events do.
