import type { Route } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { cn } from "@/lib/utils";

// `/projects` gets its real page in `projects-list-create`.
const PROJECTS = "/projects" as Route;

/**
 * The frame of every authenticated page (PRD 10.1, design decisions 1 and 2):
 * a 52 px topbar and a 248 px sidebar around the content. It fills the rest
 * of the body column, so the preview banner never adds a page scrollbar, and
 * the sidebar and content scroll on their own.
 *
 * Compound parts, placed by grid area so the DOM gives the tab order
 * wordmark → sidebar → topbar (status, account) → content:
 *
 *   <AppShell>
 *     <AppShell.Sidebar>…</AppShell.Sidebar>
 *     <AppShell.Topbar>…</AppShell.Topbar>
 *     <AppShell.Main>…</AppShell.Main>
 *   </AppShell>
 */
function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[248px_minmax(0,1fr)] grid-rows-[52px_minmax(0,1fr)] bg-canvas">
      <div className="col-start-1 row-start-1 flex items-center border-b border-line bg-surface px-4">
        <Link
          href={PROJECTS}
          aria-label="Project Camp, go to projects"
          className="rounded-md"
        >
          <Wordmark />
        </Link>
      </div>
      {children}
    </div>
  );
}

function Sidebar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <nav
      aria-label="Main"
      className={cn(
        "col-start-1 row-start-2 min-h-0 overflow-y-auto border-r border-line bg-surface px-2 pb-4",
        className,
      )}
    >
      {children}
    </nav>
  );
}

function Topbar({ children }: { children: React.ReactNode }) {
  return (
    <header className="col-start-2 row-start-1 flex items-center justify-end gap-2 border-b border-line bg-surface px-4">
      {children}
    </header>
  );
}

function Main({ children }: { children: React.ReactNode }) {
  return (
    <main className="col-start-2 row-start-2 flex min-h-0 min-w-0 flex-col overflow-auto">
      {children}
    </main>
  );
}

AppShell.Sidebar = Sidebar;
AppShell.Topbar = Topbar;
AppShell.Main = Main;

export { AppShell };
