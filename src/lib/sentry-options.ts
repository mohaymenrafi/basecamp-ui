import type { Breadcrumb, ErrorEvent } from "@sentry/nextjs";
import { publicEnv as env } from "@/lib/public-env";

const SENSITIVE_KEY = /password/i;

function dropSensitiveKeys(record: Record<string, unknown> | undefined): void {
  if (!record) return;
  for (const key of Object.keys(record)) {
    if (SENSITIVE_KEY.test(key)) delete record[key];
  }
}

/** Removes request bodies, cookies and password fields (NFR-16). */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  if (event.request) {
    delete event.request.data;
    delete event.request.cookies;
    if (event.request.headers) {
      for (const name of Object.keys(event.request.headers)) {
        if (name.toLowerCase() === "cookie") delete event.request.headers[name];
      }
    }
  }
  dropSensitiveKeys(event.extra);
  event.breadcrumbs?.forEach((crumb) => dropSensitiveKeys(crumb.data));
  return event;
}

function pathOf(url: unknown): string | undefined {
  if (typeof url !== "string") return undefined;
  try {
    return new URL(url, "http://local").pathname;
  } catch {
    return undefined;
  }
}

/**
 * Fetch and XHR breadcrumbs keep only method, URL path (no query), status and
 * request id. Every breadcrumb loses password-like keys.
 */
export function scrubBreadcrumb(crumb: Breadcrumb): Breadcrumb {
  if ((crumb.category === "fetch" || crumb.category === "xhr") && crumb.data) {
    const {
      method,
      url,
      status_code: status,
      request_id: requestId,
    } = crumb.data;
    crumb.data = {
      method,
      url: pathOf(url),
      status_code: status,
      request_id: requestId,
    };
  }
  dropSensitiveKeys(crumb.data);
  return crumb;
}

/**
 * Off in local development, and off for the example DSN from the Sentry docs:
 * every event sent to it fails with a 400 in the visitor's console.
 */
const SENTRY_ENABLED =
  env.NEXT_PUBLIC_APP_ENV !== "local" &&
  !env.NEXT_PUBLIC_SENTRY_DSN.includes("examplePublicKey");

/**
 * Shared `Sentry.init` options: errors and tracing only, no Session Replay
 * (PERF-41), 10 % of traces in production (NFR-20), tagged with the
 * environment (NFR-18). The release (git SHA) is injected at build by
 * `withSentryConfig`. Nothing is sent from local development.
 */
export const sentryOptions = {
  dsn: env.NEXT_PUBLIC_SENTRY_DSN,
  environment: env.NEXT_PUBLIC_APP_ENV,
  enabled: SENTRY_ENABLED,
  tracesSampleRate: env.NEXT_PUBLIC_APP_ENV === "production" ? 0.1 : 1.0,
  sendDefaultPii: false,
  beforeSend: scrubEvent,
  beforeBreadcrumb: scrubBreadcrumb,
};
