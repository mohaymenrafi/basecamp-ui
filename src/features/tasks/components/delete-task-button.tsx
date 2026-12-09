"use client";

import { Trash2Icon } from "lucide-react";
import { useQueryState } from "nuqs";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { isApiError } from "@/lib/api-error";
import { can } from "@/lib/permissions";
import { useDeleteTask } from "../mutations";
import { taskParam } from "../search-params";
import { useTaskDrawer } from "./task-drawer-context";

/**
 * "Delete task" (FR-TASK-06, design decisions 3 and 4): owners and admins
 * only, so a member never sees it (E2E-05). A quiet `danger-ghost` button;
 * full red shows only in the confirm dialog. After the delete the drawer
 * closes, and Back does not reopen the deleted task.
 */
export function DeleteTaskButton() {
  const { projectId, taskId, role } = useTaskDrawer();
  const [, setTask] = useQueryState("task", taskParam);
  const deleteTask = useDeleteTask(projectId);
  if (!can(role, "task.delete")) return null;

  const close = () => void setTask(null, { history: "replace" });

  return (
    <ConfirmDialog
      title="Delete this task?"
      description="This deletes the task and its subtasks. You cannot undo this."
      actionLabel="Delete task"
      onConfirm={() =>
        deleteTask.mutate(taskId, {
          onSuccess: close,
          onError: (error) => {
            // Gone already: the mutation dropped it from the caches.
            if (isApiError(error) && error.status === 404) close();
          },
        })
      }
      trigger={
        <Button variant="danger-ghost" size="sm" loading={deleteTask.isPending}>
          <Trash2Icon aria-hidden="true" data-icon="inline-start" />
          Delete task
        </Button>
      }
    />
  );
}
