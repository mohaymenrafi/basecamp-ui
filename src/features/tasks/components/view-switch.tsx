"use client";

import type { Route } from "next";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ID } from "@/types/api";

type View = "board" | "list";

const VIEWS: { view: View; label: string; page: string }[] = [
  { view: "board", label: "Board", page: "board" },
  { view: "list", label: "List", page: "tasks" },
];

/**
 * The Board/List segmented control in the page header (`task-list-view`
 * design decision 4): a lane track, two 28 px segments, the active one raised.
 * Plain links, so it switches instantly and works without JavaScript.
 */
export function ViewSwitch({
  projectId,
  current,
}: {
  projectId: ID;
  current: View;
}) {
  return (
    <nav
      aria-label="View"
      className="flex shrink-0 gap-0.5 rounded-lg bg-lane p-0.5"
    >
      {VIEWS.map(({ view, label, page }) => (
        <Link
          key={view}
          href={`/projects/${projectId}/${page}` as Route}
          aria-current={view === current ? "page" : undefined}
          className={cn(
            "flex h-7 items-center rounded-md px-3 text-small text-ink-muted",
            "[transition:background-color_120ms_ease,color_120ms_ease] hover:text-ink",
            "aria-[current=page]:bg-surface aria-[current=page]:text-ink aria-[current=page]:shadow-[0_0_0_1px_var(--line)]",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
