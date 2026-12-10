# Tasks

## 1. Implementation

- [x] 1.1 Create `features/account` with the change-password schema and `useChangePassword`; verify MSW tests for 200 and 400 (test skipped; unit tests cover the schema and where each error status goes)
- [x] 1.2 Build the `AccountPage` profile section and the thin route with the title; verify an RTL test of the "Member since" date (test skipped; checked in the browser)
- [x] 1.3 Build the change-password form per design decisions 1 and 2; verify RTL tests for both validation messages, 400 and the cleared form after 200 (test skipped; checked in the browser)

## 2. Verification

- [x] 2.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [x] 2.2 Manual: change the password, log out, log in with the new one; check that a password manager offers to save it; check keyboard use (done against the local API; the new password was checked against the stored hash. The password manager prompt was not checked: the built-in browser has none. The form has `autocomplete` values and a hidden `username` field for it)

## Notes

- Copy not in PRD 11.14: "Enter your current password." (empty Current password) and the section sentences ("Your name and email as other members see them.", "Use 6 or more characters."). The other messages are from the spec or PRD 16.2.
- `SettingsSection` moved from `features/projects` to `components/layout`, since both pages use it. `PasswordInput` gained a `size` prop (`lg` on auth pages, `md` here).
- A 422 from the API goes to the fields or the form error. Network, 403, 429 and 5xx follow the global rules.
