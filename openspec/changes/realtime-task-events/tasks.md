# Tasks

## 1. Infrastructure

- [ ] 1.1 Implement the dedupe buffer per design decision 1; verify unit tests for duplicates and eviction after 200
- [ ] 1.2 Add the `RealtimeEvent` union from the generated event schemas; verify `pnpm typecheck`
- [ ] 1.3 Add the handler registry in `events.ts` with dedupe and room check, and register it in `lifecycle.ts`; verify a unit test that events for another project are ignored

## 2. Handlers

- [ ] 2.1 Implement `handleTaskCreated`; verify unit tests for insert, already present, and list invalidation
- [ ] 2.2 Implement `handleTaskUpdated` with the stale check and window rule per decision 2; verify unit tests for newer, older, uncached-in-window and uncached-outside-window
- [ ] 2.3 Implement `handleTaskDeleted` with the drawer callback and actor toast; verify unit tests and an RTL test that an open drawer closes with "rafi deleted this task."
- [ ] 2.4 Add the `beforeRemoteTaskChange` and `onRemoteTaskChange` listener points; verify a unit test that `before` listeners run before the cache write, `on` listeners run after it, and they receive the type, task id or task, and actor

## 3. Verification

- [ ] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 3.2 Manual E2E-04: open the same board as the owner (Chrome) and a member (Firefox); move, create and delete tasks on one side and confirm the other side updates in under 1 second; delete the task the other side has open; check that the mover's own card does not flicker
