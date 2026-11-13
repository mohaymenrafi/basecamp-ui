import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "@/lib/sentry-options";

// Loaded on demand by `src/instrumentation-client.ts`, so the SDK is a separate
// chunk and not part of the first-load JS (PERF-10). Errors and tracing only:
// no replay or feedback integrations (PERF-41).
Sentry.init(sentryOptions);

export { Sentry };
