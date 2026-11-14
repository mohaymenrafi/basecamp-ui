import { queryOptions } from "@tanstack/react-query";
import { projectKeys } from "@/features/projects/queries";
import type { ID } from "@/types/api";
import { fetchMembers } from "./api";

/** Member query keys (PRD 14.2), under the project key. */
export const memberKeys = {
  list: (projectId: ID) =>
    [...projectKeys.detail(projectId), "members"] as const,
};

/** The members of a project, for avatars and the assignee filter. */
export function membersOptions(projectId: ID) {
  return queryOptions({
    queryKey: memberKeys.list(projectId),
    queryFn: () => fetchMembers(projectId),
  });
}
