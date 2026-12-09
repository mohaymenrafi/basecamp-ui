# Proposal

## Why

Users forget passwords (UC-07), and without a reset flow they lose their account. Reviewers should be able to try the app in under 2 minutes with no sign-up (Goal 4, UC-09). A "Try the demo" button that opens a project with data is the fastest way. The landing page at `/` (D-22, change `landing-page`) tells visitors what the product does; the auth pages stay a single centered card (`docs/design-system.md` 12.3).

## What Changes

- Add `/forgot-password`: an Email field, "Send reset link", and "Back to log in". Every response except a network error or 422 shows the same message, so it never reveals whether an account exists.
- Add `/reset-password/[token]`: New password, Confirm password, "Set new password". 200 → `/login` with a toast. 404 → "This link is not valid or it expired." with a link to `/forgot-password`.
- Add the "Forgot password?" link to the login form.
- Add "Try the demo" to the login screen. It logs in with `NEXT_PUBLIC_DEMO_USERNAME` and `NEXT_PUBLIC_DEMO_PASSWORD`, and it is hidden when those vars are missing.

PRD IDs covered: UC-07, UC-09, FR-AUTH-11, 1.2 Goal 4, 11.1 (P1 elements), 11.3, 11.4, 9.1 (`/forgot-password`, `/reset-password/:token`), 17.5 (design system), 20.2 (demo vars), PERF-10 and the `/login` budget.

Backend dependencies: BE-09 (200 for unknown emails; the UI already hides it), BE-12 (done: `pnpm seed:docker` creates the verified demo user `alice` / `Password123!` with projects, tasks, subtasks and notes; no nightly reset).

Changes that must be applied before this one: `auth-login-register`, `auth-guard-session`. P0 must be deployed.

## Capabilities

### New Capabilities
- `password-recovery`: Requesting a reset link and setting a new password from it, without revealing which emails have accounts.
- `demo-login`: One-click access to a demo account for reviewers.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/app/(auth)/forgot-password/page.tsx`, `src/app/(auth)/reset-password/[token]/page.tsx`, `src/features/auth/components/{forgot-password-form,reset-password-form,demo-login-button}.tsx`.
- `LoginForm` gains the link and the demo button. README notes that the demo password is public on purpose.
