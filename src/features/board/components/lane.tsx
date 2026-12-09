"use client";

import { useCallback, useEffect, useRef } from "react";
import { Blaze } from "@/components/blaze";
import { cn } from "@/lib/utils";
import type { TaskStatus } from "@/types/api";
import { STATUS_LABEL } from "../columns";

/** Lane grid shared by the board and its skeleton (design decision 5). */
export const LANE_GRID =
  "grid min-h-0 max-w-353 flex-1 grid-cols-[repeat(4,minmax(232px,1fr))] grid-rows-[minmax(0,1fr)] gap-3";

type LaneProps = {
  status: TaskStatus;
  /** The count, or nothing while loading. */
  count?: number;
  /** The drop target ref (`board-drag-quick-add`). */
  ref?: (element: HTMLElement | null) => void;
  /** A dragged card from another lane is over this one: show the drop tint. */
  dropTarget?: boolean;
  /** "+ Add task", after the card list and pinned when the list scrolls. */
  footer?: React.ReactNode;
  children: React.ReactNode;
};

/**
 * A lane well: the 32 px header, then a card list that scrolls on its own
 * (design decision 5). Soft edge shadows show when cards are hidden above or
 * below; two sentinels and one `IntersectionObserver` set `data-more-above`
 * and `data-more-below`, so there is no scroll listener.
 */
export function Lane({
  status,
  count,
  ref,
  dropTarget = false,
  footer,
  children,
}: LaneProps) {
  const laneRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const label = STATUS_LABEL[status];
  const setLaneRef = useCallback(
    (element: HTMLElement | null) => {
      laneRef.current = element;
      ref?.(element);
    },
    [ref],
  );

  useEffect(() => {
    const lane = laneRef.current;
    const list = listRef.current;
    const top = topRef.current;
    const bottom = bottomRef.current;
    if (!lane || !list || !top || !bottom) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const name =
            entry.target === top ? "data-more-above" : "data-more-below";
          lane.toggleAttribute(name, !entry.isIntersecting);
        }
      },
      { root: list },
    );
    observer.observe(top);
    observer.observe(bottom);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={setLaneRef}
      aria-label={label}
      data-drop-target={dropTarget || undefined}
      className={cn(
        "group/lane flex min-h-0 flex-col rounded-3xl bg-lane p-1",
        // The drop target (design decision 5): a 7 % primary tint and a 1 px
        // primary ring, with no layout change.
        "data-drop-target:bg-[color-mix(in_oklab,var(--primary)_7%,var(--lane))] data-drop-target:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_45%,transparent)]",
      )}
    >
      <h2 className="flex h-8 shrink-0 items-center gap-2 px-2 text-body">
        <Blaze status={status} />
        <span className="truncate font-semibold text-ink">{label}</span>
        <span className="min-w-6 text-ink-muted tabular-nums">{count}</span>
      </h2>
      <div className="relative flex min-h-0 flex-[0_1_auto] flex-col">
        <div
          ref={listRef}
          data-lane-list=""
          className="min-h-0 scrollbar-thin [scrollbar-gutter:stable] overflow-y-auto overscroll-contain p-1"
        >
          <div ref={topRef} aria-hidden="true" className="h-px" />
          <div className="flex flex-col gap-2">{children}</div>
          <div ref={bottomRef} aria-hidden="true" className="h-px" />
        </div>
        <EdgeShadow className="top-0 bg-linear-to-b group-data-more-above/lane:opacity-100" />
        <EdgeShadow className="bottom-0 bg-linear-to-t group-data-more-below/lane:opacity-100" />
      </div>
      {footer ? <div className="shrink-0 p-1 pt-0">{footer}</div> : null}
    </section>
  );
}

function EdgeShadow({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 h-2 from-ink/8 to-transparent opacity-0 transition-opacity duration-150",
        className,
      )}
    />
  );
}
