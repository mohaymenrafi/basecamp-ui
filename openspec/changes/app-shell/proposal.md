# Proposal

## Why

Every authenticated screen sits inside the same frame: sidebar, topbar, page header. This frame is what makes the app feel familiar, like the tools people already use every day. It also carries the error boundary, the not-found page and the "no index" rule. Building it once, before the feature screens, means each feature only fills the content area.

## What Changes

- Add `AppShell` in `src/components/layout`: a 248 px sidebar on the left, a 52 px topbar, and a content area. `(app)/layout.tsx` renders `AuthGate` → `AppShell` → page.
- Topbar: the wordmark (link to `/projects`), a fixed-width connection-status slot (filled by `realtime-connection`), a theme slot (filled by `theme-dark-mode`), and the avatar menu with username and email (read-only), "Account" and "Log out".
- Sidebar frame: a "Projects" section with a slot for the list and the "New project" action (filled by `projects-list-create`), and a "Project" section slot for project links.
- Add `PageHeader` (title, optional switcher and actions) and `DocumentTitle`, which renders `<title>` in the form `<Page> · <Project> · Project Camp`.
- Add `noindex` robots metadata to all authenticated routes.
- Add the error screens: `src/app/not-found.tsx`, `src/app/(app)/error.tsx`, and `src/app/global-error.tsx`. The boundaries report to Sentry.

PRD IDs covered: 10.1 (desktop layout), FR-SHELL-03 (slot), FR-SHELL-04, FR-SHELL-07, FR-SHELL-08, 11.16 (not found, app error), 6.2 (not-found and error boundary rules), PERF-31 (fixed-width status slot), PERF-33.

Deferred: FR-SHELL-01 and FR-SHELL-02 (sidebar project list and links) come in `projects-list-create`, because they need project data. FR-SHELL-05 (mobile sheet) and FR-SHELL-06 (theme) are P1.

Backend dependencies: none.

Changes that must be applied before this one: `brand-identity` (wordmark), `setup-shared-ui`, `setup-monitoring`, `auth-login-register` (logout), `auth-guard-session`.

## Capabilities

### New Capabilities
- `app-shell`: The frame around every authenticated page: layout regions, the account menu, page titles and search-engine exclusion.
- `error-screens`: What users see for unknown routes and unexpected errors, and the reporting of those errors.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/components/layout/{app-shell,sidebar,topbar,page-header,account-menu,document-title}.tsx`, `src/app/not-found.tsx`, `src/app/(app)/error.tsx`, `src/app/global-error.tsx`.
- `(app)/layout.tsx` exports `metadata.robots = { index: false, follow: false }`.
