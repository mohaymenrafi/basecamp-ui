import type { Breadcrumb } from "@sentry/nextjs";

/**
 * A small front for the Sentry browser SDK, which loads after the page is
 * idle (PERF-10, see `src/instrumentation-client.ts`). Calls made before the
 * SDK is ready wait in a short queue and run once it loads. Client code
 * imports from here, never from `@sentry/nextjs`, so the SDK stays out of the
 * bundle that every route loads. Type-only imports are fine.
 */
type SentrySdk = typeof import("@sentry/nextjs");

const MAX_PENDING = 100;

let sdk: SentrySdk | undefined;
const pending: Array<(sentry: SentrySdk) => void> = [];

/** Runs `task` with the SDK now, or once it has loaded. */
export function withSentry(task: (sentry: SentrySdk) => void): void {
  if (sdk) {
    task(sdk);
    return;
  }
  // Drop the oldest call if the SDK never loads (blocked by an extension).
  if (pending.length >= MAX_PENDING) pending.shift();
  pending.push(task);
}

/** The SDK if it has loaded, for calls that are useless later. */
export function loadedSentry(): SentrySdk | undefined {
  return sdk;
}

/** Called once by `instrumentation-client.ts` after `Sentry.init`. */
export function sentryReady(loaded: SentrySdk): void {
  sdk = loaded;
  for (const task of pending.splice(0)) task(loaded);
}

export function addBreadcrumb(breadcrumb: Breadcrumb): void {
  withSentry((sentry) => sentry.addBreadcrumb(breadcrumb));
}

export function captureException(error: unknown): void {
  withSentry((sentry) => sentry.captureException(error));
}
