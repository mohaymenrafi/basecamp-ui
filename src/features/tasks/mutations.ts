"use client";

import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { authKeys } from "@/features/auth/queries";
import { notify } from "@/lib/notify";
import {
  isForbidden,
  MUTATION_ERROR_COPY,
  showMutationError,
} from "@/lib/query-client";
import type {
  CurrentUser,
  ID,
  Task,
  TaskListItem,
  TaskStatus,
} from "@/types/api";
import {
  createTaskRequest,
  updateTaskRequest,
  type UpdateTaskInput,
} from "./api";
import {
  getTaskSnapshot,
  insertTask,
  patchTaskInCaches,
  removeTask,
  replaceTask,
  restoreTaskSnapshot,
  tempTaskId,
} from "./cache";
import { taskKeys } from "./queries";

/** The drag error copy (FR-BOARD-04), the default for a failed update. */
export const TASK_MOVE_ERROR = "The task did not move. Try again.";

/** A failed title or assignee change in the drawer (PRD 17.3). */
export const TASK_SAVE_ERROR = "The change was not saved. Try again.";

export interface UpdateTaskVariables {
  taskId: ID;
  patch: UpdateTaskInput;
  /**
   * Cache fields to show at once. The patch sends `assignedTo` as an id and
   * the cache holds a user, so an assignee change passes the user here.
   */
  optimistic?: Partial<Task>;
  /** The toast on failure. Defaults to the drag copy. */
  errorMessage?: string;
}

/**
 * The patch fields the cache takes as they are. `assignedTo` is an id in the
 * patch and a user in the cache, so it comes through `optimistic` instead.
 */
function cacheFields({
  title,
  status,
  description,
}: UpdateTaskInput): Partial<Task> {
  const fields: Partial<Task> = {};
  if (title !== undefined) fields.title = title;
  if (status !== undefined) fields.status = status;
  if (description !== undefined) fields.description = description;
  return fields;
}

/**
 * The shared optimistic task update (PRD 14.3, design decision 3): the board,
 * the drawer and the card menu use it. The card moves at once; a failure puts
 * the task back and shows a toast. A 403 goes to the global handler, which
 * shows the permission copy and refetches the role.
 */
export function useUpdateTask(projectId: ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, patch }: UpdateTaskVariables) =>
      updateTaskRequest(projectId, taskId, patch),
    meta: { handlesErrors: true, projectId },
    onMutate: async ({ taskId, patch, optimistic }) => {
      // Cancel first: a cancelled fetch reverts the cache to its state from
      // before the fetch, which would undo a write made before it.
      await Promise.all([
        queryClient.cancelQueries({
          queryKey: taskKeys.board(projectId),
          exact: true,
        }),
        queryClient.cancelQueries({
          queryKey: taskKeys.detail(projectId, taskId),
          exact: true,
        }),
      ]);
      const snapshot = getTaskSnapshot(queryClient, projectId, taskId);
      patchTaskInCaches(queryClient, projectId, taskId, {
        ...cacheFields(patch),
        ...optimistic,
        // Newest first (FR-BOARD-02): the changed card goes to the top.
        updatedAt: new Date().toISOString(),
      });
      return { snapshot };
    },
    onError: (error, { taskId, errorMessage }, context) => {
      if (context) {
        restoreTaskSnapshot(queryClient, projectId, taskId, context.snapshot);
      }
      if (isForbidden(error)) {
        showMutationError(queryClient, error, projectId);
      } else {
        notify.error(errorMessage ?? TASK_MOVE_ERROR);
      }
    },
    onSuccess: (task, { taskId }) => {
      // The response holds the full task: merge it, no board refetch.
      replaceTask(queryClient, projectId, taskId, task);
    },
  });
}

export interface CreateTaskVariables {
  title: string;
  status: TaskStatus;
}

/**
 * Quick add (PRD 14.3, design decision 4): a pending card shows at the top of
 * the column until the server answers. It becomes the real task on success
 * and goes away on failure.
 */
export function useCreateTask(projectId: ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ title, status }: CreateTaskVariables) =>
      createTaskRequest(projectId, { title, status }),
    meta: { handlesErrors: true, projectId },
    onMutate: ({ title, status }) => {
      const now = new Date().toISOString();
      const me = queryClient.getQueryData<CurrentUser>(authKeys.me);
      const temp: TaskListItem = {
        id: tempTaskId(),
        projectId,
        title,
        description: "",
        status,
        assignedTo: null,
        createdBy: {
          id: me?.id ?? "",
          username: me?.username ?? "",
          fullname: me?.fullname,
          avatar: me?.avatar ?? {},
        },
        createdAt: now,
        updatedAt: now,
        subtaskCount: { total: 0, done: 0 },
      };
      insertTask(queryClient, projectId, temp);
      return { tempId: temp.id };
    },
    onError: (error, _variables, context) => {
      if (context) removeTask(queryClient, projectId, context.tempId);
      if (isForbidden(error)) {
        showMutationError(queryClient, error, projectId);
      } else {
        notify.error(MUTATION_ERROR_COPY.server);
      }
    },
    onSuccess: (task, _variables, context) => {
      // The create response has no `subtaskCount`; the temp item's zero
      // count stays under the server task.
      replaceTask(queryClient, projectId, context.tempId, task);
      void queryClient.invalidateQueries({
        queryKey: taskKeys.lists(projectId),
      });
    },
  });
}

/**
 * Saves the description (PRD 14.3, design decision 5). Not optimistic: the
 * text is already in the field. On success the server task is merged into
 * both caches, keeping `subtaskCount` and `subtasks`. A plain function, not a
 * hook, so a save flushed on close still finishes after the field unmounts.
 * It rejects on failure; the field shows "Not saved. Retry". A 403 also gets
 * the global permission copy and a role refresh.
 */
export async function saveTaskDescription(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
  description: string,
): Promise<void> {
  try {
    const task = await updateTaskRequest(projectId, taskId, { description });
    replaceTask(queryClient, projectId, taskId, task);
  } catch (error) {
    if (isForbidden(error)) showMutationError(queryClient, error, projectId);
    throw error;
  }
}
