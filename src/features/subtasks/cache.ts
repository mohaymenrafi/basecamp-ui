import type { QueryClient } from "@tanstack/react-query";
import { adjustSubtaskCount } from "@/features/tasks/cache";
import { type DrawerTask, taskKeys } from "@/features/tasks/queries";
import type { ID, Subtask, TaskDetail } from "@/types/api";

/**
 * Cache helpers for subtasks (PRD 14.3, design decision 1). Subtasks have no
 * query of their own: they live in `subtasks` of the task detail (D-19). Each
 * helper changes that list and moves `subtaskCount` on the board item and in
 * the detail by the same amount, so the card and the drawer agree. A helper
 * that finds nothing to change leaves the counts alone.
 */

/** A subtask as the task detail holds it. */
export type CachedSubtask = TaskDetail["subtasks"][number];

/** The prefix of a subtask that the server has not created yet. */
const TEMP_ID_PREFIX = "temp-";

export function tempSubtaskId(): ID {
  return `${TEMP_ID_PREFIX}${crypto.randomUUID()}`;
}

/** True for a new subtask that waits for the server. */
export function isPendingSubtask(subtask: Pick<CachedSubtask, "id">): boolean {
  return subtask.id.startsWith(TEMP_ID_PREFIX);
}

/**
 * The detail shape of a server subtask. `createdBy` is a user in subtask
 * responses and an id in the detail (BE-27); the cache keeps the id, so the
 * list has one shape. Components never read the field.
 */
export function toCachedSubtask(subtask: Subtask): CachedSubtask {
  const { createdBy } = subtask;
  return {
    ...subtask,
    createdBy: typeof createdBy === "string" ? createdBy : createdBy.id,
  };
}

function done(subtask: CachedSubtask): number {
  return subtask.isCompleted ? 1 : 0;
}

/**
 * Applies `update` to the cached subtasks of a task. It returns the count
 * deltas `update` reports, or null when the list is not loaded or nothing
 * changed.
 */
function updateSubtasks(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
  update: (
    subtasks: CachedSubtask[],
  ) => { subtasks: CachedSubtask[]; total: number; done: number } | null,
): void {
  let deltas: { total: number; done: number } | null = null;
  queryClient.setQueryData<DrawerTask>(
    taskKeys.detail(projectId, taskId),
    (detail) => {
      if (!detail?.subtasks) return detail;
      const result = update(detail.subtasks);
      if (!result) return detail;
      deltas = { total: result.total, done: result.done };
      return { ...detail, subtasks: result.subtasks };
    },
  );
  if (deltas) {
    const { total, done: doneDelta } = deltas;
    adjustSubtaskCount(queryClient, projectId, taskId, total, doneDelta);
  }
}

/**
 * Puts a subtask in the list by `createdAt`, oldest first (FR-SUB-01): a new
 * one goes to the end, and one put back after a failed delete returns to its
 * place. Nothing changes if the id is in the list already.
 */
export function insertSubtask(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
  subtask: CachedSubtask,
): void {
  updateSubtasks(queryClient, projectId, taskId, (subtasks) => {
    if (subtasks.some((item) => item.id === subtask.id)) return null;
    let index = subtasks.findIndex(
      (item) => item.createdAt > subtask.createdAt,
    );
    if (index === -1) index = subtasks.length;
    return {
      subtasks: [
        ...subtasks.slice(0, index),
        subtask,
        ...subtasks.slice(index),
      ],
      total: 1,
      done: done(subtask),
    };
  });
}

/**
 * Changes one subtask: an optimistic patch, or the server subtask over a temp
 * or optimistic one (`subtaskId` is then the temp id). The done count follows
 * a change of `isCompleted`.
 */
export function patchSubtask(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
  subtaskId: ID,
  patch: Partial<CachedSubtask>,
): void {
  updateSubtasks(queryClient, projectId, taskId, (subtasks) => {
    const index = subtasks.findIndex((item) => item.id === subtaskId);
    const current = subtasks[index];
    if (!current) return null;
    const next = { ...current, ...patch };
    return {
      subtasks: subtasks.with(index, next),
      total: 0,
      done: done(next) - done(current),
    };
  });
}

/**
 * Writes a server subtask over the one with the id `subtaskId` (a temp id
 * after a create). If that one is gone, because a refetch replaced the list,
 * the server subtask is added unless the list holds it already.
 */
export function replaceSubtask(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
  subtaskId: ID,
  serverSubtask: Subtask,
): void {
  const next = toCachedSubtask(serverSubtask);
  const subtasks = queryClient.getQueryData<DrawerTask>(
    taskKeys.detail(projectId, taskId),
  )?.subtasks;
  if (subtasks?.some((item) => item.id === subtaskId)) {
    patchSubtask(queryClient, projectId, taskId, subtaskId, next);
  } else {
    insertSubtask(queryClient, projectId, taskId, next);
  }
}

/** Takes a subtask out of the list. */
export function removeSubtask(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
  subtaskId: ID,
): void {
  updateSubtasks(queryClient, projectId, taskId, (subtasks) => {
    const removed = subtasks.find((item) => item.id === subtaskId);
    if (!removed) return null;
    return {
      subtasks: subtasks.filter((item) => item.id !== subtaskId),
      total: -1,
      done: -done(removed),
    };
  });
}

/** One subtask of a task, as cached now. */
export function findSubtask(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
  subtaskId: ID,
): CachedSubtask | undefined {
  return queryClient
    .getQueryData<DrawerTask>(taskKeys.detail(projectId, taskId))
    ?.subtasks?.find((item) => item.id === subtaskId);
}

/**
 * The drawer's view of the list, sorted by `createdAt`, oldest first
 * (FR-SUB-01). The API sends that order; a sorted list is returned as it is,
 * so the selector keeps its reference.
 */
export function selectSubtasks(task: DrawerTask): CachedSubtask[] | undefined {
  const { subtasks } = task;
  if (!subtasks) return undefined;
  const sorted = subtasks.every(
    (item, index) =>
      index === 0 || subtasks[index - 1]!.createdAt <= item.createdAt,
  );
  return sorted
    ? subtasks
    : subtasks.toSorted((a, b) => a.createdAt.localeCompare(b.createdAt));
}
