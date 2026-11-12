# Design

## Context

Since PRD v1.4.0 (D-16), an unverified user never has a session: register sets no cookies, and login returns 403 `EMAIL_NOT_VERIFIED`. `auth-login-register` already sends both cases to `/verify-email`, with `?email=` when it knows the address. `AuthGate` (from `auth-guard-session`) renders children while `/me` is pending. The API client emits `emailNotVerified` on 403 `EMAIL_NOT_VERIFIED`. The `(auth)` layout gives the centered card.

## Goals / Non-Goals

**Goals:**
- A new user always knows the next step: open the link, then log in.
- No app content is ever visible to an unverified user, even in edge cases.
- The resend button ships later without a redesign, when BE-25 lands.

**Non-Goals:**
- Polling `/users/me` (the user has no session to poll with).
- Socket gating (`realtime-connection` connects only when verified, RT-05).

## Decisions

### 1. Both pages are public `(auth)` routes
`/verify-email` and `/verify-email/[token]` sit in the `(auth)` group with the card layout and no shell. Neither calls the guard. `/verify-email` reads `email` with nuqs and checks it with the same Zod email schema as the register form (FR-VER-02). It reads `["auth","me"]` with `queryClient.getQueryData` only, never `useQuery`, so it sends no request (FR-VER-01, FR-VER-03). `/verify-email/[token]` reads the token with `useParams` in a client component under `<Suspense>`, because `cacheComponents` needs a boundary for dynamic params.

### 2. Resend behind one flag
`RESEND_VERIFICATION_ENABLED` is a constant in `features/auth/constants.ts`, default `false`. When BE-25 ships, the follow-up PR flips it, regenerates the SDK (the body gains `email`), and removes the interim text. Alternative considered: build nothing now. Rejected, because the cooldown and the no-enumeration toast are small and their tests are easier to write with the rest of the screen.

### 3. No-enumeration resend
After BE-25 the API always returns 200. Today the endpoint can return 400 "already verified". The client treats every response except a network error (status 0) the same way: same toast, same cooldown. It does not read the status or message (FR-VER-04).

### 4. Exactly-once verify request
`useMutation(verifyEmail)` and a `useRef(false)` guard in the mount effect: if `ref.current` is true, return; otherwise set it and call `mutate(token)`. This covers the React Strict Mode double effect (PRD 11.5).

### 5. Resend cooldown
Store `cooldownUntil` in component state. A 1-second interval clears it after 60 seconds. The button label switches between "Send a new link" and "Sent".

### 6. Defensive unverified branch
`AuthGate`: when `me` succeeds with `isEmailVerified === false`, render `null` and call `logout({ to: "/verify-email" })` from `useLogout` (`auth-login-register`): logout request, registered cleanups, cache clear, then the navigation. `EmailNotVerifiedListener`, mounted in `(app)/layout.tsx`, does the same on the API client's `emailNotVerified` signal. The login mutation handles its own 403, so the listener ignores responses to `/users/login`. Both paths should never run against the current backend. They exist because the PRD says no app route may render for an unverified user.

### 7. Visual design (`docs/design-system.md`)
Same card as login (`docs/design-system.md` sections 11 and 12.3). A 24 px lucide `MailCheck` icon in `primary` sits above the title (`display` role). The email address is shown in 600 weight with `overflow-wrap: anywhere`, so a long address never overflows the card. "I verified my email" is the full-width `lg` primary button. "Send a new link" (when enabled) is the full-width `lg` outline button below it. While the cooldown runs, "Sent" is a disabled outline button, not a hidden one, so the layout does not move. The interim spam-folder text uses the `ink-muted` text color in the same slot. "Use another account" is a `primary` text link centered below the card.

The token page uses the same card: a spinner with "Verifying your email…", a success state (24 px `CircleCheck` in `primary`) and an error state (24 px `CircleAlert` in `danger`), each with one `lg` action. When the state changes, the card content cross-fades in 150 ms (opacity only, `--ease-out`), so the result does not snap in; under reduced motion it swaps instantly.

## Risks / Trade-offs

- [BE-08 is still open: the email link opens the API, not this page] → The change cannot be checked end to end until BE-08 ships. Unit and MSW tests do not depend on it.
- [A user who loses the email cannot get a new one before BE-25] → The interim text points to the spam folder. BE-25 is P0 in the PRD.
- [The `email` param is visible in the URL and browser history] → It is the user's own address, on their own device. The page never sends it anywhere until the user selects resend.
