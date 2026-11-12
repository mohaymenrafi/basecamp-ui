import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

const valid = {
  NEXT_PUBLIC_API_URL: "https://api.camp.mhabdullah.com",
  NEXT_PUBLIC_SOCKET_URL: "https://api.camp.mhabdullah.com",
  NEXT_PUBLIC_APP_ENV: "production",
  NEXT_PUBLIC_SENTRY_DSN: "https://key@o0.ingest.sentry.io/0",
};

describe("parseEnv", () => {
  it("accepts the required variables and leaves the demo ones unset", () => {
    const env = parseEnv(valid);
    expect(env.NEXT_PUBLIC_APP_ENV).toBe("production");
    expect(env.NEXT_PUBLIC_DEMO_USERNAME).toBeUndefined();
    expect(env.NEXT_PUBLIC_DEMO_PASSWORD).toBeUndefined();
  });

  it("treats empty demo variables as not set", () => {
    const env = parseEnv({
      ...valid,
      NEXT_PUBLIC_DEMO_USERNAME: "",
      NEXT_PUBLIC_DEMO_PASSWORD: "",
    });
    expect(env.NEXT_PUBLIC_DEMO_USERNAME).toBeUndefined();
  });

  it("names the missing variable", () => {
    expect(() =>
      parseEnv({ ...valid, NEXT_PUBLIC_API_URL: undefined }),
    ).toThrow(/NEXT_PUBLIC_API_URL/);
  });

  it("lists the allowed environment names", () => {
    expect(() =>
      parseEnv({ ...valid, NEXT_PUBLIC_APP_ENV: "staging" }),
    ).toThrow(/allowed: local, preview, production/);
  });
});
