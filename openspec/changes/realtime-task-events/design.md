# Design

## Context

The lifecycle from `realtime-connection` owns the socket. The cache helpers from `board-drag-quick-add` (`insertTask`, `replaceTask`, `removeTask`) update the board and detail caches. `replaceTask` merges, so a `task:updated` payload (a `Task` with no `subtaskCount`) keeps the cached count. `insertTask` from a `task:created` payload adds `subtaskCount: { total: 0, done: 0 }`. PRD 15.6 defines the envelope. The server skips the sender socket (RT-04, BE-15/BE-18).

## Goals / Non-Goals

**Goals:**
- Pure, unit-tested handlers: `(queryClient, event, context) => void`.
- Correctness under duplicates and reordering.

**Non-Goals:**
- Highlight, glide, screen-reader announcements and the conflict notice (`board-live-feedback`). Handlers expose two hook points for them: `beforeRemoteTaskChange` and `onRemoteTaskChange`.

## Decisions

### 1. Dedupe buffer
A ring buffer of 200 ids plus a `Set` for O(1) lookup (vercel-react-best-practices `js-set-map-lookups`). `seen(id)` returns true for duplicates, and otherwise records the id and evicts the oldest.

### 2. Handler shape
`handleTaskUpdated(qc, { projectId, payload: { task } })`:
1. If `task.projectId` is not the current room, ignore it (RT-02).
2. Read the cached board task. If it exists and `cached.updatedAt >= task.updatedAt`, ignore (RT-15).
3. If it is not cached: if the board has fewer than 100 items, or `task.updatedAt` is newer than the oldest cached item, insert it, and drop the oldest if the list exceeds 100 (RT-14).
4. Otherwise replace it in the board and detail caches.
5. Call `onRemoteTaskChange({ type, task, actor })` listeners (used later for the highlight and announcements).

Right before the cache write in steps 3 and 4 (and before the removal for `task:deleted`), the handler calls `beforeRemoteTaskChange({ type, taskId })` listeners synchronously. `board-live-feedback` uses it to measure card positions for the FLIP glide (`docs/design-system.md` 12.2). The listener must only read the DOM, never write the cache.

`task:created` inserts if missing and invalidates `["projects", id, "tasks", "list"]`. `task:deleted` removes the task. If `task` in the URL equals the id, the handler calls a registered `closeDrawerFor(taskId, actorName)` callback (registered by `TaskDrawer`), which closes the drawer and shows the toast.

### 3. Writes stay inside realtime
Handlers import cache helpers, not React. Registration happens in `lifecycle.ts` on `connect`. Listeners are removed on `stop()`. The `actor.username` in the toast comes from the envelope, rendered as text.

### 4. Batching
Several events in one frame each call `setQueryData`. TanStack Query batches notifications through its `notifyManager`, so columns render once per tick. No extra batching is needed.

### 5. Typing
Use the generated `EventTaskCreated`, `EventTaskUpdated` and `EventTaskDeleted` schemas re-exported from `src/types/api.ts`, and a discriminated union `RealtimeEvent` over `type`.

## Risks / Trade-offs

- [Clock skew between `updatedAt` values] → All `updatedAt` values come from the same server, so they are comparable.
- [A `task:updated` for a task outside the 100-task window has no cached `subtaskCount`] → Insert it with `{ total: 0, done: 0 }` only if it belongs in the window (RT-14), and let the next board refetch correct the count.
