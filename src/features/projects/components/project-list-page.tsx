"use client";

import { useQuery } from "@tanstack/react-query";
import { FolderPlusIcon } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryBoundary } from "@/components/feedback/query-boundary";
import { PageHeader } from "@/components/layout/page-header";
import { Notice } from "@/components/notice";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Page, ProjectListItem } from "@/types/api";
import { projectsQueryOptions } from "../queries";
import { NewProjectButton } from "./create-project-dialog";
import { PROJECT_CARD_HEIGHT, ProjectCard } from "./project-card";

/** 1, 2 or 3 columns, 16 px gap, left-aligned up to 1200 px (design decision 4). */
const GRID = "grid max-w-300 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3";

/** The project list, the home screen after login (PRD 11.6). */
export function ProjectListPage() {
  const query = useQuery(projectsQueryOptions);

  return (
    <>
      <PageHeader title="Projects" actions={<NewProjectButton />} />
      <div className="px-4 pb-6 md:px-6">
        <QueryBoundary
          query={query}
          skeleton={<ProjectGridSkeleton />}
          notFoundTitle="Projects not found"
        >
          {(page) => <ProjectGrid page={page} />}
        </QueryBoundary>
      </div>
    </>
  );
}

function ProjectGrid({ page }: { page: Page<ProjectListItem> }) {
  if (page.items.length === 0) {
    return (
      <EmptyState
        icon={FolderPlusIcon}
        title="No projects yet"
        description="Create a project to start, or ask a teammate to add you."
        action={<NewProjectButton />}
        preview={<GhostCards />}
        className="pt-2"
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className={GRID}>
        {page.items.map((project) => (
          <li key={project.id} className="min-w-0">
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
      {page.pagination.hasNextPage ? (
        <Notice>This list shows your 100 newest projects.</Notice>
      ) : null}
    </div>
  );
}

/** Six cards of the real size (PRD 11.6, PERF-30). */
function ProjectGridSkeleton() {
  return (
    <div className={GRID}>
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton
          key={index}
          className={cn("rounded-lg", PROJECT_CARD_HEIGHT)}
        />
      ))}
    </div>
  );
}

/**
 * First run (design system 12.4): one row of dashed outlines in the grid
 * positions, one per column at the current width. Decorative only.
 */
function GhostCards() {
  return (
    <div aria-hidden="true" className={cn(GRID, "w-full")}>
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className={cn(
            "flex flex-col gap-3 rounded-lg border border-dashed border-line-strong p-4",
            PROJECT_CARD_HEIGHT,
            index === 1 && "max-md:hidden",
            index === 2 && "max-lg:hidden",
          )}
        >
          <div className="h-3 w-2/5 rounded-xs bg-lane" />
          <div className="h-3 w-4/5 rounded-xs bg-lane" />
        </div>
      ))}
    </div>
  );
}
