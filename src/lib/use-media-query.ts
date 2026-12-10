import { useCallback, useSyncExternalStore } from "react";

/**
 * True while the media query matches. The server snapshot is false, so the
 * first client render matches the server HTML; the value updates right after
 * hydration and on every change of the query.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Phones: under the `md` breakpoint (768 px, PRD 18.3). */
export const MOBILE_QUERY = "(max-width: 767px)";
