"use client";

import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { taskKeys } from "@/features/tasks/queries";
import { notify } from "@/lib/notify";
import { isForbidden, showMutationError } from "@/lib/query-client";
import type { ID } from "@/types/api";
import {
  createSubtaskRequest,
  deleteSubtaskRequest,
  updateSubtaskRequest,
} from "./api";
import {
  type CachedSubtask,
  findSubtask,
  insertSubtask,
  patchSubtask,
  removeSubtask,
  replaceSubtask,
  tempSubtaskId,
} from "./cache";

/** A failed create (PRD 17.3). */
export const SUBTASK_ADD_ERROR = "The subtask was not added. Try again.";

/** A failed toggle or rename (PRD 17.3). */
export const SUBTASK_SAVE_ERROR = "The change was not saved. Try again.";

/** A failed delete (PRD 17.3). */
export const SUBTASK_DELETE_ERROR = "The subtask was not deleted. Try again.";

/** The delete toast, with "Undo" for 5 seconds (FR-SUB-05). */
export const SUBTASK_DELETED_MESSAGE = "Subtask deleted.";

/** The update mutations, so a late response can find newer ones. */
const UPDATE_SUBTASK_KEY = ["subtasks", "update"] as const;

/**
 * Cancels the fetches a write must not race (PRD 14.3 step 1): a cancelled
 * fetch reverts the cache to its state from before the fetch, and a fetch
 * that lands later would drop the optimistic change.
 */
async function cancelTaskQueries(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
): Promise<void> {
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
}

/** The error toast, or the global copy and a role refresh for a 403. */
function showError(
  queryClient: QueryClient,
  error: unknown,
  projectId: ID,
  message: string,
): void {
  if (isForbidden(error)) {
    showMutationError(queryClient, error, projectId);
  } else {
    notify.error(message);
  }
}

export interface CreateSubtaskVariables {
  title: string;
  /** Set by "Undo", which creates a deleted subtask again (FR-SUB-05). */
  isCompleted?: boolean;
}

/**
 * Adds a subtask (FR-SUB-04, design decision 1). It shows at the end of the
 * list at once, under a temp id, and the server subtask replaces it. A
 * failure takes it out again and shows a toast.
 */
export function useCreateSubtask(projectId: ID, taskId: ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ title, isCompleted }: CreateSubtaskVariables) =>
      createSubtaskRequest(projectId, taskId, {
        title,
        ...(isCompleted ? { isCompleted } : {}),
      }),
    meta: { handlesErrors: true, projectId },
    onMutate: async ({ title, isCompleted = false }) => {
      await cancelTaskQueries(queryClient, projectId, taskId);
      const now = new Date().toISOString();
      const temp: CachedSubtask = {
        id: tempSubtaskId(),
        taskId,
        projectId,
        title,
        isCompleted,
        createdBy: "",
        createdAt: now,
        updatedAt: now,
      };
      insertSubtask(queryClient, projectId, taskId, temp);
      return { tempId: temp.id };
    },
    onError: (error, _variables, context) => {
      if (context) {
        removeSubtask(queryClient, projectId, taskId, context.tempId);
      }
      showError(queryClient, error, projectId, SUBTASK_ADD_ERROR);
    },
    onSuccess: (subtask, _variables, context) => {
      replaceSubtask(queryClient, projectId, taskId, context.tempId, subtask);
    },
  });
}

export interface UpdateSubtaskVariables {
  subtaskId: ID;
  patch: { title?: string; isCompleted?: boolean };
}

/**
 * Toggles or renames a subtask (FR-SUB-02, FR-SUB-03, design decision 1).
 * The change shows at once; a failure puts the old fields back and shows a
 * toast. Only the newest change of a subtask writes its response, so a late
 * answer to an earlier toggle cannot flip the box back.
 */
export function useUpdateSubtask(projectId: ID, taskId: ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ subtaskId, patch }: UpdateSubtaskVariables) =>
      updateSubtaskRequest(projectId, taskId, subtaskId, patch),
    mutationKey: UPDATE_SUBTASK_KEY,
    meta: { handlesErrors: true, projectId },
    onMutate: async ({ subtaskId, patch }) => {
      await cancelTaskQueries(queryClient, projectId, taskId);
      const before = findSubtask(queryClient, projectId, taskId, subtaskId);
      patchSubtask(queryClient, projectId, taskId, subtaskId, patch);
      return {
        previous: before && {
          ...("title" in patch ? { title: before.title } : {}),
          ...("isCompleted" in patch
            ? { isCompleted: before.isCompleted }
            : {}),
        },
      };
    },
    onError: (error, { subtaskId }, context) => {
      if (context?.previous) {
        patchSubtask(
          queryClient,
          projectId,
          taskId,
          subtaskId,
          context.previous,
        );
      }
      showError(queryClient, error, projectId, SUBTASK_SAVE_ERROR);
    },
    onSuccess: (subtask, { subtaskId }) => {
      const pending = queryClient.isMutating({
        mutationKey: UPDATE_SUBTASK_KEY,
        predicate: (mutation) =>
          (mutation.state.variables as UpdateSubtaskVariables | undefined)
            ?.subtaskId === subtaskId,
      });
      // This mutation still counts itself; a newer one of the same subtask
      // writes its own response.
      if (pending <= 1) {
        replaceSubtask(queryClient, projectId, taskId, subtaskId, subtask);
      }
    },
  });
}

/**
 * Deletes a subtask (FR-SUB-05, design decision 2). It leaves the list at
 * once, with no confirm, and a toast offers "Undo" for 5 seconds. "Undo"
 * creates it again with the same title and state; it gets a new id and goes
 * to the end. A failure puts the subtask back in its place.
 */
export function useDeleteSubtask(projectId: ID, taskId: ID) {
  const queryClient = useQueryClient();
  const { mutate: create } = useCreateSubtask(projectId, taskId);

  return useMutation({
    mutationFn: (subtask: CachedSubtask) =>
      deleteSubtaskRequest(projectId, taskId, subtask.id),
    meta: { handlesErrors: true, projectId },
    onMutate: async (subtask) => {
      await cancelTaskQueries(queryClient, projectId, taskId);
      removeSubtask(queryClient, projectId, taskId, subtask.id);
    },
    onError: (error, subtask) => {
      insertSubtask(queryClient, projectId, taskId, subtask);
      showError(queryClient, error, projectId, SUBTASK_DELETE_ERROR);
    },
    onSuccess: (_data, { title, isCompleted }) => {
      notify.undo(SUBTASK_DELETED_MESSAGE, () =>
        create({ title, isCompleted }),
      );
    },
  });
}
