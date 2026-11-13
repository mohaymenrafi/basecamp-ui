import { NuqsAdapter } from "nuqs/adapters/next/app";

// The nuqs adapter lives here, not in the root `<Providers>`, so the `(auth)`
// pages do not load it (PERF-10). It holds no state, so crossing route groups
// loses nothing.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return <NuqsAdapter>{children}</NuqsAdapter>;
}
