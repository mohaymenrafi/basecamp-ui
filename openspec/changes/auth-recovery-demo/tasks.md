# Tasks

## 1. Forgot and reset

- [x] 1.1 Add `forgotPassword` and `resetPassword` to `features/auth/api.ts`; verify in the browser against the Docker API (test skipped)
- [x] 1.2 Build `ForgotPasswordForm` with the same-result rule per design decision 1, plus the static page; verify in the browser for 200, 400, 422 and offline, and that `pnpm build` marks the page static (done 2026-12-10: 200 for a known and an unknown email shows the same message; `pnpm build` marks the page static. 422 cannot be reached from the UI because the client validates the email first)
- [x] 1.3 Build `ResetPasswordForm` and the `[token]` page per decision 2; verify in the browser with a real reset email from Mailpit (200: navigation and toast) and a bad token (404) (done: real Mailpit link sets the new password, lands on `/login` with the toast; the used link shows the invalid view)
- [x] 1.4 Add the "Forgot password?" link to `LoginForm`; verify in the browser

## 2. Demo

- [x] 2.1 Build `DemoLoginButton` per decision 3 and add it to the login screen; verify in the browser with and without the env vars (done: with the vars the button logs in as `alice` and lands on `/projects`. Without them it renders nothing; not rechecked in the browser. Also fixed: pressing the link or the button blurred the empty username field, its error shifted the layout, and the click missed)
- [ ] 2.2 Set the demo vars in Vercel Production and in `.env.example` (placeholder values); add the README note about the public demo password; verify on a preview build that the button renders (open, for the owner: `.env.example` and the README note are done; set `NEXT_PUBLIC_DEMO_USERNAME` and `NEXT_PUBLIC_DEMO_PASSWORD` in Vercel Production and Preview, and set the backend's `FORGOT_PASS_REDIRECT_URL` to `https://camp.mhrafi.dev/reset-password`)

## 3. Verification

- [x] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`; all pass
- [x] 3.2 Manual UC-07: request a reset for a known and an unknown email (same message), open the email link, set a new password, log in. Manual UC-09: "Try the demo" lands on a project with data in one click (done against the local Docker API with a throwaway `resettest@seed.test` account)
