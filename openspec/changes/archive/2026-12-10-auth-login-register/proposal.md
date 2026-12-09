# Proposal

## Why

Nobody can use Project Camp without a session (UC-01). Login and register are also the first screens that a reviewer sees. They set the first impression and carry the strictest performance budget (`/login` LCP ≤ 2.0 s, ≤ 130 KB JS).

## What Changes

- Add the `(auth)` layout: the `Wordmark` at the top left and a centered card on the canvas, built per `docs/design-system.md` with an optional panel slot that `auth-recovery-demo` fills later. There is no app shell.
- Add `/login`: the "Email or username" and password fields, a show/hide toggle, the "Log in" button with a spinner, and the "Create an account" link. The login request sends `email` or `username` depending on `@`.
- Add `/register`: Email, Username, Password and Confirm password with PRD validation. After 201 it does not log in (the API creates no session for an unverified user, D-16). It goes to `/verify-email?email=<email>`.
- Login handles 403 `EMAIL_NOT_VERIFIED` by going to `/verify-email`, with `?email=` when the identifier contains `@` (FR-AUTH-10).
- Add the logout action (`useLogout`): call `POST /users/logout`, run registered cleanup (the socket disconnect comes later), clear the query cache, and go to `/login` (or a given target path), even if the request fails.
- Add safe redirect handling: keep `redirect` through login, and accept only relative paths that start with `/` and not `//`.
- Add `features/auth`: `api.ts`, `queries.ts` (`["auth","me"]` with `staleTime: Infinity`), `mutations.ts`, `schemas.ts`.
- Make both pages static: the form is in the prerendered HTML.

PRD IDs covered: UC-01 (part), FR-AUTH-02, FR-AUTH-05, FR-AUTH-06, FR-AUTH-07, FR-AUTH-08, FR-AUTH-10 (login redirect), NFR-15, 11.1 (P0 parts), 11.2, 16.1, 16.2 (register, login), PERF-10, section 19 unit test (redirect param check).

Deferred: "Forgot password?" link and "Try the demo" (P1, `auth-recovery-demo`). The redirect of logged-in users away from `/login` is in `auth-guard-session`.

Backend dependencies: BE-01 (cookie options), BE-11 (generic 401 login error), BE-20 (error codes). All done at backend commit `ef713d7`. BE-28 (rate limits) is open, so the 429 path exists but does not trigger yet.

Changes that must be applied before this one: `setup-foundation`, `brand-identity`, `setup-api-client`, `setup-shared-ui`.

## Capabilities

### New Capabilities
- `auth-login`: Starting a session with email or username and password, error feedback, and safe return to the page the user came from.
- `auth-registration`: Creating an account with validated fields, then sending the user to verify the email.
- `auth-logout`: Ending a session from the client, even when the server cannot be reached.

### Modified Capabilities
<!-- none -->

## Impact

- New dependencies: `react-hook-form`, `@hookform/resolvers`.
- New files: `src/app/(auth)/layout.tsx`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`, `src/features/auth/**`, `src/lib/safe-redirect.ts` (+ test).
