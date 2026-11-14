import { listTasks } from "@/api/generated/sdk.gen";
import { toPage, unwrap } from "@/lib/api-client";
import type { ID, Page, TaskListItem } from "@/types/api";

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
