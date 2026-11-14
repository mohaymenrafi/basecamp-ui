import type { Page, TaskListItem, TaskStatus } from "@/types/api";

/** The columns, left to right (FR-BOARD-01). */
export const BOARD_STATUSES = [
  "backlog",
  "todo",
  "in-progress",
  "done",
] as const satisfies readonly TaskStatus[];

export const STATUS_LABEL: Record<TaskStatus, string> = {
  backlog: "Backlog",
  todo: "To do",
  "in-progress": "In progress",
  done: "Done",
};

/** Newest `updatedAt` first (FR-BOARD-02). */
function byUpdatedAtDesc(a: TaskListItem, b: TaskListItem): number {
  return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
}

function makeColumnSelector(status: TaskStatus) {
  return (page: Page<TaskListItem>): TaskListItem[] =>
    page.items.filter((task) => task.status === status).sort(byUpdatedAtDesc);
}

/**
 * One stable selector per status, at module level, so TanStack Query reruns
 * it only when the cache changes, and structural sharing keeps a column's
 * result (and its re-render) unchanged unless its own tasks change
 * (design decision 2, PERF-21).
 */
export const selectColumn: Record<
  TaskStatus,
  (page: Page<TaskListItem>) => TaskListItem[]
> = {
  backlog: makeColumnSelector("backlog"),
  todo: makeColumnSelector("todo"),
  "in-progress": makeColumnSelector("in-progress"),
  done: makeColumnSelector("done"),
};

export interface BoardSummary {
  /** `pagination.total`: every task of the project, not only the loaded 100. */
  total: number;
  /** True when the loaded page has no task at all. */
  empty: boolean;
}

/** What the board itself needs, so it does not re-render on a card change. */
export function selectBoardSummary(page: Page<TaskListItem>): BoardSummary {
  return { total: page.pagination.total, empty: page.items.length === 0 };
}
