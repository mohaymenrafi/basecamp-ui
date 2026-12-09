"use client";

import { useDroppable } from "@dnd-kit/core";
import type { TaskStatus } from "@/types/api";
import type { DragData } from "./draggable-card";
import { Lane } from "./lane";

type DroppableLaneProps = {
  status: TaskStatus;
  count: number;
  footer: React.ReactNode;
  children: React.ReactNode;
};

/**
 * A lane that takes drops (design decision 1). The whole lane is the target,
 * because a lane has no order (FR-BOARD-05). Only this small component
 * re-renders when a drag enters or leaves; its children are the column's
 * elements, unchanged, so the cards do not re-render.
 */
export function DroppableLane({
  status,
  count,
  footer,
  children,
}: DroppableLaneProps) {
  const { setNodeRef, isOver, active } = useDroppable({ id: status });
  const from = (active?.data.current as DragData | undefined)?.task.status;

  return (
    <Lane
      ref={setNodeRef}
      status={status}
      count={count}
      // Dropping back on its own lane does nothing, so it shows no tint.
      dropTarget={isOver && from !== status}
      footer={footer}
    >
      {children}
    </Lane>
  );
}
