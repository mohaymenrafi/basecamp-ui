# Tasks

## 1. Shell

- [ ] 1.1 Build `AppShell` with compound parts and the grid layout per design decisions 1 and 2; render it in `(app)/layout.tsx` inside `AuthGate`; verify that the shell renders on `/projects` before `/users/me` resolves
- [ ] 1.2 Build `Topbar` with the wordmark, the fixed 112 px status slot and the theme slot; verify that the slot width stays the same when text is injected in a test
- [ ] 1.3 Build `AccountMenu` (username, email, Account, Log out) using `useLogout`; verify RTL keyboard tests (Enter opens, arrows move, Escape closes, focus returns) and that Log out navigates to `/login`
- [ ] 1.4 Build the `Sidebar` frame with the "Projects" and "Project" section slots and the active-item style; verify against design decision 3 that selecting an item changes no text width (compare the label's width before and after) and that the focus ring is not clipped
- [ ] 1.5 Build `PageHeader` and `DocumentTitle`; verify an RTL test that the title is "Board · Alpha · Project Camp"
- [ ] 1.6 Add `robots: { index: false, follow: false }` metadata to `(app)/layout.tsx`; verify that the HTML of `/projects` has the noindex meta tag

## 2. Error screens

- [ ] 2.1 Add `src/app/not-found.tsx` with PRD copy; verify that `/projcts` shows it
- [ ] 2.2 Add `src/app/(app)/error.tsx` with Sentry capture, Reload and "Go to projects"; verify with a temporary throwing page that the screen shows and Sentry receives the event in a preview build
- [ ] 2.3 Add `src/app/global-error.tsx`; verify that `pnpm build` passes

## 3. Verification

- [ ] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 3.2 Check the shell at 1280 px and 1440 px with the keyboard only (tab order: wordmark, sidebar, status, account menu, content), under reduced motion (no menu scale), and in a preview build (banner visible, no page scrollbar); run the design QA checklist (design system section 15)
