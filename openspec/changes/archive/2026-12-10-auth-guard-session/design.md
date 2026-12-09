# Design

## Context

`setup-api-client` emits `sessionEnded` when a refresh fails. `auth-login-register` provides `meQueryOptions`, `useLogout` and the cleanup registry. PRD 8.5 shows the guard flow, and PERF-12 requires that the guard does not block page queries.

## Goals / Non-Goals

**Goals:**
- No waterfall: the shell and page queries start while `/me` runs.
- One clear rule for "not logged in" (quiet redirect) versus "session ended" (toast).

**Non-Goals:**
- The email verification gate (`auth-email-verification` adds that branch to `AuthGate`).
- Multi-tab logout sync (P2).
- Real shell markup (`app-shell`). This change renders `children` as they are.

## Decisions

### 1. `AuthGate` renders children optimistically
`AuthGate` calls `useQuery(meQueryOptions)` and renders `children` while the query is pending or successful. On error:
- `UNAUTHORIZED` → `router.replace("/login?redirect=" + encodeURIComponent(pathname + search))`. Render nothing meanwhile.
- `NETWORK_ERROR` → render `<OfflineScreen onRetry={refetch} />` instead of children.

The page queries are not gated on `me`, so they start in the same tick (vercel-react-best-practices `async-parallel`). A page query that gets 401 before `/me` settles goes through the same single refresh. No data shows for a logged-out user, because those queries fail too.

Alternative: block children until `/me` resolves. Rejected by PERF-12.

### 2. Quiet redirect versus session-ended toast
`SessionEndListener` is mounted in `(app)/layout.tsx` and subscribes to `onSessionEnded`. It shows the toast only if `["auth","me"]` held a user before. A logged-out visitor never had one, so they get the quiet redirect from decision 1. A guard flag (`ending` ref) makes the toast and navigation happen once per burst.

### 3. Probing a session on public pages
`PublicOnlyRedirect` is a client component next to the form. It runs `useQuery({ ...meQueryOptions, meta: { silentAuth: true }, retry: false })` and calls `router.replace("/projects")` on success. The API client reads the `silentAuth` flag (passed as a per-request option through the SDK call) and does not emit `sessionEnded`. It renders `null`, so the static form is unaffected (PERF-10).

### 4. `/` route
`src/app/page.tsx` calls `redirect("/projects")` (server, static). It needs no client JavaScript.

### 5. Offline screen design
It uses the same centered card layout as the auth pages (`(auth)` layout component reused, no panel), with a 24 px lucide `WifiOff` icon in `ink-muted`, the title "The server did not respond." in the `title` role, and a full-width `lg` primary "Retry" button that keeps its width and shows the spinner while refetching (`docs/design-system.md` sections 10.2 and 11). It uses the PRD 11.16 copy word for word.

## Risks / Trade-offs

- [A flash of shell skeletons before the redirect to login] → Acceptable, and short: the redirect happens as soon as `/me` returns 401. It is the price of no waterfall. Mention it in the performance case study.
- [A page query error state flashes before the redirect] → `QueryBoundary` shows skeletons, not errors, for `UNAUTHORIZED`, because the guard owns that case.
