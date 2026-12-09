# Proposal

## Why

A user with an unverified email cannot log in (D-16). Register creates no session, and login returns 403 `EMAIL_NOT_VERIFIED` until the email is verified. Without the "Check your inbox" screen and the verify-link page, a new user has no way to learn what to do next or to finish verification. This is the last piece of P0 auth.

## What Changes

- Add `/verify-email` ("Check your inbox"), a public, logged-out screen. It reads an optional `email` search param, tells the user to open the link and then log in, and offers "I verified my email" (to `/login`) and "Use another account" (to `/register`).
- "Send a new link" always shows. It calls the public `POST /users/resend-email-verification` with `{ email }` (BE-25, done). Update 2026-12-09: the interim flag and the spam-folder text were removed.
- Add `/verify-email/[token]`: it calls `GET /users/verify-email/:token` exactly once and shows the verified or invalid-link state. Success sends the user to log in.
- Add the defensive branch from PRD 8.6: if `/users/me` ever returns `isEmailVerified: false`, or any request returns 403 `EMAIL_NOT_VERIFIED`, the app logs out locally and goes to `/verify-email`.

PRD IDs covered: FR-AUTH-10 (defensive part; the login redirect is in `auth-login-register`), FR-VER-01 to FR-VER-04 (FR-VER-05 was removed in PRD 1.4.4), 8.6 (frontend rows), 11.5, 11.15.

Backend dependencies: BE-08 (link points to `${FRONTEND_URL}/verify-email/:token`, done), BE-20 (`EMAIL_NOT_VERIFIED` code, done), BE-25 (public resend with `{ email }`, one 200 for every email, rate limited, done).

Changes that must be applied before this one: `auth-login-register`, `auth-guard-session`.

## Capabilities

### New Capabilities
- `email-verification`: The logged-out "Check your inbox" screen, the page that verifies an email from the link, and the defensive handling of an unverified session.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/app/(auth)/verify-email/page.tsx`, `src/app/(auth)/verify-email/[token]/page.tsx`, `src/features/auth/components/{check-inbox,verify-token,email-not-verified-listener}.tsx`.
- `AuthGate` gains the defensive unverified branch. `features/auth/api.ts` gains `verifyEmail` and `resendVerification` (used by "Send a new link").
- `features/auth/constants.ts` gains `RESEND_VERIFICATION_ENABLED` (default false).
