"use client";

import {
  type Announcements,
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  type DropAnimationFunction,
  KeyboardCode,
  type KeyboardCoordinateGetter,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  rectIntersection,
  type ScreenReaderInstructions,
  TouchSensor,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useState } from "react";
import { createPortal } from "react-dom";
import { useUpdateTask } from "@/features/tasks/mutations";
import type { ID, TaskListItem, TaskStatus } from "@/types/api";
import { BOARD_STATUSES, STATUS_LABEL } from "../columns";
import type { DragData } from "./draggable-card";
import { TAB_DROP_PREFIX } from "./status-tabs";
import { TaskCardOverlay } from "./task-card";

/** Marks the board area, the one element that auto-scrolls (decision 1). */
export const BOARD_SCROLL_ATTRIBUTE = "data-board-scroll";

function isStatus(id: UniqueIdentifier | undefined): id is TaskStatus {
  return BOARD_STATUSES.includes(id as TaskStatus);
}

/**
 * The status a drop target stands for: a lane id is the status itself, and a
 * phone status tab is `tab:<status>` (`responsive-layout` decision 2).
 */
function targetStatus(id: UniqueIdentifier | undefined): TaskStatus | null {
  const raw =
    typeof id === "string" && id.startsWith(TAB_DROP_PREFIX)
      ? id.slice(TAB_DROP_PREFIX.length)
      : id;
  return isStatus(raw) ? raw : null;
}

function dragTask(data: { current?: unknown } | undefined): TaskListItem {
  return (data?.current as DragData).task;
}

/**
 * The pointer decides the target; the keyboard has no pointer, so it uses
 * the overlay's rectangle (design decision 2). A pointer in the gap between
 * two lanes falls back to the rectangle too.
 */
const collisionDetection: CollisionDetection = (args) => {
  if (args.pointerCoordinates) {
    const collisions = pointerWithin(args);
    if (collisions.length > 0) return collisions;
  }
  return rectIntersection(args);
};

/**
 * Left and right arrows jump one lane, so two presses move a card two
 * columns (spec "Keyboard drag"). Up and down do nothing: a lane has no
 * order (FR-BOARD-05).
 */
const lastLane: { drag: Event | null; index: number } = {
  drag: null,
  index: -1,
};

const laneCoordinates: KeyboardCoordinateGetter = (
  event,
  { currentCoordinates, context },
) => {
  const step =
    event.code === KeyboardCode.Right
      ? 1
      : event.code === KeyboardCode.Left
        ? -1
        : 0;
  if (step === 0) return undefined;
  const { collisionRect, droppableRects, over } = context;
  if (!collisionRect) return undefined;

  const centerX = collisionRect.left + collisionRect.width / 2;
  // `over` updates only after a render, so two quick presses would both start
  // from the same lane. The lane chosen by the last press of this drag wins.
  let index =
    lastLane.drag === context.activatorEvent
      ? lastLane.index
      : isStatus(over?.id)
        ? BOARD_STATUSES.indexOf(over.id)
        : -1;
  if (index === -1) {
    index = BOARD_STATUSES.findIndex((status) => {
      const rect = droppableRects.get(status);
      return rect && centerX >= rect.left && centerX <= rect.right;
    });
  }
  const target = BOARD_STATUSES[index + step];
  const rect = target ? droppableRects.get(target) : undefined;
  if (!rect) return undefined;
  lastLane.drag = context.activatorEvent;
  lastLane.index = index + step;

  return {
    x: currentCoordinates.x + (rect.left + rect.width / 2 - centerX),
    y: currentCoordinates.y,
  };
};

/** Space picks up and drops; Enter still opens the card, a link. */
const keyboardCodes = {
  start: [KeyboardCode.Space],
  cancel: [KeyboardCode.Esc],
  end: [KeyboardCode.Space, KeyboardCode.Enter],
};

/** Design decision 6. */
const screenReaderInstructions: ScreenReaderInstructions = {
  draggable:
    "Press Space to pick up a task. Use the arrow keys to move it between columns. Press Space to drop it, or Escape to cancel.",
};

const announcements: Announcements = {
  onDragStart: ({ active }) => `Picked up ${dragTask(active.data).title}.`,
  onDragOver: ({ active, over }) => {
    const status = targetStatus(over?.id);
    return status
      ? `${dragTask(active.data).title} is over ${STATUS_LABEL[status]}.`
      : undefined;
  },
  onDragEnd: ({ active, over }) => {
    const status = targetStatus(over?.id);
    return status
      ? `${dragTask(active.data).title} moved to ${STATUS_LABEL[status]}.`
      : "Move cancelled.";
  },
  onDragCancel: () => "Move cancelled.",
};

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

/**
 * Pointer drop: 180 ms `--ease-out` to where the card is now (design-system
 * 9.2). dnd-kit's default drop animation measures the card in the drop
 * commit, before the optimistic update re-renders its new column, so it flew
 * back to the old lane. This one waits two frames, then finds the card by id
 * (the moved card is a new element) and animates the overlay onto it.
 */
const pointerDropAnimation: DropAnimationFunction = async ({
  active,
  dragOverlay,
  draggableNodes,
  transform,
}) => {
  await nextFrame();
  await nextFrame();
  const card = draggableNodes.get(active.id)?.node.current ?? active.node;
  if (!card.isConnected) return;
  const target = card.getBoundingClientRect();
  // `dragOverlay.rect` measures the lifted (scaled) child; use the wrapper.
  const overlay = dragOverlay.node.getBoundingClientRect();
  const from = `translate3d(${transform.x}px, ${transform.y}px, 0)`;
  const to = `translate3d(${transform.x + target.left - overlay.left}px, ${
    transform.y + target.top - overlay.top
  }px, 0)`;
  // The overlay stands in for the card until it lands.
  card.style.opacity = "0";
  const animation = dragOverlay.node.animate(
    [{ transform: from }, { transform: to }],
    {
      duration: 180,
      easing: "cubic-bezier(0.23, 1, 0.32, 1)",
      fill: "forwards",
    },
  );
  try {
    await animation.finished;
  } finally {
    card.style.opacity = "";
  }
};

interface ActiveDrag {
  task: TaskListItem;
  /** Keyboard drags and reduced motion are never animated. */
  animated: boolean;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type BoardDndProps = {
  projectId: ID;
  children: React.ReactNode;
};

/**
 * Drag and drop for the board (FR-BOARD-03 to FR-BOARD-05, FR-BOARD-10).
 * The overlay renders once, in a portal at the body, so no lane scroll area
 * can clip it. Only the board area scrolls during a drag, and only sideways.
 * The drag state lives here; `children` is the same element on every drag
 * render, so the lanes and cards do not re-render from it.
 */
export function BoardDnd({ projectId, children }: BoardDndProps) {
  const updateTask = useUpdateTask(projectId);
  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
  // Kept after the drop, so the drop animation knows how to run.
  const [animatedDrop, setAnimatedDrop] = useState(true);

  const sensors = useSensors(
    // Mouse and pen. Touch goes to the touch sensor, so a touch can still
    // scroll a lane; a mouse click without movement still opens the card.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: laneCoordinates,
      keyboardCodes,
    }),
  );

  const onDragStart = ({ active, activatorEvent }: DragStartEvent) => {
    const animated =
      !(activatorEvent instanceof KeyboardEvent) && !prefersReducedMotion();
    setActiveDrag({ task: dragTask(active.data), animated });
    setAnimatedDrop(animated);
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveDrag(null);
    const task = dragTask(active.data);
    const status = targetStatus(over?.id);
    // A drop on its own lane sends nothing: there is no order (FR-BOARD-05).
    if (!status || status === task.status) return;
    updateTask.mutate({ taskId: task.id, patch: { status } });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      autoScroll={{
        threshold: { x: 0.2, y: 0 },
        canScroll: (element) => element.hasAttribute(BOARD_SCROLL_ATTRIBUTE),
      }}
      accessibility={{ announcements, screenReaderInstructions }}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveDrag(null)}
    >
      {children}
      {createPortal(
        <DragOverlay dropAnimation={animatedDrop ? pointerDropAnimation : null}>
          {activeDrag ? (
            <TaskCardOverlay
              task={activeDrag.task}
              animated={activeDrag.animated}
            />
          ) : null}
        </DragOverlay>,
        document.body,
      )}
    </DndContext>
  );
}
