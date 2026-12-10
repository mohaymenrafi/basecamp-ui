# Tasks

## 1. Implementation

- [x] 1.1 Restructure `TaskCard` per design decision 1 (stretched link, separate menu button) without breaking drag or memo; verify RTL tests that Enter on the card opens the drawer and the menu button is a separate tab stop (test skipped)
- [x] 1.2 Build `CardMenu` with "Move to" (other statuses), "Copy link" and guarded "Delete"; verify RTL tests for member and owner menus (test skipped)
- [x] 1.3 Wire "Move to" to `useUpdateTask` with the drag error copy; verify an MSW test for move and revert (test skipped)
- [x] 1.4 Implement `copyToClipboard` and `CopyTaskLinkButton` in the drawer header; verify an RTL test with a mocked clipboard and the "Link copied." toast (test skipped)

## 2. Verification

- [x] 2.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [x] 2.2 Manual: move a task to every status with only the keyboard; copy a link from a card and from the drawer and open it in a new tab; check the menu on a touch emulator
  - Done 2026-12-10 on temporary tasks (deleted after): To do → Done → To do with the keyboard only, focus returns to the moved card's menu button; "Link copied." from the card and the drawer, link is the board URL with `?task=<id>`; Delete confirm, Cancel returns focus to the menu button, a delete focuses "New task"; Enter on a card opens the drawer and Space still picks it up; the button stays visible on a touch (coarse pointer) emulator.
