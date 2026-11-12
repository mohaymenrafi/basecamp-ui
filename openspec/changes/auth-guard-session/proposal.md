# Proposal

## Why

App routes must render only for logged-in users, and the check must not slow the first paint. A blocking guard creates a request waterfall (PERF-12), which is the first performance study in the README. When a session ends mid-use, the user must land on login and come back to the same page, instead of seeing broken screens.

## What Changes

- Add `AuthGate` in `src/app/(app)/layout.tsx`. It renders its children at once (shell and page skeletons) while `GET /users/me` runs in parallel with the page queries. On 401 after refresh it goes to `/login?redirect=<path>`. On a network error it shows the offline screen with "Retry".
- Add `PublicOnlyRedirect` on `/login` and `/register`. It checks for a session without blocking the static form, and goes to `/projects` if the user is logged in.
- Add the `/` route, which redirects to `/projects` (the guard sends logged-out users on to `/login`).
- Add the session-end handler. On the API client's "session ended" signal it runs the logout cleanups, clears the cache, goes to `/login?redirect=<current path>`, and shows "Your session ended. Log in again." one time.
- Add a `silentAuth` request option to the API client, so that session probes on public pages do not trigger the session-ended signal.

PRD IDs covered: FR-AUTH-02 (one call on start), FR-AUTH-09, 8.5, 9.1 (`/`), 11.16 (offline at start), PERF-12, UC-01 acceptance criterion 4 of 11.1 ("returns to the page they were on").

Backend dependencies: BE-01, BE-20.

Changes that must be applied before this one: `setup-api-client`, `setup-shared-ui`, `auth-login-register`.

## Capabilities

### New Capabilities
- `route-guard`: Which routes need a session, how the app checks it without delaying the page, and where users go when they are not logged in or the server is down.
- `session-lifecycle`: What happens when a session ends during use, and how the user returns to their page.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/auth/components/{auth-gate,public-only-redirect,offline-screen,session-end-listener}.tsx`, `src/app/page.tsx`, `src/app/(app)/layout.tsx` update.
- `src/lib/api-client.ts` gains the `silentAuth` option. Session-ended is not emitted for requests that set it.
