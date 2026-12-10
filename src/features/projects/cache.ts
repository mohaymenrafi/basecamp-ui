import type { Query, QueryClient } from "@tanstack/react-query";
import type { ID, Project } from "@/types/api";
import { projectKeys } from "./queries";

/**
 * The cached project with the `PATCH` result over it. The response has no
 * `myRole` (BE-13), so the cached role stays (design decision 1).
 */
export function mergeUpdatedProject(
  cached: Project,
  updated: Omit<Project, "myRole">,
): Project {
  return { ...cached, ...updated, myRole: cached.myRole };
}

/**
 * Drops a deleted project's queries (the detail and everything under it:
 * members, tasks) once nothing reads them (design decision 2). The pages
 * still observe them while the router leaves; removing a query under an
 * observer would fetch the deleted project again and flash the not found
 * state. A query with no observer goes at once.
 */
export function removeProjectQueries(
  queryClient: QueryClient,
  projectId: ID,
): void {
  const queryCache = queryClient.getQueryCache();
  const pending = new Set<Query>();
  for (const query of queryCache.findAll({
    queryKey: projectKeys.detail(projectId),
  })) {
    if (query.getObserversCount() === 0) queryCache.remove(query);
    else pending.add(query);
  }
  if (pending.size === 0) return;

  const unsubscribe = queryCache.subscribe((event) => {
    if (!pending.has(event.query)) return;
    if (event.type === "removed") {
      pending.delete(event.query);
    } else if (
      event.type === "observerRemoved" &&
      event.query.getObserversCount() === 0
    ) {
      pending.delete(event.query);
      queryCache.remove(event.query);
    }
    if (pending.size === 0) unsubscribe();
  });
}
