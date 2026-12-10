"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { type ComponentType, useEffect, useState } from "react";
import { makeQueryClient } from "@/lib/query-client";
import { watchTheme } from "@/lib/theme";
// Configures the generated SDK client (base URL, cookies, refresh) once.
import "@/lib/api-client";

// Development only, and loaded on demand so it never enters the production bundle.
const ReactQueryDevtools =
  process.env.NODE_ENV === "development"
    ? dynamic(() =>
        import("@tanstack/react-query-devtools").then(
          (mod) => mod.ReactQueryDevtools,
        ),
      )
    : () => null;

/**
 * Mounts the styled `<Toaster>` once the page is idle, so sonner is not in
 * the first-load JS (PERF-10). sonner keeps toasts created before this
 * mounts and shows them when it subscribes.
 */
function DeferredToaster() {
  const [Toaster, setToaster] = useState<ComponentType | null>(null);

  useEffect(() => {
    let active = true;
    const load = () => {
      void import("@/components/ui/sonner").then((mod) => {
        if (active) setToaster(() => mod.Toaster);
      });
    };
    const idle = "requestIdleCallback" in window;
    const handle = idle
      ? window.requestIdleCallback(load, { timeout: 2000 })
      : window.setTimeout(load, 1);
    return () => {
      active = false;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, []);

  return Toaster ? <Toaster /> : null;
}

/**
 * App-wide client providers. They live in the root layout, not in
 * `(app)/layout.tsx` (PRD 6.2), so the query cache survives the move from
 * the `(auth)` pages to the app (design decision 1). The nuqs adapter is in
 * `(app)/layout.tsx`: it holds no state, and the `(auth)` pages do not use
 * URL state, so it stays out of their first-load JS (PERF-10).
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(makeQueryClient);

  // Follows the OS while the theme is System, on every page (FR-SHELL-06).
  useEffect(() => watchTheme(), []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <DeferredToaster />
      <ReactQueryDevtools buttonPosition="bottom-left" />
    </QueryClientProvider>
  );
}
