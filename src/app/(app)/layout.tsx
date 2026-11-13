import type { Metadata } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { AccountMenu } from "@/components/layout/account-menu";
import { AppShell } from "@/components/layout/app-shell";
import { SidebarSection } from "@/components/layout/sidebar";
import { StatusSlot, ThemeSlot } from "@/components/layout/topbar";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { EmailNotVerifiedListener } from "@/features/auth/components/email-not-verified-listener";
import { SessionEndListener } from "@/features/auth/components/session-end-listener";

// Private pages stay out of search engines (FR-SHELL-07).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// The nuqs adapter lives here, not in the root `<Providers>`, so the `(auth)`
// pages do not load it (PERF-10). It holds no state, so crossing route groups
// loses nothing.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <NuqsAdapter>
      <SessionEndListener />
      <EmailNotVerifiedListener />
      <AuthGate>
        <AppShell>
          <AppShell.Sidebar>
            {/* `projects-list-create` fills the list and "New project". */}
            <SidebarSection label="Projects" />
          </AppShell.Sidebar>
          <AppShell.Topbar>
            <StatusSlot />
            <ThemeSlot />
            <AccountMenu />
          </AppShell.Topbar>
          <AppShell.Main>{children}</AppShell.Main>
        </AppShell>
      </AuthGate>
    </NuqsAdapter>
  );
}
