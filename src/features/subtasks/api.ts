import {
  createSubtask,
  deleteSubtask,
  updateSubtask,
} from "@/api/generated/sdk.gen";
import { unwrap } from "@/lib/api-client";
import type { ID, Subtask } from "@/types/api";

/**
 * Subtask requests (PRD 13.5). There is no list request: the drawer reads the
 * subtasks from the task detail (D-19).
 */

/** The fields a subtask create may send. */
export type CreateSubtaskInput = NonNullable<
  Parameters<typeof createSubtask>[0]["body"]
>;
/** The fields a subtask update may send. */
export type UpdateSubtaskInput = NonNullable<
  Parameters<typeof updateSubtask>[0]["body"]
>;

/** `POST /projects/:projectId/tasks/:taskId/subtasks`. */
export async function createSubtaskRequest(
  projectId: ID,
  taskId: ID,
  input: CreateSubtaskInput,
): Promise<Subtask> {
  const result = await createSubtask({
    path: { projectId, taskId },
    body: input,
  });
  return unwrap(result).subtask;
}

/** `PATCH /projects/:projectId/tasks/:taskId/subtasks/:subtaskId`. */
export async function updateSubtaskRequest(
  projectId: ID,
  taskId: ID,
  subtaskId: ID,
  input: UpdateSubtaskInput,
): Promise<Subtask> {
  const result = await updateSubtask({
    path: { projectId, taskId, subtaskId },
    body: input,
  });
  return unwrap(result).subtask;
}

/** `DELETE /projects/:projectId/tasks/:taskId/subtasks/:subtaskId`. */
export async function deleteSubtaskRequest(
  projectId: ID,
  taskId: ID,
  subtaskId: ID,
): Promise<void> {
  await deleteSubtask({ path: { projectId, taskId, subtaskId } });
}
