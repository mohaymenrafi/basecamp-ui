import { queryOptions } from "@tanstack/react-query";
import { projectKeys } from "@/features/projects/queries";
import type { ID } from "@/types/api";
import { fetchBoardTasks } from "./api";

/** Task query keys (PRD 14.2), under the project key. */
export const taskKeys = {
  all: (projectId: ID) => [...projectKeys.detail(projectId), "tasks"] as const,
  board: (projectId: ID) => [...taskKeys.all(projectId), "board"] as const,
  /** Every list view query (`task-list-view`), whatever its params. */
  lists: (projectId: ID) => [...taskKeys.all(projectId), "list"] as const,
  detail: (projectId: ID, taskId: ID) =>
    [...taskKeys.all(projectId), taskId] as const,
};

/** The board's single task query (D-03). Socket events update this cache. */
export function boardTasksOptions(projectId: ID) {
  return queryOptions({
    queryKey: taskKeys.board(projectId),
    queryFn: () => fetchBoardTasks(projectId),
  });
}
