# Design

## Context

The `(auth)` layout, `LoginForm`, `useLogin` and the schemas come from `auth-login-register`. `PublicOnlyRedirect` comes from `auth-guard-session`. Static pages are required for auth routes (PERF-10).

## Goals / Non-Goals

**Goals:**
- Recovery pages that look exactly like login, so they feel like the same place.
- A demo entry that is obvious to reviewers but does not compete with "Log in".
- A first screen that explains the product, and its live updates, to a reviewer in seconds.

**Non-Goals:**
- Changing the reset email itself (backend).

## Decisions

### 1. Forgot password always shows the same result
The mutation sets `meta.handlesErrors`. In `onSettled`, if the error is not `NETWORK_ERROR` and not status 422, switch to the "sent" view. The view replaces the form inside the card with the `MailCheck` icon and the PRD text, plus "Back to log in". The decision uses the status only (PRD 13.2).

### 2. Reset page
A client component reads `token` with `useParams` under `<Suspense>`. The form reuses the password fields and confirm rule from the register schema. On 200: `router.replace("/login")` and toast. On 404: an error view in the card.

### 3. Demo button
`DemoLoginButton` renders only if `env.NEXT_PUBLIC_DEMO_USERNAME && env.NEXT_PUBLIC_DEMO_PASSWORD`. It calls the same `useLogin` mutation with `{ identifier: username, password }`. It is a full-width `lg` outline button below "Log in", separated by a 1 px `line` divider with the label "or" (`small`, `ink-muted`) in its middle, 16 px above and 8 px below. It shows its own spinner and keeps its width (`docs/design-system.md` 10.2). "Forgot password?" is a `small` `primary` link at the right end of the Password label row.

### 4. Static pages
`/forgot-password` is static like `/login`. `/reset-password/[token]` prerenders its shell, and the form renders on the client after reading the param.

### 5. No side panel (D-23)
The Trailhead side panel is dropped with the Trailhead look. The auth pages stay one centered card on the housing (`docs/design-system.md` 12.3). The landing page at `/` (`landing-page`) shows what the product does before a visitor logs in.

## Risks / Trade-offs

- [The demo password is public] → Intended (PRD 20.2). The nightly reset was cut (BE-12): rerun the backend seed (`pnpm seed:docker`) to restore demo data; it only touches `@seed.test` users. Note this in the README.
- [Many reviewers in the demo at once see each other's changes] → That is a feature: it shows real-time updates.
