import type { ID, TaskListItem } from "@/types/api";

/** The assignee filter words, as the list view sends them (PRD 11.9). */
export const ASSIGNEE_ME = "me";
export const ASSIGNEE_UNASSIGNED = "unassigned";

export interface TaskFilters {
  /** Title search, as typed. */
  q: string;
  /** `me`, `unassigned`, a user id, or `null` for All. */
  assignee: string | null;
  /** The current user's id, for `me`. */
  meId: ID | undefined;
}

/** True when a filter narrows the board. Blank search text does not. */
export function isFiltering({ q, assignee }: TaskFilters): boolean {
  return q.trim() !== "" || assignee !== null;
}

/**
 * Builds one predicate per filter change, so the search text is lowercased
 * once and not once per task (design decision 2).
 */
export function createTaskMatcher({
  q,
  assignee,
  meId,
}: TaskFilters): (task: TaskListItem) => boolean {
  const needle = q.trim().toLocaleLowerCase();
  const assigneeId = assignee === ASSIGNEE_ME ? meId : assignee;

  return (task) => {
    if (needle && !task.title.toLocaleLowerCase().includes(needle)) {
      return false;
    }
    if (assignee === null) return true;
    if (assignee === ASSIGNEE_UNASSIGNED) return task.assignedTo === null;
    // `me` before the current user loads matches nothing.
    return assigneeId !== undefined && task.assignedTo?.id === assigneeId;
  };
}

/** The tasks that pass both filters, in their order. */
export function filterTasks(
  tasks: TaskListItem[],
  filters: TaskFilters,
): TaskListItem[] {
  if (!isFiltering(filters)) return tasks;
  return tasks.filter(createTaskMatcher(filters));
}
