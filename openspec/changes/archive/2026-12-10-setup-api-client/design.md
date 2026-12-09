# Design

## Context

PRD section 7.1 fixes the layers: component → hook → feature `api.ts` → generated SDK → API client. PRD 13.5 picks hey-api without its TanStack Query plugin. At backend commit `ef713d7` the spec is served at `/api/v1/openapi.json` with response schemas, `operationId`s and the error schema (BE-23), and every error carries `code` (BE-20). BE-15 (CORS for the tracing headers) is still open.

## Goals / Non-Goals

**Goals:**
- One place that knows HTTP: status codes, refresh, retries and headers.
- A tested single-flight refresh.
- Feature code that never sees the envelope or `_id`.

**Non-Goals:**
- Auth screens and the reaction to the session-ended or email-not-verified signals. `auth-guard-session` and `auth-email-verification` add those.
- The socket. `realtime-connection` registers the socket-id provider.
- Development-only Zod response checks (P1, PRD 13.5). Add later if useful.

## Decisions

### 1. `<Providers>` lives in the root layout, not in `(app)/layout.tsx`
PRD 6.2 puts `<Providers>` in `(app)/layout.tsx`. But the `(auth)` pages need the same QueryClient: login writes `["auth","me"]`, and that entry must survive the move to `/projects`. Route-group layouts unmount when the user crosses groups, so a provider there would reset the cache. Decision: `src/app/layout.tsx` renders `<Providers>` (QueryClient, `NuqsAdapter` from `nuqs/adapters/next/app`, `<Toaster>`), and `(app)/layout.tsx` keeps only `<AuthGate>`. This is a deviation from 6.2 that changes no behavior. List it in the PR. PERF-40 still holds, because `Providers` imports neither socket.io nor dnd-kit.

### 2. Refresh inside a custom `fetch`
Pass a `fetch` wrapper to the hey-api client config (`client.setConfig({ baseUrl, credentials: "include", fetch: refreshingFetch })`). The wrapper:
1. Sends the request. Clone the `Request` first, because a body can be read only once.
2. On 401, if the path is not in the excluded list, `await refreshOnce()` and retry the clone one time.
3. `refreshOnce()` keeps a module-level `refreshPromise` that is reset in `finally`. Parallel callers share it (FR-AUTH-04).
4. If the refresh fails, emit `sessionEnded` one time per failure burst, and return the original 401.

Alternative: an `onResponse` interceptor. Rejected, because interceptors cannot replay a request cleanly.

### 3. Error normalization in one function
`toApiError(response | unknown)` builds `ApiError` from the envelope (13.2, 13.3). `TypeError` from `fetch` becomes status `0`, code `NETWORK_ERROR`. A non-JSON body falls back to code `INTERNAL`. SDK calls use `throwOnError: true`, and a response or error interceptor converts errors with `toApiError`.

### 4. Signals, not imports, between layers
`src/lib/auth-events.ts` exports `emitSessionEnded`, `onSessionEnded`, `emitEmailNotVerified` and `onEmailNotVerified`. It is a tiny `EventTarget` wrapper. The API client must not import routing or the query cache, so the auth features subscribe from a client component. This keeps PRD 7.1 rule 3 (only the client knows HTTP) and rule 5 (only realtime writes socket data) clean.

### 5. Headers through request interceptors, behind one flag
`TRACING_HEADERS_ENABLED` in `src/lib/api-client.ts` is `false` until BE-15 ships. Today the API CORS config allows only `Authorization` and `Content-Type`, so any custom header fails the browser preflight and the request never reaches the API. With the flag on, `X-Request-Id: crypto.randomUUID()` goes on every request, and `X-Socket-Id` comes from `setSocketIdProvider(fn)`, which defaults to `() => undefined`. The realtime change registers the real provider. The header goes only on mutating methods. Flipping the flag is a one-line PR after BE-15.

### 6. Query client
`makeQueryClient()` is a browser singleton created with `useState(() => ...)` inside `Providers`. It applies the 14.1 defaults. `retry: (count, err) => isRetryable(err) && count < 2`. `MutationCache.onError` shows the 17.1 toasts unless `mutation.meta?.handlesErrors === true`. On 403 it invalidates `["projects", projectId]` (which covers the members key), using a `projectId` from `mutation.meta`. Devtools load only in development, with `next/dynamic` (vercel-react-best-practices `bundle-conditional`).

### 6a. Toasts: one wrapper, design system look
sonner's `<Toaster>` takes one default duration, but PRD 17.4 needs three (success 3 s, error 6 s, with "Undo" 5 s). `src/lib/notify.ts` exports `notify.success`, `notify.error` and `notify.undo(message, onUndo)`, which call `toast` with the right duration, icon and action. Features and the `MutationCache` handler use `notify`, never `toast` directly. The `<Toaster>` follows `docs/design-system.md` section 11 (Toast): bottom right with a 16 px offset (bottom center under 768 px), `raised`, 1 px `line`, `shadow-overlay`, `rounded-xl`, max width 360 px, no rich colors. Success shows a pine `CircleCheck`, errors a `danger` `CircleAlert`. Actions are ghost buttons with `primary` text. sonner's own motion stays as it is (emil-design-eng: sonner's defaults are the reference).

### 7. hey-api config
Input `openapi/openapi.json`, output `src/api/generated`. Plugins: the fetch client, TypeScript types and the SDK. Check the current plugin names in the hey-api docs at implementation time (PRD 13.5). Add the generated folder to the ESLint and Prettier ignore lists. `api:pull` uses a small Node script (`scripts/api-pull.mjs`) that writes to a temp file and renames it on success.

### 8. No interim hand-written types
BE-23 is done enough: pull the spec and generate. If a generated type differs from PRD 7.4, stop and report it (PRD 22.4 rules 4 and 11). Do not hand-write types. The only hand-written type is `Page<T>`, which is a frontend shape, not an API shape.

### 9. `Page<T>` and `toPage`
List endpoints return the array under a resource key: `{ projects, pagination }`, `{ tasks, pagination }`, `{ notes, pagination }`. `toPage(data, key)` in `src/lib/api-client.ts` returns `{ items: data[key], pagination: data.pagination }`, typed from the generated response. One pagination component and one cache helper then work for every list (D-18). Request bodies are strict on the API (unknown fields return 422), so feature functions send only the fields in PRD 13.4.

## Risks / Trade-offs

- [The hey-api API changes between versions] → Pin the exact version. Read its docs for the installed version before writing `api-client.ts`.
- [A cloned request body fails for streams] → All bodies are JSON strings, so clone is safe.
- [A refresh loop if the refresh endpoint itself returns 401 for a valid cookie] → The refresh path is excluded and retries happen only once.
- [A global 403 toast could double up with a screen's own handling] → Mutations that handle errors set `meta.handlesErrors`.
