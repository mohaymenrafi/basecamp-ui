"use client";

import { useDraggable } from "@dnd-kit/core";
import { memo } from "react";
import { isPendingTask } from "@/features/tasks/cache";
import type { ID, TaskListItem } from "@/types/api";
import { TaskCard } from "./task-card";

/** What a dragged card carries, for the drop and the announcements. */
export interface DragData {
  task: TaskListItem;
}

type DraggableTaskCardProps = {
  task: TaskListItem;
  projectId: ID;
  onOpen: (taskId: ID) => void;
  /** The task is open in the drawer. */
  selected: boolean;
};

/**
 * A card that can be dragged (design decisions 1 and 2). It never moves: the
 * `DragOverlay` follows the pointer, and this card turns into the ghost slot
 * while it is dragged (PERF-25). A pending quick-add card cannot be dragged.
 */
export const DraggableTaskCard = memo(function DraggableTaskCard({
  task,
  projectId,
  onOpen,
  selected,
}: DraggableTaskCardProps) {
  const pending = isPendingTask(task);
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: task.id,
    data: { task } satisfies DragData,
    disabled: pending,
  });

  return (
    <TaskCard
      ref={setNodeRef}
      task={task}
      projectId={projectId}
      onOpen={onOpen}
      selected={selected}
      pending={pending}
      dragging={isDragging}
      dragAttributes={attributes}
      dragListeners={listeners}
    />
  );
});
