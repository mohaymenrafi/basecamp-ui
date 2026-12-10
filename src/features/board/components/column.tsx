"use client";

import { useQuery } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { memo, useMemo } from "react";
import { boardTasksOptions } from "@/features/tasks/queries";
import { taskParam } from "@/features/tasks/search-params";
import { cn } from "@/lib/utils";
import type { ID, TaskStatus } from "@/types/api";
import { columnSelector } from "../columns";
import type { TaskFilters } from "../filter-tasks";
import { DraggableTaskCard } from "./draggable-card";
import { DroppableLane } from "./droppable-column";
import { QuickAdd } from "./quick-add";
import { TASK_CARD_CLASS } from "./task-card";

type ColumnProps = {
  projectId: ID;
  status: TaskStatus;
  /** The project has no task at all: Backlog shows the empty slot. */
  emptyProject: boolean;
  /** The deferred filters, memoized by the board. */
  filters: TaskFilters;
  onOpenTask: (taskId: ID) => void;
};

/**
 * One status column. It subscribes to its own slice of the board query, so a
 * change to one task re-renders only its column and card (design decision 2).
 */
export const Column = memo(function Column({
  projectId,
  status,
  emptyProject,
  filters,
  onOpenTask,
}: ColumnProps) {
  // A new selector only when a filter changes, so a task change still
  // re-renders only its own column (board-filters design decision 2).
  const select = useMemo(
    () => columnSelector(status, filters),
    [status, filters],
  );
  const { data: tasks = [] } = useQuery({
    ...boardTasksOptions(projectId),
    select,
  });
  // Opening a task re-renders the columns, but the memoized cards skip the
  // render unless their `selected` changes.
  const [openTaskId] = useQueryState("task", taskParam);

  return (
    <DroppableLane
      status={status}
      count={tasks.length}
      footer={<QuickAdd projectId={projectId} status={status} />}
    >
      {tasks.map((task) => (
        <DraggableTaskCard
          key={task.id}
          task={task}
          projectId={projectId}
          onOpen={onOpenTask}
          selected={task.id === openTaskId}
        />
      ))}
      {emptyProject && status === "backlog" ? (
        <p
          className={cn(
            "flex items-center border border-dashed border-line-strong text-small text-ink-muted",
            TASK_CARD_CLASS,
          )}
        >
          No tasks yet. Add the first task.
        </p>
      ) : null}
    </DroppableLane>
  );
});
