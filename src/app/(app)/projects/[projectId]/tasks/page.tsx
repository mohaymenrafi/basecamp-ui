import type { Metadata } from "next";
import { Suspense } from "react";
import { TaskListPage } from "@/features/tasks/components/task-list-page";

// The fallback until the project name is known; `TaskListPage` then sets
// "List · <Project> · Project Camp".
export const metadata: Metadata = {
  title: "List · Project Camp",
};

// The list reads the URL (`projectId` and its params), which is unknown
// while the route prerenders, so it renders under Suspense.
export default function TaskListRoute() {
  return (
    <Suspense>
      <TaskListPage />
    </Suspense>
  );
}
