# Design

## Context

`setup-api-client` gives the API client, `ApiError` and `applyServerErrors`. The root layout has `<Providers>`. `cacheComponents` is on, so anything that suspends during prerender (for example `useSearchParams`) would replace the form with a fallback in the static HTML and break PERF-10.

## Goals / Non-Goals

**Goals:**
- Static, fast auth pages with no socket.io or dnd-kit in their bundles (PERF-40).
- An auth screen that feels calm and familiar.

**Non-Goals:**
- Route guard, session-end handling, and the redirect of logged-in users away from auth pages (`auth-guard-session`).
- Forgot password and demo login (`auth-recovery-demo`).

## Decisions

### 1. Read `redirect` at submit time, not during render
`LoginForm` reads `new URLSearchParams(window.location.search).get("redirect")` inside the submit handler and passes it through `safeRedirect()`. It never calls `useSearchParams`, so nothing suspends during prerender and the form is in the HTML (vercel-react-best-practices `rerender-defer-reads`: do not subscribe to state that is only used in callbacks).

### 2. `safeRedirect(value)`
It returns the value only if `value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")`; otherwise `/projects`. Unit tests cover `//x`, `/\x`, `https://x`, `javascript:`, empty, and a valid path.

### 3. Login sequence
`useLogin` mutation: `loginUser(body)` → `queryClient.fetchQuery(meQueryOptions)` → `router.replace(target)`. The response body tokens are never read (NFR-12). The mutation sets `meta.handlesErrors` because the form shows its own errors. On `ApiError` with `code === "EMAIL_NOT_VERIFIED"`, `onError` goes to `/verify-email` (with `?email=` when the identifier has `@`) instead of setting a form error. `useRegister` runs `registerUser` → `router.replace("/verify-email?email=" + encodeURIComponent(email))`. It does not log in: the API sets no cookies on register and refuses login until the email is verified (D-16).

### 4. Form handling
React Hook Form with `zodResolver`, `mode: "onTouched"` (blur first, then change after the first error, PRD 16.1). Schemas live in `features/auth/schemas.ts`, using Zod v4 `z.email()`, `.trim()`, and `.toLowerCase()` for username. The form error area is an `aria-live="polite"` region above the button. Each field error uses `aria-describedby` (NFR-09).

### 5. Logout cleanup registry
`registerLogoutCleanup(fn)` returns an unregister function. `useLogout` returns `logout({ to = "/login" } = {})`, which runs `logoutUser().catch(() => {})`, then all cleanups, then `queryClient.clear()`, then `router.replace(to)`. `auth-email-verification` calls it with `to: "/verify-email"`. The realtime change registers the socket disconnect later.

### 6. Visual design (`docs/design-system.md` sections 3.2, 7.4, 10, 11 and 12.3; frontend-design skill)
- **Layout.** The `(auth)` layout fills the rest of the root `body` column with `flex-1 min-h-0` on `canvas`, not `100dvh`, so the preview banner (`setup-ci-deploy`) never adds a page scrollbar (design system 7.2): the `Wordmark` (from `brand-identity`) at the top left with 24 px padding, and the form card centered horizontally with its center slightly above the middle of the screen (at about 45 %), so it reads as placed, not dropped. The layout takes an optional `panel` slot (vercel-composition-patterns: a slot, not a boolean prop). With no panel, the form column fills the width. `auth-recovery-demo` later passes the trailhead panel (design system 12.3) without touching the form column.
- **Card.** 400 px wide (`calc(100% - 32px)` on phones), `surface`, 1 px `line` border, `rounded-2xl`, 32 px padding (24 px under 768 px), no shadow.
- **Heading.** "Log in" or "Create your account" in `display` (28/34, 600, −0.02em), then 24 px to the first field. No subtitle filler.
- **Fields.** Inputs and the submit button use the `lg` size (40 px), so the whole form shares one height. The label sits above the field (`small`, 600, 6 px gap), with 16 px between fields. Inputs use `line-strong` borders and `ink-muted` placeholders. On touch devices the foundation rule gives them 16 px text, so iOS Safari does not zoom on focus.
- **Password toggle.** An `icon-sm` ghost button inside the input on the right (`Eye`/`EyeOff`, `aria-label` "Show password" or "Hide password", `aria-pressed`). Toggling keeps focus and the caret position in the input.
- **Errors.** Field errors sit under their field (`small`, `danger`, 14 px `CircleAlert`, linked with `aria-describedby`). The form error area is an `aria-live="polite"` row above the submit button that takes no space until there is an error.
- **Button.** Full width, `lg`, primary. While the request runs, it keeps its width: the label turns transparent and the spinner centers over it (design system 10.2).
- **Links.** "Create an account" (on `/login`) and "Log in" (on `/register`) sit centered 20 px below the card, `body` 600 in `primary`. Use the PRD copy only: no lead-in sentence.
- **Motion.** No page-load animation. The only motion is the button press and the spinner (emil-design-eng: auth screens must feel instant).

### 7. Page files stay thin
`src/app/(auth)/login/page.tsx` exports `metadata` (title "Log in · Project Camp") and renders `<LoginForm />`. It stays a server component. `LoginForm` is a client component.

## Risks / Trade-offs

- [`window.location.search` is not available during prerender] → It is read only in the submit handler, which runs only in the browser.
- [The API returns 400 when neither email nor username is sent] → The client schema makes this impossible, and the UI shows the generic credentials error if it happens.
- [The 403 `EMAIL_NOT_VERIFIED` must not reach the global `EmailNotVerifiedListener` (`auth-email-verification`)] → The listener ignores `/users/login` responses. The login mutation owns that case.
