import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "@/lib/sentry-options";

// Runs before the app becomes interactive. Errors and tracing only: no replay
// or feedback integrations, to keep the bundle small (PERF-41).
Sentry.init(sentryOptions);

// Names navigation traces by route.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
