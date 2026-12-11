"use client";

import type {
  DraggableAttributes,
  DraggableSyntheticListeners,
} from "@dnd-kit/core";
import { memo } from "react";
import { UserAvatar } from "@/components/user-avatar";
import { preloadTaskDrawer } from "@/features/tasks/components/lazy-task-drawer";
import { TASK_CARD_ATTRIBUTE } from "@/features/tasks/drawer-opener";
import { cn } from "@/lib/utils";
import type { ID, TaskListItem } from "@/types/api";
import { CardMenu } from "./card-menu";
import { SubtaskProgress } from "./subtask-progress";

/** Fixed sizes, shared with the skeleton (PERF-30). */
export const TASK_CARD_CLASS = "min-h-19 rounded-lg px-3 py-2.5";

/** The card surface, shared by the card and the drag overlay. */
const CARD_SURFACE = "flex flex-col gap-2.5 border border-line bg-surface";

type TaskCardProps = {
  task: TaskListItem;
  /** For the card menu. */
  projectId: ID;
  /** Opens the task drawer. Stable, so the memo holds. */
  onOpen: (taskId: ID) => void;
  /** The task is open in the drawer: a 2 px `ink-muted` edge (design system 12.1). */
  selected?: boolean;
  /** A quick-add task the server has not created yet: inert, 60 % opacity. */
  pending?: boolean;
  /** The card is in the drag overlay: this one is the ghost slot. */
  dragging?: boolean;
  ref?: React.Ref<HTMLDivElement>;
  /** From `useDraggable`; dnd-kit keeps both stable between renders. */
  dragAttributes?: DraggableAttributes;
  dragListeners?: DraggableSyntheticListeners;
};

function isPlainClick(event: React.MouseEvent): boolean {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

/**
 * One task on the board (PRD 11.8, design decision 3). The title is a link to
 * `?task=<id>` stretched over the whole card: a plain click opens the drawer
 * in place, and a middle click or a modifier click opens the task in a new
 * tab. The card is the drag handle; a click without movement still opens it.
 * The "more" menu sits above the stretched link, so the two are separate tab
 * stops and nothing interactive is nested (`board-card-actions` decision 1).
 */
export const TaskCard = memo(function TaskCard({
  task,
  projectId,
  onOpen,
  selected = false,
  pending = false,
  dragging = false,
  ref,
  dragAttributes,
  dragListeners,
}: TaskCardProps) {
  return (
    <div
      ref={ref}
      data-selected={selected || undefined}
      data-pending={pending || undefined}
      data-dragging={dragging || undefined}
      // Preload the drawer code before the click (PERF-23). Touch has no
      // hover, so pointer down covers it.
      onPointerEnter={pending ? undefined : preloadTaskDrawer}
      onPointerDownCapture={pending ? undefined : preloadTaskDrawer}
      {...(pending ? undefined : dragListeners)}
      className={cn(
        CARD_SURFACE,
        TASK_CARD_CLASS,
        "group relative touch-manipulation select-none [-webkit-touch-callout:none]",
        "[transition:border-color_120ms_ease,transform_120ms_var(--ease-out)] hover:border-line-strong",
        "motion-reduce:active:scale-100 pointer-fine:active:scale-[0.98]",
        // The link's focus ring goes around the whole card.
        "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring",
        "data-selected:bg-[color-mix(in_oklab,var(--ink)_3%,var(--surface))] data-selected:shadow-[inset_2px_0_0_var(--ink-muted)]",
        "data-pending:pointer-events-none data-pending:opacity-60",
        // The ghost slot (design-system 12.1): same size, content hidden.
        "data-dragging:border-dashed data-dragging:border-line-strong data-dragging:bg-transparent data-dragging:shadow-none data-dragging:*:invisible",
      )}
    >
      <TaskCardContent
        task={task}
        title={
          <a
            href={pending ? undefined : `?task=${task.id}`}
            // A link is natively draggable; that would cancel the pointer drag.
            draggable={false}
            // The card stays a link. Only the drag instructions are added.
            aria-describedby={
              pending ? undefined : dragAttributes?.["aria-describedby"]
            }
            aria-busy={pending || undefined}
            aria-disabled={pending || undefined}
            aria-current={selected ? "true" : undefined}
            tabIndex={pending ? -1 : undefined}
            {...{ [TASK_CARD_ATTRIBUTE]: task.id }}
            onFocus={pending ? undefined : preloadTaskDrawer}
            onClick={(event) => {
              if (pending) {
                event.preventDefault();
                return;
              }
              if (!isPlainClick(event)) return;
              event.preventDefault();
              onOpen(task.id);
            }}
            className="outline-none after:absolute after:inset-0 after:rounded-lg after:content-['']"
          >
            {task.title}
          </a>
        }
      />
      {pending ? null : <CardMenu task={task} projectId={projectId} />}
    </div>
  );
});

/** The title and footer, shared by the card and the drag overlay. */
function TaskCardContent({
  task,
  title = task.title,
}: {
  task: TaskListItem;
  /** The card passes its link; the overlay shows plain text. */
  title?: React.ReactNode;
}) {
  const assignee = task.assignedTo;
  return (
    <>
      {/* 24 px on the right always, so the menu button never covers the
          title and nothing reflows when it shows. */}
      <p className="line-clamp-2 pr-6 text-body wrap-anywhere text-ink">
        {title}
      </p>
      <div className="mt-auto flex items-center gap-2">
        <SubtaskProgress count={task.subtaskCount} />
        <span className="sr-only">
          {assignee
            ? `Assigned to ${assignee.fullname?.trim() || assignee.username}`
            : "Unassigned"}
        </span>
        <UserAvatar user={assignee} size={24} className="ml-auto" />
      </div>
    </>
  );
}

/**
 * The card in the drag overlay (design decision 5): lifted with
 * `scale(1.02) rotate(1deg)` and `shadow-lift` in 120 ms. Reduced motion
 * keeps the shadow only. A keyboard pickup is not animated.
 */
export function TaskCardOverlay({
  task,
  animated,
}: {
  task: TaskListItem;
  animated: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        CARD_SURFACE,
        TASK_CARD_CLASS,
        "h-full w-full cursor-grabbing border-line-strong shadow-lift",
        "scale-[1.02] rotate-1 motion-reduce:scale-100 motion-reduce:rotate-0",
        animated &&
          // Tailwind's scale and rotate are the `scale` and `rotate`
          // properties, not `transform`.
          "[transition:scale_120ms_var(--ease-out),rotate_120ms_var(--ease-out),box-shadow_120ms_var(--ease-out)] starting:scale-100 starting:rotate-0 starting:shadow-none",
      )}
    >
      <TaskCardContent task={task} />
    </div>
  );
}
