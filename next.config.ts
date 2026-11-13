import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";
import { env } from "./src/lib/env";

// Importing `env` here makes a missing or invalid variable fail `next build`.

function connectSources(...urls: string[]) {
  const sources = new Set<string>();
  for (const url of urls) {
    const { origin } = new URL(url);
    sources.add(origin);
    sources.add(origin.replace(/^http/, "ws"));
  }
  return [...sources];
}

const csp = [
  "default-src 'self'",
  // 'unsafe-inline' is deliberate: a nonce forces dynamic rendering and breaks
  // the static (auth) pages (design decision 6). 'unsafe-eval' is dev only:
  // React and Turbopack need it for debugging and HMR.
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://placehold.co",
  "font-src 'self'",
  `connect-src 'self' ${connectSources(env.NEXT_PUBLIC_API_URL, env.NEXT_PUBLIC_SOCKET_URL).join(" ")} https://*.ingest.sentry.io https://*.ingest.de.sentry.io`,
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  typedRoutes: true,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

// Source maps upload only when `SENTRY_AUTH_TOKEN` is set (the CI production
// deploy). They are deleted after upload, so no `.map` file is served.
// The release name is the git SHA, which the plugin detects in CI.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  telemetry: false,
  widenClientFileUpload: true,
  sourcemaps: { deleteSourcemapsAfterUpload: true },
});
