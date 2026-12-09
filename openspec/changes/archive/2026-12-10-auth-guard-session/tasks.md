# Tasks

## 1. API client support

- [x] 1.1 Add the `silentAuth` per-request option to the API client so that it skips `emitSessionEnded`; verify with an MSW test (test skipped)
- [x] 1.2 Make `QueryBoundary` render the skeleton for `UNAUTHORIZED` errors; verify with an RTL test (test skipped)

## 2. Guard

- [x] 2.1 Implement `AuthGate` per design decision 1 and render it in `src/app/(app)/layout.tsx`; verify with an MSW test that `/users/me` and a page query start in the same tick (test skipped; there are no page queries yet, so the parallel start was not observed)
- [x] 2.2 Redirect to `/login?redirect=<encoded path+search>` on `UNAUTHORIZED`; verify with an RTL test using a mocked router (test skipped; checked in the browser)
- [x] 2.3 Implement `OfflineScreen` per design decision 5 and show it on `NETWORK_ERROR`; verify an RTL test that Retry refetches (test skipped; checked in the browser)
- [x] 2.4 Add `src/app/page.tsx` redirecting to `/projects`; verify `curl -I /` returns a redirect (`curl -I /` returns 307)

## 3. Session end

- [x] 3.1 Implement `SessionEndListener` per design decision 2 (cleanups, cache clear, redirect, single toast only if a user was cached); verify with an MSW test that three failed requests show one toast (test skipped; one session end gave one toast in the browser; three parallel failures were not reproduced)
- [x] 3.2 Implement `PublicOnlyRedirect` and render it on `/login` and `/register`; verify that a logged-in user is redirected and `pnpm build` still marks both pages static (checked in the browser; `pnpm build` marks both pages static)

## 4. Verification

- [x] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass (lint, typecheck and build pass; tests skipped: tests are paused)
- [x] 4.2 Against the local API: open `/projects` logged out (quiet redirect), log in (return), delete cookies in DevTools and click something (single session-ended toast, return after login), stop the API and reload (offline screen, Retry works after restart) (2026-11-13: logged out, `/` and `/projects?task=xyz` go quietly to login with the encoded `redirect`; login returns to `/projects?task=xyz`; a logged-in user on `/login` goes to `/projects`; ending the session server side, then refetching, gives one toast and `/login?redirect=%2Fprojects`; Back goes through the guard again with no toast; API stopped → offline screen; Retry after restart reruns the check. Cookies are httpOnly, so `POST /users/logout` stood in for deleting them. The placeholder page has no action, so the refetch was triggered from React Query devtools.)
