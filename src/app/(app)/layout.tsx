import type { Metadata } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { AccountMenu } from "@/components/layout/account-menu";
import { AppShell } from "@/components/layout/app-shell";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { StatusSlot, ThemeSlot } from "@/components/layout/topbar";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { EmailNotVerifiedListener } from "@/features/auth/components/email-not-verified-listener";
import { SessionEndListener } from "@/features/auth/components/session-end-listener";
import { CreateProjectProvider } from "@/features/projects/components/create-project-dialog";
import { ProjectSidebar } from "@/features/projects/components/project-sidebar";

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
        <CreateProjectProvider>
          <AppShell>
            <AppShell.Sidebar>
              <ProjectSidebar />
            </AppShell.Sidebar>
            <AppShell.Topbar>
              <StatusSlot />
              <ThemeSlot>
                <ThemeToggle />
              </ThemeSlot>
              <AccountMenu />
            </AppShell.Topbar>
            <AppShell.Main>{children}</AppShell.Main>
          </AppShell>
        </CreateProjectProvider>
      </AuthGate>
    </NuqsAdapter>
  );
}
