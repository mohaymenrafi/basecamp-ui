"use client";

import { useQuery } from "@tanstack/react-query";
import { memo } from "react";
import { boardTasksOptions } from "@/features/tasks/queries";
import { cn } from "@/lib/utils";
import type { ID, TaskStatus } from "@/types/api";
import { selectColumn } from "../columns";
import { Lane } from "./lane";
import { TASK_CARD_CLASS, TaskCard } from "./task-card";

type ColumnProps = {
  projectId: ID;
  status: TaskStatus;
  /** The project has no task at all: Backlog shows the empty slot. */
  emptyProject: boolean;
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
  onOpenTask,
}: ColumnProps) {
  const { data: tasks = [] } = useQuery({
    ...boardTasksOptions(projectId),
    select: selectColumn[status],
  });

  return (
    <Lane status={status} count={tasks.length}>
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onOpen={onOpenTask} />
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
    </Lane>
  );
});
