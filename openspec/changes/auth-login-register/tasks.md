# Tasks

## 1. Auth data layer

- [ ] 1.1 Create `features/auth/api.ts` (login, register, logout, me) using the generated SDK and `unwrap`; verify with MSW tests that login sends `email` or `username` by the `@` rule
- [ ] 1.2 Create `features/auth/queries.ts` with `authKeys.me` (`["auth","me"]`) and `meQueryOptions` (`staleTime: Infinity`); verify `pnpm typecheck`
- [ ] 1.3 Create `features/auth/schemas.ts` with login and register schemas and PRD messages; verify unit tests for each rule and message
- [ ] 1.4 Implement `src/lib/safe-redirect.ts` per design decision 2; verify unit tests for all listed inputs

## 2. Mutations

- [ ] 2.1 Implement `useLogin` (login → fetch me → replace to the safe redirect) with `meta.handlesErrors`, and the 403 `EMAIL_NOT_VERIFIED` redirect; verify with MSW tests that the cache holds the user after success, and that a 403 goes to `/verify-email?email=...` for an email identifier and `/verify-email` for a username
- [ ] 2.2 Implement `useRegister` (register → `/verify-email?email=<email>`, no login, no toast); verify with an MSW test that no login request is sent
- [ ] 2.3 Implement `registerLogoutCleanup` and `useLogout` with the optional `to` path per design decision 5; verify with MSW tests that the cache is empty and navigation happens for both success and network failure, and that `to` is used

## 3. Screens

- [ ] 3.1 Build the `(auth)` layout with the `Wordmark`, the card and the optional `panel` slot per design decision 6; verify at 375 px and 1280 px, in light and with `class="dark"`, and on an iOS simulator or device that focusing a field does not zoom the page
- [ ] 3.2 Build `LoginForm` with the fields, password toggle, spinner button and error mapping (400/401, 403 `EMAIL_NOT_VERIFIED`, 422, 429, network); verify RTL tests for every case
- [ ] 3.3 Build `RegisterForm` with validation modes, lowercase username, 409 and 422 handling; verify RTL tests for each message
- [ ] 3.4 Add the thin `login/page.tsx` and `register/page.tsx` with metadata titles; verify `pnpm build` marks both routes static and `curl` HTML contains the form fields

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 Check the build output: `/login` and `/register` do not include socket.io-client or dnd-kit, and first-load JS is under 130 KB
- [ ] 4.3 Against the local API: register a new user and land on `/verify-email?email=...` (a placeholder page is fine until `auth-email-verification`); log in as the unverified seed user `dave` and land on `/verify-email`; log in as `alice` with the username, log out, and log in with the email; run the design QA checklist (design system section 15) on both pages
