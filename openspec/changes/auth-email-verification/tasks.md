# Tasks

## 1. Data and defensive branch

- [ ] 1.1 Add `verifyEmail` and `resendVerification` to `features/auth/api.ts`, and `RESEND_VERIFICATION_ENABLED = false` to `features/auth/constants.ts`; verify with MSW tests
- [ ] 1.2 Implement `EmailNotVerifiedListener` (local logout, go to `/verify-email`, ignore `/users/login`) and mount it in `(app)/layout.tsx`; verify with an MSW test that a 403 `EMAIL_NOT_VERIFIED` from `GET /projects` navigates and clears the cache
- [ ] 1.3 Add the unverified branch to `AuthGate` per design decision 6; verify with an RTL test that children do not render and logout is called when `/me` returns `isEmailVerified: false`

## 2. Check your inbox

- [ ] 2.1 Build `CheckInbox` with the PRD copy for both texts, "I verified my email", "Use another account", and the visual design from decision 7; verify RTL tests with a valid email, an invalid email, and no email param
- [ ] 2.2 Add the verified-user redirect from the cached `["auth","me"]`; verify an RTL test that a cached verified user navigates to `/projects` and that MSW sees no `/users/me` request
- [ ] 2.3 Add the interim spam-folder text when the flag is off; verify an RTL test that no "Send a new link" button renders
- [ ] 2.4 Add resend with the Email field (when no valid param), the 60-second cooldown, and one toast for 200 and 400; verify with the flag on, fake timers, and MSW for both statuses
- [ ] 2.5 Add `src/app/(auth)/verify-email/page.tsx` with metadata; verify `pnpm build`

## 3. Verify link page

- [ ] 3.1 Build `VerifyToken` with the once-only guard and the loading, success, and error states; verify an RTL test in StrictMode that only one request is sent
- [ ] 3.2 Add the 200 state ("Log in" to `/login`) and the 400 state ("Send a new link" to `/verify-email`, "Log in" link); verify MSW tests for both
- [ ] 3.3 Add `src/app/(auth)/verify-email/[token]/page.tsx` with Suspense; verify `pnpm build`

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 Against the local API (needs BE-08): register, land on "Check your inbox" with the email shown, try to log in before verifying and land there again, open the link from the mail inbox, see "Your email is verified.", log in, reach `/projects`; check keyboard use on both pages
- [ ] 4.3 Run the design QA checklist (`docs/design-system.md` section 15) on both pages; attach screenshots to the PR
