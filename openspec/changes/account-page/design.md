# Design

## Context

`["auth","me"]` holds the profile. `UserAvatar` and `formatDate` come from `setup-shared-ui`.

## Goals / Non-Goals

**Goals:**
- A simple, familiar account page.

**Non-Goals:**
- Editing the profile or uploading an avatar (P2).

## Decisions

### 1. Form
React Hook Form with a Zod schema (`newPassword.min(6)`, a refine for the match). `useChangePassword` with `meta.handlesErrors`: 400 → `setError("oldPassword", ...)`. Other errors follow the global rules. The fields use `autocomplete="current-password"` and `"new-password"` so that password managers work.

### 2. Visual design (`docs/design-system.md`)
The same 640 px column and section blocks as project settings (`docs/design-system.md` sections 7.3 and 11). The profile block shows a 48 px avatar (identity palette), the username in `heading`, the email in `body` `ink-muted` with `overflow-wrap: anywhere`, and "Member since <date>" in `small` `ink-muted`. The password fields are `md` and 360 px wide (full width on phones), with the show/hide toggle reused from the login form. "Change password" is a `md` primary button that keeps its width while saving.

## Risks / Trade-offs

- [The backend keeps other sessions alive after a password change] → Out of scope for the frontend.
