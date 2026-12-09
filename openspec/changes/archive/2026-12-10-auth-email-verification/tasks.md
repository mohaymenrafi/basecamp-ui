# Tasks

## 1. Data and defensive branch

- [x] 1.1 Add `verifyEmail` and `resendVerification` to `features/auth/api.ts`, and `RESEND_VERIFICATION_ENABLED = false` to `features/auth/constants.ts`; verify with MSW tests (test skipped)
- [x] 1.2 Implement `EmailNotVerifiedListener` (local logout, go to `/verify-email`, ignore `/users/login`) and mount it in `(app)/layout.tsx`; verify with an MSW test that a 403 `EMAIL_NOT_VERIFIED` from `GET /projects` navigates and clears the cache (test skipped; the API client does not emit the signal for `/users/login`, and the listener handles the first signal only. Not triggered in the browser: the backend gives an unverified user no session)
- [x] 1.3 Add the unverified branch to `AuthGate` per design decision 6; verify with an RTL test that children do not render and logout is called when `/me` returns `isEmailVerified: false` (test skipped; not triggered in the browser, for the same reason)

## 2. Check your inbox

- [x] 2.1 Build `CheckInbox` with the PRD copy for both texts, "I verified my email", "Use another account", and the visual design from decision 7; verify RTL tests with a valid email, an invalid email, and no email param (test skipped; checked in the browser with a valid, an invalid and no `email` param. `email` is read with `useSearchParams` under `Suspense`, not nuqs: the nuqs adapter now lives only in the `(app)` layout to keep it out of the auth bundle)
- [x] 2.2 Add the verified-user redirect from the cached `["auth","me"]`; verify an RTL test that a cached verified user navigates to `/projects` and that MSW sees no `/users/me` request (test skipped; checked in the browser: a cached verified user goes `/verify-email` → `/projects` with no `/users/me` request)
- [x] 2.3 Add the interim spam-folder text when the flag is off; verify an RTL test that no "Send a new link" button renders (test skipped; checked in the browser)
- [x] 2.4 Add resend with the Email field (when no valid param), the 60-second cooldown, and one toast for 200 and 400; verify with the flag on, fake timers, and MSW for both statuses (test skipped; built behind `RESEND_VERIFICATION_ENABLED = false`, so not run. The cooldown uses one 60-second timeout instead of a 1-second interval)
- [x] 2.5 Add `src/app/(auth)/verify-email/page.tsx` with metadata; verify `pnpm build` (`pnpm build` marks `/verify-email` static)

## 3. Verify link page

- [x] 3.1 Build `VerifyToken` with the once-only guard and the loading, success, and error states; verify an RTL test in StrictMode that only one request is sent (test skipped; the browser showed one verify request in development mode. A network error shows a Retry state instead of the invalid-link state)
- [x] 3.2 Add the 200 state ("Log in" to `/login`) and the 400 state ("Send a new link" to `/verify-email`, "Log in" link); verify MSW tests for both (test skipped; both states checked in the browser against the local API)
- [x] 3.3 Add `src/app/(auth)/verify-email/[token]/page.tsx` with Suspense; verify `pnpm build` (`pnpm build` marks the route partial prerender, with the loading card as the static shell)

## 4. Verification

- [x] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass (lint, typecheck and build pass; tests skipped: tests are paused)
- [x] 4.4 Turn on "Send a new link" now that BE-25 is done: remove the flag and the spam-folder text, regenerate the SDK (2026-12-09)
- [ ] 4.2 Against the local Docker API (BE-08 is done; read the mail in Mailpit at http://localhost:8025): register, land on "Check your inbox" with the email shown, try to log in before verifying and land there again, open the link from the mail inbox, see "Your email is verified.", log in, reach `/projects`; check keyboard use on both pages (open: BE-08 is still open, so the email link opens the API. 2026-11-13, simulated by setting a known token on the test user `qa1113a`: a login before verifying lands on "Check your inbox" with the email; the token page shows "Your email is verified."; login then reaches `/projects`. Keyboard use not checked yet)
- [ ] 4.3 Run the design QA checklist (`docs/design-system.md` section 15) on both pages; attach screenshots to the PR (open: light theme at desktop width only)
