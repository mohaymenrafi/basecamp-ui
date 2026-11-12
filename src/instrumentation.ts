import * as Sentry from "@sentry/nextjs";

// The web server only renders static shells, so the SDK defaults are enough
// on the server: same scrubbing, same sampling.
export async function register() {
  if (
    process.env.NEXT_RUNTIME === "nodejs" ||
    process.env.NEXT_RUNTIME === "edge"
  ) {
    const { sentryOptions } = await import("@/lib/sentry-options");
    Sentry.init(sentryOptions);
  }
}

export const onRequestError = Sentry.captureRequestError;
