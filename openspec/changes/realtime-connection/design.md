# Design

## Context

PRD section 15 is the contract with the backend (BE-18). `setup-api-client` exposes `setSocketIdProvider` and the single-flight refresh. `auth-login-register` exposes `registerLogoutCleanup`. `auth-guard-session` handles `sessionEnded`. The topbar has a 112 px status slot.

## Goals / Non-Goals

**Goals:**
- One socket per tab, and one module that owns it (PRD 7.1 rule 5).
- Zero socket bytes on the auth pages (PERF-40).

**Non-Goals:**
- Event handlers (`realtime-task-events`, `realtime-p1-events`). Presence (P2).

## Decisions

### 1. Lazy module boundary
`RealtimeProvider` is mounted in `(app)/layout.tsx`. It watches `me`, and when `me?.isEmailVerified` it runs `import("@/features/realtime/lifecycle")` once and calls `start()`. Everything that imports `socket.io-client` sits behind that dynamic import (vercel-react-best-practices `bundle-conditional`). `stop()` is registered as a logout cleanup and runs on `sessionEnded`.

### 2. Status store
A tiny external store (`status-store.ts`) with `subscribe` and `getSnapshot`, read through `useSyncExternalStore`. States: `idle | connecting | connected | reconnecting | offline`, plus `reconnectingSince`. The indicator derives its display: show "Reconnecting" only when `now - reconnectingSince >= 10_000`, using one timeout set when reconnecting starts. No polling. The store lives outside the lazy chunk, so the topbar can render before the socket loads (it shows nothing for `idle` and `connecting`).

### 3. Auth recovery
On `connect_error`, read `err.message`:
- `UNAUTHORIZED`: if not already retried, `await refreshOnce()` and `socket.connect()`. If the refresh throws, `emitSessionEnded()`.
- `EMAIL_NOT_VERIFIED`: `emitEmailNotVerified()`.
- Otherwise: do nothing, and Socket.IO backs off (RT-07). After `reconnection_failed` or `navigator.onLine === false`, set `offline`.

The socket lives on the Manager (`socket.io.on("reconnect_attempt")` and similar) for the reconnecting state.

### 4. Room hook
`useProjectRoom(projectId)` lives in `src/app/(app)/projects/[projectId]/layout.tsx` through a small client component. The layout persists across `board`, `tasks`, `members` and `settings`, so the effect runs only when `projectId` changes (RT-09). The effect emits join with an ack. Cleanup emits leave. The current room is kept in the lifecycle module, so that the `connect` handler after a reconnect can rejoin it and invalidate `["projects", id]` and `["projects"]` (RT-11). A failed ack stores `blocked` for that id (RT-12).

### 5. Indicator design (`docs/design-system.md` sections 2, 9.2 and 11)
- An 8 px dot (the live lamp) and a `small` label in `ink-muted`, 8 px apart, inside the fixed 112 px slot. Live: a `signal` dot with a 3 px `signal` 18 % halo; it breathes once on first connect (design system 12.2). Reconnecting: a `status-progress` dot. Offline: an `ink-muted` dot.
- The Live dot plays one soft 2-second opacity "breath" (1 → 0.4 → 1) when it first connects in a session, then stays still (frontend-design: one deliberate moment, not constant motion). No breath under reduced motion.
- The indicator is a focusable `span` (`tabIndex={0}`) that triggers the shadcn `Tooltip` with the PRD copy, so keyboard users can read it. Tooltip timing follows `setup-foundation`: 400 ms first delay, instant between tooltips (emil-design-eng).

## Risks / Trade-offs

- [The backend server is not ready: BE-18 is built after frontend M3 (PRD 15.1)] → This change is blocked until then. Check it before starting (PRD 22.4 rule 5). The tracing flag is already on (BE-15 done, 2026-12-09), so `X-Socket-Id` goes out as soon as the provider returns an id.
- [The socket connects before the cookie refresh in a fresh tab] → The handshake sends the cookie the browser has. A 401 goes through decision 3.
- [Leave on unmount races with a fast join to another project] → Emit leave before join, in effect order (cleanup runs first).
