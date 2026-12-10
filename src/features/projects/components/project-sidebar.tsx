"use client";

import { useQuery } from "@tanstack/react-query";
import {
  KanbanSquareIcon,
  ListIcon,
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
import { TooltipProvider } from "@/components/ui/tooltip";
import { identityFor } from "@/lib/identity";
import { can } from "@/lib/permissions";
import type { ID } from "@/types/api";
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
  return (
    <>
      <ProjectsSection />
      {projectId ? <ProjectLinksSection projectId={projectId} /> : null}
    </>
  );
}

function ProjectsSection() {
  // The same query as the project grid, so the request is shared.
  const { data } = useQuery(projectsQueryOptions);
  const openCreateProject = useOpenCreateProject();

  return (
    <SidebarSection label="Projects">
      {data?.items.map((project) => (
        <SidebarLink
          key={project.id}
          href={projectPath(project.id, "board")}
          icon={<Blaze identity={identityFor(project.id)} />}
          matchPrefix={projectPath(project.id)}
        >
          {project.name}
        </SidebarLink>
      ))}
      <SidebarAction icon={PlusIcon} onClick={openCreateProject}>
        New project
      </SidebarAction>
    </SidebarSection>
  );
}

/** Board, List and Members for everyone; Settings only for `project.update`. */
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
