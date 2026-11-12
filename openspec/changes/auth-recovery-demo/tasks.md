# Tasks

## 1. Forgot and reset

- [ ] 1.1 Add `forgotPassword` and `resetPassword` to `features/auth/api.ts`; verify with MSW tests
- [ ] 1.2 Build `ForgotPasswordForm` with the same-result rule per design decision 1, plus the static page; verify RTL tests for 200, 400, 422 and a network error, and that `pnpm build` marks the page static
- [ ] 1.3 Build `ResetPasswordForm` and the `[token]` page per decision 2; verify RTL tests for 200 (navigation and toast) and 404
- [ ] 1.4 Add the "Forgot password?" link to `LoginForm`; verify an RTL test

## 2. Demo

- [ ] 2.1 Build `DemoLoginButton` per decision 3 and add it to the login screen; verify RTL tests with and without the env vars
- [ ] 2.2 Set the demo vars in Vercel Production and in `.env.example` (placeholder values); add the README note about the public demo password; verify on a preview build that the button renders

## 3. Trailhead panel

- [ ] 3.1 Build `TrailheadPanel` per design decision 5 (end-state markup, `class="dark"` root, `aside` with the headline and sentence, `aria-hidden` and `inert` miniature board) and pass it to the `(auth)` layout's `panel` slot; verify at 1024, 1280 and 1440 px, and that nothing renders at 1023 px
- [ ] 3.2 Add the CSS choreography from decision 5; verify at 4× slower animation speed in DevTools that the moving card, the shifting cards, the counts and the glow stay in sync, and that reduced-motion emulation shows the still end state with the highlight
- [ ] 3.3 Check the cost; verify that the `/login` first-load JavaScript is unchanged in the build output, that a Lighthouse mobile run of `/login` keeps its LCP, and that VoiceOver reads the headline and sentence and skips the miniature board

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 Manual UC-07: request a reset for a known and an unknown email (same message), open the email link, set a new password, log in. Manual UC-09: "Try the demo" lands on a project with data in one click
