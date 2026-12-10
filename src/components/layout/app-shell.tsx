import type { Route } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { cn } from "@/lib/utils";
import { MobileNav } from "./mobile-nav";

const PROJECTS = "/projects" as Route;

/**
 * The frame of every authenticated page (PRD 10.1): a 52 px topbar and a
 * 248 px sidebar on the warm grey housing, around one white content panel.
 * From 768 to 1023 px the sidebar is a 64 px icon rail; under 768 px it is a
 * sheet opened from a menu button in the topbar (FR-SHELL-05). It fills the rest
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
    <div className="grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1fr)] grid-rows-[52px_minmax(0,1fr)] bg-canvas md:grid-cols-[64px_minmax(0,1fr)] lg:grid-cols-[248px_minmax(0,1fr)]">
      {/* Under 768 px the menu button sits left of the wordmark. */}
      <div className="col-start-1 row-start-1 flex items-center pr-2 pl-14 md:justify-center md:px-0 lg:justify-start lg:px-5">
        <Link
          href={PROJECTS}
          aria-label="Project Camp, go to projects"
          className="rounded-md"
        >
          {/* The rail is too narrow for the name: the mark alone. */}
          <Wordmark className="[&>span:last-child]:md:max-lg:hidden" />
        </Link>
      </div>
      {children}
    </div>
  );
}

/**
 * The same sidebar content in two containers (design decision 1): a `<nav>`
 * column from 768 px up, and a sheet behind the menu button below it.
 */
function Sidebar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <>
      <nav
        aria-label="Main"
        className={cn(
          "col-start-1 row-start-2 hidden min-h-0 overflow-y-auto px-3 pb-4 md:block md:max-lg:px-2",
          className,
        )}
      >
        {children}
      </nav>
      <MobileNav>{children}</MobileNav>
    </>
  );
}

function Topbar({ children }: { children: React.ReactNode }) {
  return (
    <header className="col-start-2 row-start-1 flex items-center justify-end gap-2 pr-2 pl-2 md:pr-4">
      {children}
    </header>
  );
}

function Main({ children }: { children: React.ReactNode }) {
  return (
    <main className="col-span-2 col-start-1 row-start-2 mx-2 mb-2 flex md:col-span-1 md:col-start-2 md:ml-0 min-h-0 min-w-0 flex-col overflow-auto rounded-3xl bg-surface shadow-panel">
      {children}
    </main>
  );
}

AppShell.Sidebar = Sidebar;
AppShell.Topbar = Topbar;
AppShell.Main = Main;

export { AppShell };
