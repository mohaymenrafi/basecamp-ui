import { defineConfig } from "@hey-api/openapi-ts";

// Contract pipeline (PRD 13.5, D-12). Do not add the TanStack Query plugin:
// query keys follow PRD 14.2 and are written by hand.
export default defineConfig({
  input: "./openapi/openapi.json",
  output: "src/api/generated",
  plugins: [
    // SDK calls throw `ApiError` (see src/lib/api-client.ts), and the types say so.
    { name: "@hey-api/client-fetch", throwOnError: true },
    "@hey-api/typescript",
    "@hey-api/sdk",
  ],
});
