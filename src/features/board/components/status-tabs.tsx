"use client";

import { useDroppable } from "@dnd-kit/core";
import { Blaze } from "@/components/blaze";
import { cn } from "@/lib/utils";
import type { TaskStatus } from "@/types/api";
import { BOARD_STATUSES, STATUS_LABEL, type StatusCounts } from "../columns";
import type { DragData } from "./draggable-card";

/** The drop target id of a tab: `tab:<status>` (design decision 2). */
export const TAB_DROP_PREFIX = "tab:";

/** Short names, so four tabs fit a 375 px screen. The full name is the label. */
const SHORT_LABEL: Record<TaskStatus, string> = {
  backlog: "Backlog",
  todo: "To do",
  "in-progress": "Doing",
  done: "Done",
};

export function statusTabPanelId(status: TaskStatus): string {
  return `board-panel-${status}`;
}

function tabId(status: TaskStatus): string {
  return `board-tab-${status}`;
}

interface StatusTabsProps {
  active: TaskStatus;
  counts: StatusCounts | undefined;
  onChange: (status: TaskStatus) => void;
}

/**
 * The phone board's column switch (FR-BOARD-12): a segmented control on a
 * lane track with the status lamp, a short name and the count. Each tab is
 * also a drop target, so a long-pressed card dropped on it moves there.
 * Switching is instant, with no slide (a frequent action).
 */
export function StatusTabs({ active, counts, onChange }: StatusTabsProps) {
  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const index = BOARD_STATUSES.indexOf(active);
    const next =
      BOARD_STATUSES[
        (index + step + BOARD_STATUSES.length) % BOARD_STATUSES.length
      ];
    onChange(next);
    document.getElementById(tabId(next))?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Columns"
      onKeyDown={onKeyDown}
      className="flex shrink-0 gap-1 rounded-xl bg-lane p-1"
    >
      {BOARD_STATUSES.map((status) => (
        <StatusTab
          key={status}
          status={status}
          count={counts?.[status]}
          selected={status === active}
          onSelect={() => onChange(status)}
        />
      ))}
    </div>
  );
}

function StatusTab({
  status,
  count,
  selected,
  onSelect,
}: {
  status: TaskStatus;
  count: number | undefined;
  selected: boolean;
  onSelect: () => void;
}) {
  const { setNodeRef, isOver, active } = useDroppable({
    id: `${TAB_DROP_PREFIX}${status}`,
  });
  const from = (active?.data.current as DragData | undefined)?.task.status;
  const dropTarget = isOver && from !== status;

  return (
    <button
      ref={setNodeRef}
      id={tabId(status)}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={statusTabPanelId(status)}
      aria-label={`${STATUS_LABEL[status]}, ${count ?? 0} ${count === 1 ? "task" : "tasks"}`}
      tabIndex={selected ? 0 : -1}
      data-drop-target={dropTarget || undefined}
      onClick={onSelect}
      className={cn(
        "flex h-9 min-w-0 flex-auto items-center justify-center gap-1 rounded-lg px-1.5 text-small text-ink-muted pointer-coarse:h-10",
        "[transition:background-color_120ms_ease,box-shadow_120ms_ease]",
        "aria-selected:bg-raised aria-selected:text-ink aria-selected:shadow-key",
        "data-drop-target:bg-[color-mix(in_oklab,var(--primary)_7%,var(--lane))] data-drop-target:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_45%,transparent)]",
      )}
    >
      <Blaze status={status} size="sm" />
      <span className="truncate">{SHORT_LABEL[status]}</span>
      <span className="tabular-nums">{count ?? ""}</span>
    </button>
  );
}
