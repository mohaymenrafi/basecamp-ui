import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from "@/api/generated/sdk.gen";
import { toPage, unwrap } from "@/lib/api-client";
import type { ID, Page, Task, TaskDetail, TaskListItem } from "@/types/api";

/** The board window: the API maximum page size (D-03, FR-BOARD-09). */
export const BOARD_TASK_LIMIT = 100;

/**
 * The 100 most recently updated tasks of a project (PRD 13.5). The API sorts
 * by `-createdAt` by default, so the board must send `sort`.
 */
export async function fetchBoardTasks(
  projectId: ID,
): Promise<Page<TaskListItem>> {
  const result = await listTasks({
    path: { projectId },
    query: { limit: BOARD_TASK_LIMIT, sort: "-updatedAt" },
  });
  return toPage(unwrap(result), "tasks");
}

/** The query a list view page sends (`toListQuery`). */
export type ListTasksQuery = NonNullable<
  Parameters<typeof listTasks>[0]["query"]
>;

/** One page of the list view (FR-LIST-01 to FR-LIST-03). */
export async function fetchTaskListPage(
  projectId: ID,
  query: ListTasksQuery,
): Promise<Page<TaskListItem>> {
  const result = await listTasks({ path: { projectId }, query });
  return toPage(unwrap(result), "tasks");
}

/**
 * `GET /projects/:projectId/tasks/:taskId`: the task with its `subtasks` and
 * `subtaskCount` (D-19).
 */
export async function fetchTaskDetail(
  projectId: ID,
  taskId: ID,
): Promise<TaskDetail> {
  const result = await getTask({ path: { projectId, taskId } });
  return unwrap(result).task;
}

/** The fields a task update may send (PRD 13.5). */
export type UpdateTaskInput = NonNullable<
  Parameters<typeof updateTask>[0]["body"]
>;
/** The fields a task create may send (PRD 13.5). */
export type CreateTaskInput = NonNullable<
  Parameters<typeof createTask>[0]["body"]
>;

/** `PATCH /projects/:projectId/tasks/:taskId`. The response has no subtasks. */
export async function updateTaskRequest(
  projectId: ID,
  taskId: ID,
  input: UpdateTaskInput,
): Promise<Task> {
  const result = await updateTask({ path: { projectId, taskId }, body: input });
  return unwrap(result).task;
}

/** `POST /projects/:projectId/tasks`. The response has no `subtaskCount`. */
export async function createTaskRequest(
  projectId: ID,
  input: CreateTaskInput,
): Promise<Task> {
  const result = await createTask({ path: { projectId }, body: input });
  return unwrap(result).task;
}

/** `DELETE /projects/:projectId/tasks/:taskId`. It also deletes the subtasks. */
export async function deleteTaskRequest(
  projectId: ID,
  taskId: ID,
): Promise<void> {
  await deleteTask({ path: { projectId, taskId } });
}
