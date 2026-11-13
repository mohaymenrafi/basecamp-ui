import { NuqsAdapter } from "nuqs/adapters/next/app";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { EmailNotVerifiedListener } from "@/features/auth/components/email-not-verified-listener";
import { SessionEndListener } from "@/features/auth/components/session-end-listener";

// The nuqs adapter lives here, not in the root `<Providers>`, so the `(auth)`
// pages do not load it (PERF-10). It holds no state, so crossing route groups
// loses nothing.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <NuqsAdapter>
      <SessionEndListener />
      <EmailNotVerifiedListener />
      <AuthGate>{children}</AuthGate>
    </NuqsAdapter>
  );
}
