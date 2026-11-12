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

### 5. The trailhead panel (`docs/design-system.md` sections 3.4, 9 and 12.3)
Reviewers decide in 2 minutes (Goal 4). The panel tells them what the product does, including the live-update story, before they log in. It goes into the `panel` slot of the `(auth)` layout from `auth-login-register`, so every auth page shows it.

- **Layout.** From 1024 px the layout becomes `grid-template-columns: minmax(440px, 1fr) minmax(0, 1.1fr)`. The panel is inset 12 px from the window edges, `rounded-4xl`, `brand-field`, 56 px padding, with its content centered vertically. Below 1024 px it is `display: none`, so the mobile Lighthouse run never renders it.
- **Theme.** The panel root has `class="dark"`, so the dark tokens apply inside it (the alias tokens are declared in `.dark` for this reason, design system section 16). The headline uses `ink` and the sentence `ink-muted`.
- **Content.** `<aside aria-label="About Project Camp">` with the headline "Your team moves the work. Everyone sees it at once." (`title` role, balanced, max 440 px) and the sentence "Plan tasks on one board. Changes from teammates appear live, with no reload." (`body`), then the miniature board 32 px below.
- **Miniature board.** `aria-hidden="true"` and `inert`. Four lanes (`lane`, `rounded-2xl`, 6 px padding, 8 px gaps) with 3 × 10 px blazes, names and counts in `caption`. Cards are `surface`, 1 px `line`, `rounded-lg`, 58 px tall, `caption` titles and 16 px initials avatars. The DOM holds the end state:
  - Backlog: "Draft the launch checklist" (SA), "Collect beta feedback" (JO)
  - To do: "Write release notes" (RA), "Record the demo video" (MA)
  - In progress: "Fix the login redirect" (JO)
  - Done: "Ship the pricing page" (MA, with the glow ring and an 18 px MA actor avatar), "Set up the custom domain" (RA), "Invite the design team" (SA)
- **One orchestrated moment, once per page load.** Pure CSS keyframes with `animation-fill-mode: both`, `transform` and `opacity` only, each element animating from an offset to its end-state position:
  1. At 700 ms, "Ship the pricing page" starts one lane to the left, at the top of In progress (`translateX(calc(-100% - 20px))`: one card width plus 2 × 6 px lane padding and the 8 px gap). It lifts (`scale(1.02)`, `shadow-lift`, 120 ms, `--ease-out`).
  2. From 820 ms it glides to the top of Done (520 ms, `--ease-in-out`). In the same window, Done's other two cards slide down from `translateY(-64px)` (one card plus the 6 px gap) and "Fix the login redirect" slides up from `translateY(64px)`.
  3. At 1340 ms the card settles (`scale(1)`, 120 ms). The glow ring and the actor avatar fade in (150 ms), hold, and fade out by 3.3 s. The In progress and Done counts switch from 2 / 2 to 1 / 3 at the same moment (two stacked spans with an opacity step, no tween).
- **Reduced motion.** No animation. The end state shows with the glow ring and the actor avatar visible, so the still picture tells the same story.
- **Cost.** No JavaScript and no images: about 3 KB of server-rendered markup and CSS. `/login` keeps its JS budget, and the LCP element stays static text.

## Risks / Trade-offs

- [The demo password is public] → Intended (PRD 20.2). The backend resets demo data nightly (BE-12). Note this in the README.
- [Many reviewers in the demo at once see each other's changes] → That is a feature: it shows real-time updates.
