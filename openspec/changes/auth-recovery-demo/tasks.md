# Tasks

## 1. Forgot and reset

- [ ] 1.1 Add `forgotPassword` and `resetPassword` to `features/auth/api.ts`; verify in the browser against the Docker API (test skipped)
- [ ] 1.2 Build `ForgotPasswordForm` with the same-result rule per design decision 1, plus the static page; verify in the browser for 200, 400, 422 and offline, and that `pnpm build` marks the page static
- [ ] 1.3 Build `ResetPasswordForm` and the `[token]` page per decision 2; verify in the browser with a real reset email from Mailpit (200: navigation and toast) and a bad token (404)
- [ ] 1.4 Add the "Forgot password?" link to `LoginForm`; verify in the browser

## 2. Demo

- [ ] 2.1 Build `DemoLoginButton` per decision 3 and add it to the login screen; verify in the browser with and without the env vars
- [ ] 2.2 Set the demo vars in Vercel Production and in `.env.example` (placeholder values); add the README note about the public demo password; verify on a preview build that the button renders

## 3. Verification

- [ ] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`; all pass
- [ ] 3.2 Manual UC-07: request a reset for a known and an unknown email (same message), open the email link, set a new password, log in. Manual UC-09: "Try the demo" lands on a project with data in one click
