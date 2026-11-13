import type { Env } from "@/lib/env";

/**
 * The public variables for code that runs in the browser, without Zod.
 *
 * `next.config.ts` imports `@/lib/env`, so `next build` already fails on a
 * missing or invalid variable, and Next.js inlines these same values into the
 * client bundle. Validating them again in the browser would only ship Zod in
 * the bundle that every route loads (PERF-10). Server code and the build keep
 * using `@/lib/env`.
 */
function optional(value: string | undefined): string | undefined {
  return value === "" ? undefined : value;
}

// Next.js inlines only literal `process.env.NEXT_PUBLIC_*` references.
export const publicEnv = {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_SOCKET_URL: process.env.NEXT_PUBLIC_SOCKET_URL,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  NEXT_PUBLIC_DEMO_USERNAME: optional(process.env.NEXT_PUBLIC_DEMO_USERNAME),
  NEXT_PUBLIC_DEMO_PASSWORD: optional(process.env.NEXT_PUBLIC_DEMO_PASSWORD),
} as Env;
