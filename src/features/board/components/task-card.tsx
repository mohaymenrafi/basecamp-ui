"use client";

import { memo } from "react";
import { UserAvatar } from "@/components/user-avatar";
import { cn } from "@/lib/utils";
import type { ID, TaskListItem } from "@/types/api";

/** Fixed sizes, shared with the skeleton (PERF-30). */
export const TASK_CARD_CLASS = "min-h-19 rounded-lg px-3 py-2.5";

type TaskCardProps = {
  task: TaskListItem;
  /** Opens the task drawer. Stable, so the memo holds. */
  onOpen: (taskId: ID) => void;
  /** The task open in the drawer (set by `task-drawer-edit`). */
  selected?: boolean;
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
 * One task on the board (PRD 11.8, design decision 3). The whole card is a
 * link to `?task=<id>`: a plain click opens the drawer in place, and a
 * middle click or a modifier click opens the task in a new tab.
 */
export const TaskCard = memo(function TaskCard({
  task,
  onOpen,
  selected = false,
}: TaskCardProps) {
  const assignee = task.assignedTo;

  return (
    <a
      href={`?task=${task.id}`}
      data-selected={selected || undefined}
      aria-current={selected ? "true" : undefined}
      onClick={(event) => {
        if (!isPlainClick(event)) return;
        event.preventDefault();
        onOpen(task.id);
      }}
      className={cn(
        "flex flex-col gap-2.5 border border-line bg-surface",
        TASK_CARD_CLASS,
        "[transition:border-color_120ms_ease,transform_120ms_var(--ease-out)] hover:border-line-strong",
        "motion-reduce:active:scale-100 pointer-fine:active:scale-[0.98]",
        "data-selected:bg-[color-mix(in_oklab,var(--ink)_3%,var(--surface))] data-selected:shadow-[inset_2px_0_0_var(--ink-muted)]",
      )}
    >
      <p className="line-clamp-2 text-body wrap-anywhere text-ink">
        {task.title}
      </p>
      <div className="mt-auto flex items-center gap-2">
        {/* Subtask progress goes here (`subtasks`). */}
        <span className="sr-only">
          {assignee
            ? `Assigned to ${assignee.fullname?.trim() || assignee.username}`
            : "Unassigned"}
        </span>
        <UserAvatar user={assignee} size={24} className="ml-auto" />
      </div>
    </a>
  );
});
