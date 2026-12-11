"use client";

import { useQuery } from "@tanstack/react-query";
import {
  KanbanSquareIcon,
  ListIcon,
  NotebookPenIcon,
  PlusIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";
import type { Route } from "next";
import { useParams } from "next/navigation";
import { Suspense } from "react";
import { Blaze } from "@/components/blaze";
import {
  SidebarAction,
  SidebarLink,
  SidebarSection,
} from "@/components/layout/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { usePrefetchBoard } from "@/features/board/prefetch";
import { identityFor } from "@/lib/identity";
import { can } from "@/lib/permissions";
import { useHydrated } from "@/lib/use-hydrated";
import type { ID, ProjectListItem } from "@/types/api";
import { projectsQueryOptions } from "../queries";
import { useProjectRole } from "../use-project-role";
import { useOpenCreateProject } from "./create-project-dialog";

function projectPath(projectId: ID, page?: string): Route {
  return `/projects/${projectId}${page ? `/${page}` : ""}` as Route;
}

/**
 * The sidebar content (FR-SHELL-01, FR-SHELL-02): the user's projects, newest
 * `updatedAt` first, with "New project", and the links of the open project.
 */
export function ProjectSidebar() {
  // The links read the URL, which is unknown while a dynamic project route
  // prerenders, so they stream in. The fallback keeps the section heading.
  return (
    <TooltipProvider>
      <Suspense fallback={<SidebarSection label="Projects" />}>
        <SidebarSections />
      </Suspense>
    </TooltipProvider>
  );
}

function SidebarSections() {
  const { projectId } = useParams<{ projectId?: string }>();
  // The same query as the project grid, so the request is shared.
  const { data, isPending } = useQuery(projectsQueryOptions);
  // The page's own queries can fill the cache before this streamed boundary
  // hydrates, so hydration renders the server's loading rows too.
  const hydrated = useHydrated();

  // While the list loads, nothing sits below it: "New project" and the
  // project links appear with the list instead of jumping down (CLS).
  if (!hydrated || isPending) {
    return (
      <SidebarSection label="Projects">
        {Array.from({ length: 4 }, (_, index) => (
          <li key={index} className="flex h-8 items-center gap-2.5 px-2.5">
            <Skeleton className="size-2.5 rounded-full" />
            <Skeleton className="h-3.5 w-32" />
          </li>
        ))}
      </SidebarSection>
    );
  }

  return (
    <>
      <ProjectsSection projects={data?.items ?? []} />
      {projectId ? <ProjectLinksSection projectId={projectId} /> : null}
    </>
  );
}

function ProjectsSection({ projects }: { projects: ProjectListItem[] }) {
  const openCreateProject = useOpenCreateProject();

  return (
    <SidebarSection label="Projects">
      {projects.map((project) => (
        <ProjectRow key={project.id} project={project} />
      ))}
      <SidebarAction icon={PlusIcon} onClick={openCreateProject}>
        New project
      </SidebarAction>
    </SidebarSection>
  );
}

/** A project's row. Hover or focus prefetches its board data (PERF-17). */
function ProjectRow({ project }: { project: ProjectListItem }) {
  const prefetch = usePrefetchBoard(project.id);
  return (
    <SidebarLink
      href={projectPath(project.id, "board")}
      icon={<Blaze identity={identityFor(project.id)} />}
      matchPrefix={projectPath(project.id)}
      onIntent={prefetch}
    >
      {project.name}
    </SidebarLink>
  );
}

/** Board, List, Notes and Members for everyone; Settings only for `project.update`. */
function ProjectLinksSection({ projectId }: { projectId: ID }) {
  const role = useProjectRole(projectId);

  return (
    <SidebarSection label="Project">
      <SidebarLink
        href={projectPath(projectId, "board")}
        icon={KanbanSquareIcon}
      >
        Board
      </SidebarLink>
      <SidebarLink href={projectPath(projectId, "tasks")} icon={ListIcon}>
        List
      </SidebarLink>
      <SidebarLink
        href={projectPath(projectId, "notes")}
        icon={NotebookPenIcon}
      >
        Notes
      </SidebarLink>
      <SidebarLink href={projectPath(projectId, "members")} icon={UsersIcon}>
        Members
      </SidebarLink>
      {can(role, "project.update") ? (
        <SidebarLink
          href={projectPath(projectId, "settings")}
          icon={SettingsIcon}
        >
          Settings
        </SidebarLink>
      ) : null}
    </SidebarSection>
  );
}
