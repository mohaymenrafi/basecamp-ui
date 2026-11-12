import { z } from "zod";

// An empty string in `.env` means "not set".
const optionalText = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().optional(),
);

const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_SOCKET_URL: z.url(),
  NEXT_PUBLIC_APP_ENV: z.enum(["local", "preview", "production"]),
  NEXT_PUBLIC_SENTRY_DSN: z.url(),
  NEXT_PUBLIC_DEMO_USERNAME: optionalText,
  NEXT_PUBLIC_DEMO_PASSWORD: optionalText,
});

export type Env = z.infer<typeof schema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = schema.safeParse(source);
  if (result.success) return result.data;

  const lines = result.error.issues.map((issue) => {
    const name = String(issue.path[0] ?? "env");
    const allowed =
      issue.code === "invalid_value"
        ? ` (allowed: ${issue.values.join(", ")})`
        : "";
    const missing =
      source[name] === undefined ? " is missing or invalid" : " is invalid";
    return `  ${name}${missing}${allowed}`;
  });
  throw new Error(`Invalid environment variables:\n${lines.join("\n")}`);
}

// Next.js inlines only literal `process.env.NEXT_PUBLIC_*` references, so each
// variable is read by name here and not through a loop or a spread.
export const env = parseEnv({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_SOCKET_URL: process.env.NEXT_PUBLIC_SOCKET_URL,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  NEXT_PUBLIC_DEMO_USERNAME: process.env.NEXT_PUBLIC_DEMO_USERNAME,
  NEXT_PUBLIC_DEMO_PASSWORD: process.env.NEXT_PUBLIC_DEMO_PASSWORD,
});
