import { useSyncExternalStore } from "react";

function subscribe(): () => void {
  return () => {};
}

/**
 * False on the server and during hydration, true after. A page that renders
 * from the query cache uses it to hydrate the same loading markup the server
 * sent: the cache can fill (for example from the sidebar's queries) before a
 * streamed Suspense boundary hydrates. On a client navigation it is true at
 * once.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
