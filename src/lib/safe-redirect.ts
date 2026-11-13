import type { Route } from "next";

export const DEFAULT_REDIRECT = "/projects" as Route;

/**
 * Returns `value` only when it is a same-origin path: it starts with `/` but
 * not with `//` or `/\` (both are protocol-relative in browsers). Anything
 * else, including absolute URLs and `javascript:`, gives `/projects`.
 */
export function safeRedirect(value: string | null | undefined): Route {
  if (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.startsWith("/\\")
  ) {
    return value as Route;
  }
  return DEFAULT_REDIRECT;
}
