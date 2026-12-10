import type { Page, TaskListItem, TaskStatus } from "@/types/api";
import {
  createTaskMatcher,
  isFiltering,
  type TaskFilters,
} from "./filter-tasks";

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

type ColumnSelector = (page: Page<TaskListItem>) => TaskListItem[];

function makeColumnSelector(
  status: TaskStatus,
  match?: (task: TaskListItem) => boolean,
): ColumnSelector {
  return (page) =>
    page.items
      .filter((task) => task.status === status && (!match || match(task)))
      .sort(byUpdatedAtDesc);
}

/**
 * One stable selector per status, at module level, so TanStack Query reruns
 * it only when the cache changes, and structural sharing keeps a column's
 * result (and its re-render) unchanged unless its own tasks change
 * (design decision 2, PERF-21).
 */
export const selectColumn: Record<TaskStatus, ColumnSelector> = {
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

/**
 * The column selector for the current filters. Without a filter it is the
 * stable module-level one. With a filter, the caller memoizes it on the
 * filters, so it changes only when a filter changes; structural sharing still
 * keeps a column unchanged when another column's task changes (board-filters
 * design decision 2).
 */
export function columnSelector(
  status: TaskStatus,
  filters: TaskFilters,
): ColumnSelector {
  return isFiltering(filters)
    ? makeColumnSelector(status, createTaskMatcher(filters))
    : selectColumn[status];
}

/** How many tasks pass the filters, for the empty-by-filter state. */
export function visibleCountSelector(
  filters: TaskFilters,
): (page: Page<TaskListItem>) => number {
  if (!isFiltering(filters)) return selectLoadedCount;
  const match = createTaskMatcher(filters);
  return (page) => page.items.filter(match).length;
}

function selectLoadedCount(page: Page<TaskListItem>): number {
  return page.items.length;
}

export type StatusCounts = Record<TaskStatus, number>;

/**
 * Tasks per status that pass the filters, for the phone status tabs. Counts
 * are plain numbers, so structural sharing keeps the result (and the tabs)
 * unchanged unless a count changes.
 */
export function statusCountsSelector(
  filters: TaskFilters,
): (page: Page<TaskListItem>) => StatusCounts {
  const match = isFiltering(filters) ? createTaskMatcher(filters) : null;
  return (page) => {
    const counts: StatusCounts = {
      backlog: 0,
      todo: 0,
      "in-progress": 0,
      done: 0,
    };
    for (const task of page.items) {
      if (!match || match(task)) counts[task.status] += 1;
    }
    return counts;
  };
}
