"use client";

import { useQueryState } from "nuqs";
import { useCallback } from "react";
import type { ID } from "@/types/api";
import { taskParam } from "./search-params";

/** Each card carries its task id, so focus can find it after a close. */
export const TASK_CARD_ATTRIBUTE = "data-task-id";

/**
 * Marks the element that takes focus after a close when neither the opener
 * nor the task's card is there any more, for example after a delete.
 */
export const DRAWER_FOCUS_FALLBACK_ATTRIBUTE = "data-drawer-focus-fallback";

/**
 * The element that opened the drawer. Cards are not Radix triggers, so the
 * drawer gives focus back by hand when it closes (design decision 1).
 */
let opener: HTMLElement | null = null;

/** The opener, once: the next close must not reuse a stale element. */
export function takeDrawerOpener(): HTMLElement | null {
  const element = opener;
  opener = null;
  return element;
}

/**
 * Opens a task in the drawer, or create mode with `NEW_TASK`, and remembers
 * the focused element. A new history entry, so Back closes the drawer
 * (design decision 1).
 */
export function useOpenTask(): (taskId: ID) => void {
  const [, setTask] = useQueryState("task", taskParam);
  return useCallback(
    (taskId: ID) => {
      const active = document.activeElement;
      opener =
        active instanceof HTMLElement && active !== document.body
          ? active
          : null;
      void setTask(taskId, { history: "push" });
    },
    [setTask],
  );
}
