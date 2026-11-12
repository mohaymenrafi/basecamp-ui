# Proposal

## Why

Goal 2 of the PRD is that changes by other members appear in under 1 second with no reload (UC-04). Every real-time event depends on one well-behaved socket. It must connect only for verified users, refresh its auth like the REST client does, join exactly the right project room, recover after drops without wrong data, and tell the user honestly whether updates are live.

## What Changes

- Add `features/realtime/socket.ts`: one `socket.io-client` instance per tab (`withCredentials`, `transports: ["websocket"]`, `autoConnect: false`, path `/socket.io`). It is loaded with a dynamic `import()` only after the user is verified.
- Add the lifecycle (PRD 15.4): connect when `["auth","me"]` is verified, disconnect on logout and on session end. On `connect_error UNAUTHORIZED`, refresh once and reconnect. If the refresh fails, end the session. On `connect_error EMAIL_NOT_VERIFIED`, apply the verification gate.
- Register the socket-id provider so that mutations send `X-Socket-Id` (needs the tracing flag from `setup-api-client`, which turns on with BE-15).
- Add `useProjectRoom(projectId)` in a new `projects/[projectId]/layout.tsx`: it emits `project:join` on entry and `project:leave` on exit. It does not rejoin when moving between board, list and members, and it does not retry a failed ack.
- After a reconnect: rejoin the room, and invalidate `["projects", projectId]` and `["projects"]`.
- Add `ConnectionStatus` in the topbar slot: Live (green), Reconnecting (amber, only after 10 s), Offline (grey), with the PRD tooltips.

PRD IDs covered: RT-02, RT-03, RT-05 to RT-12, RT-16 to RT-18 (by design), 15.3 to 15.5, 15.9, FR-SHELL-03, PERF-31 (fixed width), PERF-40.

Backend dependencies: BE-15 (CORS headers, open), BE-18 (Socket.IO server per PRD 15, including the `EMAIL_NOT_VERIFIED` handshake check; open). The backend builds BE-18 after frontend M3 (PRD 15.1, D-20), so this change starts milestone M4. Until then the status slot stays empty.

Changes that must be applied before this one: `auth-email-verification`, `app-shell`, `board-display`, `members-list-add` (M3 comes before real-time, D-20).

## Capabilities

### New Capabilities
- `realtime-connection`: When the socket connects and disconnects, how it authenticates and recovers, and which project room it is in.
- `connection-status`: The topbar indicator that tells the user whether live updates are on.

### Modified Capabilities
<!-- none -->

## Impact

- New dependency: `socket.io-client` v4 (loaded only in the authenticated app, after verification).
- New files: `src/features/realtime/{socket,lifecycle,status-store,use-project-room}.ts`, `src/features/realtime/{realtime-provider,connection-status}.tsx`, `src/app/(app)/projects/[projectId]/layout.tsx`.
- `src/lib/api-client.ts` exports `refreshOnce` for the socket to reuse.
