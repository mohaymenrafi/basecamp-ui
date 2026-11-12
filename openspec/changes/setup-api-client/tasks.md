# Tasks

## 1. Contract pipeline

- [x] 1.1 Add `@hey-api/openapi-ts` (pinned) and `openapi-ts.config.ts` per design decision 7; verify `pnpm api:generate` writes `src/api/generated`
- [x] 1.2 Add `scripts/api-pull.mjs` and the `api:pull` script; verify that a bad URL exits non-zero and leaves `openapi/openapi.json` unchanged
- [x] 1.3 Pull the backend spec (local API) and generate; verify that running generate twice gives no `git diff`
- [x] 1.4 Add `src/types/api.ts` re-exporting the PRD 7.4 names (aliasing `UserRef`, `User`, `ProjectMember`, ...) and defining `Page<T>`; verify `pnpm typecheck` passes, no type uses `_id`, and each name matches PRD 7.4
- [x] 1.5 Exclude `src/api/generated` from ESLint and Prettier; verify `pnpm lint` ignores it

## 2. Errors and signals

- [x] 2.1 Implement `ApiError` and `toApiError` in `src/lib/api-error.ts`; verify unit tests for 422 object errors, 400 string errors, network errors and non-JSON bodies
- [x] 2.2 Implement `applyServerErrors(form, error)`; verify with a React Hook Form test that the field and form errors land in the right place
- [x] 2.3 Implement `src/lib/auth-events.ts`; verify with a unit test that subscribers receive emitted events and can unsubscribe

## 3. API client

- [x] 3.1 Configure the generated client with `baseUrl`, `credentials: "include"` and the `refreshingFetch` wrapper; verify with an MSW test that a 401 followed by a successful refresh retries once
- [x] 3.2 Add single-flight refresh; verify with an MSW test that three parallel 401s cause exactly one refresh call
- [x] 3.3 Exclude login, register and refresh-token from refresh, and emit `sessionEnded` when the refresh fails; verify with MSW tests for both cases
- [x] 3.4 Emit `emailNotVerified` on 403 `EMAIL_NOT_VERIFIED`; verify with an MSW test
- [x] 3.5 Add `TRACING_HEADERS_ENABLED = false`, the `X-Request-Id` interceptor, and `setSocketIdProvider` with mutation-only `X-Socket-Id`; verify with MSW tests that inspect request headers with the flag off (no headers) and on
- [x] 3.6 Add the `unwrap` and `toPage` helpers for feature `api.ts` files; verify unit tests that `unwrap` returns `data` only and `toPage` renames `tasks` to `items` and keeps `pagination`

## 4. Query client and providers

- [x] 4.1 Implement `makeQueryClient()` with the 14.1 defaults and the retry predicate; verify unit tests for no retry on 404 and two retries on 503
- [x] 4.2 Create `src/lib/notify.ts` per design decision 6a; verify unit tests that success, error and undo toasts get 3 s, 6 s and 5 s
- [x] 4.3 Add the `MutationCache.onError` toasts (through `notify`) and 403 invalidation, with the `meta.handlesErrors` opt-out; verify unit tests for status 0, 403, 429 and 500
- [x] 4.4 Create `src/app/providers.tsx` (QueryClient, NuqsAdapter, the styled Toaster, dev-only devtools) and render it in the root layout; verify `/` renders, a test toast matches design system section 11 in light and with `class="dark"` on `<html>`, and `pnpm build` keeps placeholder pages static
- [x] 4.5 Set up MSW handlers and fixtures in `src/test/msw` and wire them into `src/test/setup.ts`; verify `pnpm test --run` passes

## 5. Verification

- [x] 5.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [x] 5.2 Against the local API, log in as the seed user `alice` and call `GET /users/me` through the client from a dev page; verify cookies are sent and the CORS preflight passes (no custom headers while the tracing flag is off)

## Implementation notes

- hey-api 0.99.0 (pinned): the config input must be a path (`./openapi/openapi.json`), or it is read as a registry shorthand. The fetch client plugin sets `throwOnError: true`, so the generated SDK types match the runtime (calls throw `ApiError`).
- MSW 3 renamed `onUnhandledRequest` to `onUnhandledFrame`. MSW rebuilds requests and drops `credentials`, so the credentials test reads the `Request` passed to `fetch`.
- A network error during the refresh does not emit "session ended" (the server was not reached); the caller gets the original 401.
- `applyServerErrors` puts errors for fields the form does not have into the form error area (`errors.root.server`), and uses the API message when the error has no items.
- The `<Toaster>` switches to bottom center under 768 px with `matchMedia` (sonner's own mobile breakpoint is 600 px).
- `<Providers>` is in the root layout (design decision 1), a deviation from PRD 6.2 to list in the PR.
- 5.2 checked against the local API at backend commit `343cc9e`: login as `alice` and `GET /users/me` returned 200 with cookies; the login preflight passed and the GET needed none.

