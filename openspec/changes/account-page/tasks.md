# Tasks

## 1. Implementation

- [ ] 1.1 Create `features/account` with the change-password schema and `useChangePassword`; verify MSW tests for 200 and 400
- [ ] 1.2 Build the `AccountPage` profile section and the thin route with the title; verify an RTL test of the "Member since" date
- [ ] 1.3 Build the change-password form per design decisions 1 and 2; verify RTL tests for both validation messages, 400 and the cleared form after 200

## 2. Verification

- [ ] 2.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 2.2 Manual: change the password, log out, log in with the new one; check that a password manager offers to save it; check keyboard use
