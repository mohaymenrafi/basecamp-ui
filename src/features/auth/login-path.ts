import type { Route } from "next";

/**
 * `/login?redirect=<current path and search>`, read from `window.location` at
 * call time (not with `useSearchParams`, which would suspend prerendering).
 */
export function loginPathForCurrentPage(): Route {
  const { pathname, search } = window.location;
  return `/login?redirect=${encodeURIComponent(pathname + search)}` as Route;
}
