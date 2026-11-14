import { queryOptions } from "@tanstack/react-query";
import type { ID, Page, ProjectListItem } from "@/types/api";
import { fetchProject, fetchProjects } from "./api";

/** Project query keys (PRD 14.2). The list key is a prefix of every detail key. */
export const projectKeys = {
  all: ["projects"] as const,
  list: () => projectKeys.all,
  detail: (projectId: ID) => [...projectKeys.all, projectId] as const,
};

/** Newest `updatedAt` first (FR-SHELL-01). The API sorts by `createdAt`. */
function byUpdatedAtDesc(a: ProjectListItem, b: ProjectListItem): number {
  return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
}

/**
 * Module-level, so TanStack Query memoizes the sorted result between renders
 * (design decision 1).
 */
export function sortProjects(
  page: Page<ProjectListItem>,
): Page<ProjectListItem> {
  return { ...page, items: [...page.items].sort(byUpdatedAtDesc) };
}

/** One query feeds the project grid and the sidebar (PRD 11.6). */
export const projectsQueryOptions = queryOptions({
  queryKey: projectKeys.list(),
  queryFn: fetchProjects,
  select: sortProjects,
});

export function projectQueryOptions(projectId: ID) {
  return queryOptions({
    queryKey: projectKeys.detail(projectId),
    queryFn: () => fetchProject(projectId),
  });
}
