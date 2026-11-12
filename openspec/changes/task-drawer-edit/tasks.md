# Tasks

## 1. Data

- [ ] 1.1 Add `taskDetailOptions` (`TaskDetail`) with `initialData` from the board cache and `initialDataUpdatedAt: 0` per design decision 2; verify a unit test that the drawer fields are available synchronously after a board load and that one detail request follows
- [ ] 1.2 Handle 404 in the detail query (close, toast, remove from board cache); verify with an MSW test

## 2. Drawer frame

- [ ] 2.1 Build `TaskDrawer` on shadcn `Sheet` with the compound parts and URL-driven open state; mount it in `BoardPage`; verify that selecting a card opens it and Back closes it
- [ ] 2.2 Add focus return to the opener, the selected card state and the visual design from decision 6, including reduced motion; verify an RTL test that focus returns to the card on Escape, and that the card shows the selected state only while its drawer is open

## 3. Fields

- [ ] 3.1 Build `TaskTitleField` (click-to-edit, Enter or blur save, Escape cancel without closing, 1–250 validation) per decisions 4 and 6; verify RTL tests for all four behaviors, and check that a three-line title does not move or change size when it switches to edit mode
- [ ] 3.2 Build `TaskStatusSelect` and `TaskAssigneeSelect` (members plus Unassigned with `null`) using `useUpdateTask`; verify MSW tests for the PATCH bodies and revert on 500
- [ ] 3.3 Build `TaskMeta` with "Created by <createdBy.username>" and "Updated"; verify an RTL test
- [ ] 3.4 Build `useAutosave` and `TaskDescriptionField` (debounce, blur, flush on close, status slot, Retry, counter after 4500, max 5000); verify fake-timer RTL tests for save, failure and Retry
- [ ] 3.5 Check that the description renders as plain text; verify an RTL test with `<b>hi</b>`

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 Manual: open a task from a card, from a pasted link and with the keyboard; edit every field; close with Escape, the button and an outside click; check that focus returns; check reduced motion; measure the drawer-open interaction in the Performance panel and record it for the case study (the "before" for PERF-23)
