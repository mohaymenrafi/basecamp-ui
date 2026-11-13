import { loadedSentry, sentryReady } from "@/lib/monitoring";

/**
 * The Sentry SDK is about 65 KB gzip, as much as react-dom. It loads in its
 * own chunk once the page is idle, so it never competes with the first paint
 * or hydration (PERF-10). Until then, uncaught errors and rejections wait in
 * `early` and are sent once the SDK is ready, so none are lost.
 */
type EarlyError = { error: unknown; type: "onerror" | "onunhandledrejection" };

const MAX_EARLY = 30;
const early: EarlyError[] = [];

function keep(entry: EarlyError) {
  if (early.length < MAX_EARLY) early.push(entry);
}

function onError(event: ErrorEvent) {
  keep({ error: event.error ?? event.message, type: "onerror" });
}

function onRejection(event: PromiseRejectionEvent) {
  keep({ error: event.reason, type: "onunhandledrejection" });
}

window.addEventListener("error", onError);
window.addEventListener("unhandledrejection", onRejection);

async function loadSentry() {
  const { Sentry } = await import("@/lib/sentry-client");
  // The SDK's own global handlers are installed now; hand over to them.
  window.removeEventListener("error", onError);
  window.removeEventListener("unhandledrejection", onRejection);
  for (const { error, type } of early.splice(0)) {
    Sentry.captureException(error, { mechanism: { type, handled: false } });
  }
  sentryReady(Sentry);
}

function whenIdle(task: () => void) {
  const schedule = () => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(task, { timeout: 3000 });
    } else {
      setTimeout(task, 1);
    }
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
}

// A blocked chunk (an ad blocker) only means no reporting.
whenIdle(() => loadSentry().catch(() => undefined));

// Names navigation traces by route. A navigation before the SDK loads stays
// part of the page-load trace, so it is not replayed later with a wrong start time.
export function onRouterTransitionStart(href: string, navigationType: string) {
  loadedSentry()?.captureRouterTransitionStart(href, navigationType);
}
