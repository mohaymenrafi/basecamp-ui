import {
  keepPreviousData,
  type QueryClient,
  queryOptions,
} from "@tanstack/react-query";
import { projectKeys } from "@/features/projects/queries";
import type { ID, Page, TaskDetail, TaskListItem } from "@/types/api";
import {
  fetchBoardTasks,
  fetchTaskDetail,
  fetchTaskListPage,
  type ListTasksQuery,
} from "./api";
import type { ListParams } from "./list-search-params";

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

/**
 * One list view page (PRD 14.2 key). The key holds the URL params; the query
 * holds what the API gets. The old rows stay while the next page loads
 * (`keepPreviousData`, FR-LIST-03).
 */
export function listTasksOptions(
  projectId: ID,
  params: ListParams,
  query: ListTasksQuery,
) {
  return queryOptions({
    queryKey: [...taskKeys.lists(projectId), params] as const,
    queryFn: () => fetchTaskListPage(projectId, query),
    placeholderData: keepPreviousData,
  });
}

/**
 * What the drawer reads: the full detail, or the board item until the detail
 * arrives. The board item has no `subtasks`, so parts that need them wait for
 * the field (design decision 2).
 */
export type DrawerTask = TaskListItem & Partial<Pick<TaskDetail, "subtasks">>;

/**
 * The task from the loaded board, or else from a loaded list view page, if
 * it is there.
 */
export function findBoardTask(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
): TaskListItem | undefined {
  const fromBoard = queryClient
    .getQueryData<Page<TaskListItem>>(taskKeys.board(projectId))
    ?.items.find((task) => task.id === taskId);
  if (fromBoard) return fromBoard;
  for (const [, page] of queryClient.getQueriesData<Page<TaskListItem>>({
    queryKey: taskKeys.lists(projectId),
  })) {
    const item = page?.items.find((task) => task.id === taskId);
    if (item) return item;
  }
  return undefined;
}

/**
 * One task for the drawer (PRD 11.10, PERF-33). It starts from the board
 * cache, so the drawer opens with no loading state. `initialDataUpdatedAt: 0`
 * marks that data as stale, so the detail is always fetched once in the
 * background (design decision 2).
 */
export function taskDetailOptions(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
) {
  return queryOptions<DrawerTask>({
    queryKey: taskKeys.detail(projectId, taskId),
    queryFn: () => fetchTaskDetail(projectId, taskId),
    initialData: () => findBoardTask(queryClient, projectId, taskId),
    initialDataUpdatedAt: 0,
  });
}
