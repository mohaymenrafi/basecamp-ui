"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { ID, Project, ProjectRole } from "@/types/api";
import { projectQueryOptions, projectsQueryOptions } from "./queries";

function selectRole(project: Project): ProjectRole {
  return project.myRole;
}

/**
 * The user's role in a project, for `can()` (PRD 12.1 rule 2, design
 * decision 2). It reads the cached project if there is one, else the project
 * from the cached list, else it fetches the project. `undefined` while the
 * role is unknown, so every `can()` check is false.
 */
export function useProjectRole(
  projectId: ID | undefined,
): ProjectRole | undefined {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    ...projectQueryOptions(projectId ?? ""),
    enabled: Boolean(projectId),
    // A list item has every `Project` field, so it can seed the detail query.
    initialData: () =>
      queryClient
        .getQueryData(projectsQueryOptions.queryKey)
        ?.items.find((project) => project.id === projectId),
    initialDataUpdatedAt: () =>
      queryClient.getQueryState(projectsQueryOptions.queryKey)?.dataUpdatedAt,
    select: selectRole,
  });
  return projectId ? data : undefined;
}
