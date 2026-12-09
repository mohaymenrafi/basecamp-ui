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
  onOpen: (taskId: ID) => void;
};

/**
 * A card that can be dragged (design decisions 1 and 2). It never moves: the
 * `DragOverlay` follows the pointer, and this card turns into the ghost slot
 * while it is dragged (PERF-25). A pending quick-add card cannot be dragged.
 */
export const DraggableTaskCard = memo(function DraggableTaskCard({
  task,
  onOpen,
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
      onOpen={onOpen}
      pending={pending}
      dragging={isDragging}
      dragAttributes={attributes}
      dragListeners={listeners}
    />
  );
});
