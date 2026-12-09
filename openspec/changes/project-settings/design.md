# Design

## Context

The project keys and `useProjectRole` come from `projects-list-create`. `ConfirmDialog` comes from `setup-shared-ui`. The settings link shows only for owners already.

## Goals / Non-Goals

**Goals:**
- A settings page that looks like settings pages people know: sections, a quiet form, a clearly separated danger zone.

**Non-Goals:**
- Transfer ownership, archive.

## Decisions

### 1. Update flow
React Hook Form with `defaultValues` from the project, the Save button bound to `formState.isDirty`. `PATCH` returns `{ project }` (BE-13, done). The response has no `myRole`, so `useUpdateProject` merges it over the cached project and keeps the cached `myRole` (PRD 13.4). On success it sets `["projects", id]`, invalidates `["projects"]`, resets the form to the new values and toasts. 409 → `setError("name", ...)`. A description over 1000 characters is stopped by the form; if the API still returns 400 (`PATCH` checks it in the model and sends a string error, not a field error, BE-10), the form shows the API message as a form-level error.

### 2. Delete flow
`DeleteProjectDialog` extends `ConfirmDialog` with a typed-name input (`aria-describedby` points to the instruction). Exact string comparison, no trimming, as the PRD says. `useDeleteProject`: on success, `router.replace("/projects")` first, then `removeQueries(["projects", id])`, invalidate `["projects"]`, toast. Navigating first avoids a flash of the not-found state on the settings page.

### 3. Visual design (`docs/design-system.md` sections 7.3, 10 and 11)
- **Page.** A 640 px max-width column, left-aligned, with 24 px between sections. Each section is a `surface` block with a 1 px `line` border, `rounded-lg` and 24 px padding: a `heading` title and one `small` sentence in `ink-muted`, then the content.
- **General.** `md` fields with labels above and 16 px between them. "Save changes" is a `md` primary button at the bottom right of the section, disabled until a field changes, and it keeps its width while saving.
- **Danger zone.** The same block with its border in `danger` at 35 % and the title "Danger zone". "Delete project" is a `md` `danger-ghost` button with a `Trash2` icon. Red is used only here and in the dialog.
- **Dialog.** The shared `ConfirmDialog` (400 px) with an input. Title "Delete this project?", body "This deletes the project, its tasks, its subtasks, and its notes. Members lose access at once. You cannot undo this.", label "Type <name> to confirm" with the name in 600 weight, and the red `destructive` button "Delete project". The input has `autocomplete="off"` and `spellcheck={false}`.

## Risks / Trade-offs

- [BE-14 missing: orphan tasks stay in the database] → Invisible to users. Tracked as a backend item.
