"use client";

import type { ID, ProjectRole } from "@/types/api";
import { TaskDrawer } from "./task-drawer";

/**
 * The full task drawer as the board and the list view show it. One module,
 * so `LazyTaskDrawer` can load it as one chunk (PERF-23).
 */
export function TaskDrawerPanel({
  projectId,
  role,
}: {
  projectId: ID;
  role: ProjectRole | undefined;
}) {
  return (
    <TaskDrawer projectId={projectId} role={role}>
      <TaskDrawer.Create />
      <TaskDrawer.View>
        <TaskDrawer.Header />
        <TaskDrawer.Body>
          <TaskDrawer.Title />
          <TaskDrawer.Fields />
          <TaskDrawer.Description />
          <TaskDrawer.Subtasks />
        </TaskDrawer.Body>
        <TaskDrawer.Footer>
          <TaskDrawer.Delete />
        </TaskDrawer.Footer>
      </TaskDrawer.View>
    </TaskDrawer>
  );
}
