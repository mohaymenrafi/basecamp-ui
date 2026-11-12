# Tasks

## 1. Core

- [ ] 1.1 Confirm BE-18 and BE-15 on the local API (handshake with cookie, `project:join` ack, CORS allows `X-Socket-Id`); stop and report if missing; turn on `TRACING_HEADERS_ENABLED` in `src/lib/api-client.ts`
- [ ] 1.2 Add `socket.io-client`; implement `socket.ts` with the PRD 15.3 options and `status-store.ts` per design decision 2; verify unit tests for state transitions
- [ ] 1.3 Implement `lifecycle.ts` (`start`, `stop`, socket-id provider registration, Manager listeners); verify with a mocked socket that `X-Socket-Id` is provided only while connected
- [ ] 1.4 Add auth recovery per decision 3; verify unit tests with a mocked socket for UNAUTHORIZED with refresh success, refresh failure, and EMAIL_NOT_VERIFIED
- [ ] 1.5 Build `RealtimeProvider` with the dynamic import and cleanup registration; mount it in `(app)/layout.tsx`; verify in the build output that `/login` has no socket.io chunk

## 2. Rooms

- [ ] 2.1 Add `projects/[projectId]/layout.tsx` with `useProjectRoom`; verify with a mocked socket that moving between subroutes emits nothing and switching projects emits leave then join
- [ ] 2.2 Add the reconnect rejoin and the invalidation of `["projects", id]` and `["projects"]`; verify a unit test
- [ ] 2.3 Add the no-retry rule for failed acks; verify a unit test

## 3. Indicator

- [ ] 3.1 Build `ConnectionStatus` per decision 5 and render it in the topbar slot; verify fake-timer RTL tests for the under-10-second and 10-second cases and the offline state

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 Against the local API: log in and see "Live"; stop the API for 15 seconds and see "Reconnecting", then "Live" again; turn off the network in DevTools and see "Offline"; check in the Network panel that mutations carry `X-Socket-Id`; check that the indicator never moves the topbar
