"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, use } from "react";
import type { ID } from "@/types/api";
import { type DrawerTask, taskDetailOptions } from "../queries";

export interface TaskDrawerContextValue {
  projectId: ID;
  taskId: ID;
  /** `can(role, "task.update")`. */
  canEdit: boolean;
}

export const TaskDrawerContext = createContext<TaskDrawerContextValue | null>(
  null,
);

export function useTaskDrawer(): TaskDrawerContextValue {
  const value = use(TaskDrawerContext);
  if (!value) throw new Error("A drawer part is outside <TaskDrawer>.");
  return value;
}

/**
 * One field's slice of the open task (design decision 3). Pass a stable,
 * module-level `select`, so typing in one field does not re-render another.
 */
export function useDrawerTask<T>(select: (task: DrawerTask) => T) {
  const { projectId, taskId } = useTaskDrawer();
  const queryClient = useQueryClient();
  return useQuery({
    ...taskDetailOptions(queryClient, projectId, taskId),
    select,
  });
}
