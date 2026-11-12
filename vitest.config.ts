import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    // Valid public env so modules that import `@/lib/env` load in tests.
    env: {
      NEXT_PUBLIC_API_URL: "http://localhost:8000",
      NEXT_PUBLIC_SOCKET_URL: "http://localhost:8000",
      NEXT_PUBLIC_APP_ENV: "local",
      NEXT_PUBLIC_SENTRY_DSN: "https://key@o0.ingest.sentry.io/0",
    },
  },
});
