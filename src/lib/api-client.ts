/**
 * The one place that knows HTTP (PRD 7.1 rule 3, 13.1): base URL, cookies,
 * the single-flight session refresh, tracing headers and error normalization.
 * Feature `api.ts` files call the generated SDK and unwrap with `unwrap`/`toPage`.
 */
import { client } from "@/api/generated/client.gen";
import { emitEmailNotVerified, emitSessionEnded } from "@/lib/auth-events";
import { toApiError } from "@/lib/api-error";
import { addBreadcrumb } from "@/lib/monitoring";
import { publicEnv as env } from "@/lib/public-env";
import type { Page, Pagination } from "@/types/api";

export const API_BASE_URL = `${env.NEXT_PUBLIC_API_URL}/api/v1`;

/**
 * Off until BE-15 ships: the API CORS config does not allow `X-Socket-Id`
 * yet, so a request with it fails the browser preflight (PRD 13.1).
 * Turning it on is a one-line change.
 */
export const TRACING_HEADERS_ENABLED = false;

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

let socketIdProvider: () => string | undefined = () => undefined;

/** The realtime module registers the connected socket's id here (RT-08). */
export function setSocketIdProvider(provider: () => string | undefined): void {
  socketIdProvider = provider;
}

/** Adds `X-Request-Id` to every request and `X-Socket-Id` to mutations. */
export function addTracingHeaders(
  request: Request,
  enabled: boolean = TRACING_HEADERS_ENABLED,
): Request {
  if (!enabled) return request;
  request.headers.set("X-Request-Id", crypto.randomUUID());
  const socketId = MUTATING_METHODS.has(request.method)
    ? socketIdProvider()
    : undefined;
  if (socketId) request.headers.set("X-Socket-Id", socketId);
  return request;
}

/** Endpoints whose 401 means "wrong credentials", not "expired session". */
const NO_REFRESH_PATHS = [
  "/users/login",
  "/users/register",
  "/users/refresh-token",
];

function skipsRefresh(url: string): boolean {
  const { pathname } = new URL(url);
  return NO_REFRESH_PATHS.some((path) => pathname.endsWith(path));
}

let refreshPromise: Promise<boolean> | null = null;

/**
 * Runs at most one refresh at a time; parallel callers share it (FR-AUTH-04).
 * Emits "session ended" once per failed refresh. A network error during the
 * refresh does not end the session: the server was not reached.
 */
function refreshOnce(): Promise<boolean> {
  refreshPromise ??= (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/users/refresh-token`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) emitSessionEnded();
      return res.ok;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

/**
 * The `fetch` the generated client uses. On a 401 it refreshes the session
 * and retries the request one time (FR-AUTH-03). If the refresh fails, the
 * caller gets the original 401.
 */
export async function refreshingFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  // The generated client always passes a `Request`; normalize anything else.
  const request =
    input instanceof Request && !init ? input : new Request(input, init);
  // A body can be read only once, so keep a copy for the retry.
  const retry = request.clone();
  const response = await fetch(request);
  if (response.status !== 401 || skipsRefresh(request.url)) return response;

  const refreshed = await refreshOnce();
  return refreshed ? fetch(retry) : response;
}

client.setConfig({
  baseUrl: API_BASE_URL,
  credentials: "include",
  fetch: refreshingFetch,
  throwOnError: true,
});

client.interceptors.request.use((request) => addTracingHeaders(request));

/**
 * One Sentry breadcrumb per API request: method, path and status, plus the
 * `X-Request-Id` when the tracing headers are on (NFR-19). It runs after the
 * response, off the critical path (PERF-24).
 */
function recordRequest(request: Request | undefined, status: number): void {
  if (!request) return;
  queueMicrotask(() => {
    const requestId = request.headers.get("X-Request-Id");
    addBreadcrumb({
      category: "api",
      type: "http",
      level: status === 0 || status >= 400 ? "warning" : "info",
      data: {
        method: request.method,
        path: new URL(request.url).pathname,
        status,
        ...(requestId ? { requestId } : {}),
      },
    });
  });
}

client.interceptors.response.use((response, request) => {
  recordRequest(request, response.status);
  return response;
});

client.interceptors.error.use((error, response, request) => {
  // A response means the response interceptor already recorded it.
  if (!response) recordRequest(request, 0);
  const apiError = toApiError(error, response?.status);
  if (apiError.status === 403 && apiError.code === "EMAIL_NOT_VERIFIED") {
    emitEmailNotVerified();
  }
  return apiError;
});

export { client };

/** Returns the `data` field of a success envelope (PRD 7.1 rule 2). */
export function unwrap<T>(result: { data: { data: T } }): T {
  return result.data.data;
}

/**
 * Turns `{ <key>: T[], pagination }` into `Page<T>` (D-18).
 * Example: `toPage(unwrap(res), "tasks")`.
 */
export function toPage<K extends string, T>(
  data: { [P in K]: T[] } & { pagination: Pagination },
  key: K,
): Page<T> {
  return { items: data[key], pagination: data.pagination };
}
