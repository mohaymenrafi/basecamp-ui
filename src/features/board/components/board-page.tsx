"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";
import { useCallback } from "react";
import { DelayedSkeleton } from "@/components/feedback/delayed-skeleton";
import { PROJECT_NOT_FOUND_TITLE } from "@/components/feedback/not-found-state";
import { QueryBoundary } from "@/components/feedback/query-boundary";
import { DocumentTitle } from "@/components/layout/document-title";
import { PageHeader } from "@/components/layout/page-header";
import { Notice } from "@/components/notice";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { membersOptions } from "@/features/members/queries";
import { projectQueryOptions } from "@/features/projects/queries";
import { BOARD_TASK_LIMIT } from "@/features/tasks/api";
import { boardTasksOptions } from "@/features/tasks/queries";
import { useHydrated } from "@/lib/use-hydrated";
import type { ID } from "@/types/api";
import {
  BOARD_STATUSES,
  type BoardSummary,
  selectBoardSummary,
} from "../columns";
import { boardSearchParams } from "../search-params";
import { BoardSkeleton } from "./board-skeleton";
import { Column } from "./column";
import { LANE_GRID } from "./lane";

/** Fills the rest of a flex column. */
const FILL = "flex min-h-0 flex-1 flex-col";

/**
 * The Kanban board of a project (PRD 11.8). The project, tasks and members
 * queries start together at the top of this component, so there is no
 * waterfall (design decision 1).
 */
export function BoardPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const projectQuery = useQuery(projectQueryOptions(projectId));
  // Only the summary, so a card change does not re-render the board.
  const summaryQuery = useQuery({
    ...boardTasksOptions(projectId),
    select: selectBoardSummary,
  });
  // Started here for the avatars and the assignee filter (PRD 11.8).
  useQuery(membersOptions(projectId));
  const hydrated = useHydrated();

  if (!hydrated) {
    // The markup the server sent while every query was pending.
    return (
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <DelayedSkeleton className={FILL}>
          <BoardPageSkeleton />
        </DelayedSkeleton>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <QueryBoundary
        query={projectQuery}
        skeleton={<BoardPageSkeleton />}
        skeletonClassName={FILL}
        notFoundTitle={PROJECT_NOT_FOUND_TITLE}
        forbidden="not-found"
      >
        {(project) => (
          <>
            <DocumentTitle page="Board" project={project.name} />
            <PageHeader title={project.name} actions={<NewTaskButton />} />
            <BoardArea>
              <QueryBoundary
                query={summaryQuery}
                skeleton={<BoardSkeleton />}
                skeletonClassName={FILL}
                notFoundTitle={PROJECT_NOT_FOUND_TITLE}
                forbidden="not-found"
              >
                {(summary) => <Board projectId={projectId} summary={summary} />}
              </QueryBoundary>
            </BoardArea>
          </>
        )}
      </QueryBoundary>
    </div>
  );
}

/**
 * Fills the rest of the main column. It scrolls only sideways, below 1280 px;
 * the lanes scroll their own cards, and the page never scrolls.
 */
function BoardArea({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 scrollbar-thin flex-col overflow-x-auto overflow-y-hidden px-6 pb-6">
      {children}
    </div>
  );
}

function Board({
  projectId,
  summary,
}: {
  projectId: ID;
  summary: BoardSummary;
}) {
  const [, setTask] = useQueryState("task", boardSearchParams.task);
  const openTask = useCallback(
    (taskId: ID) => void setTask(taskId, { history: "push" }),
    [setTask],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {summary.total > BOARD_TASK_LIMIT ? (
        <Notice className="shrink-0">
          This board shows the 100 most recently updated tasks. Use the{" "}
          <Link
            href={`/projects/${projectId}/tasks` as Route}
            className="text-primary underline underline-offset-2"
          >
            list view
          </Link>{" "}
          to see all tasks.
        </Notice>
      ) : null}
      <div className={LANE_GRID}>
        {BOARD_STATUSES.map((status) => (
          <Column
            key={status}
            projectId={projectId}
            status={status}
            emptyProject={summary.empty}
            onOpenTask={openTask}
          />
        ))}
      </div>
    </div>
  );
}

/** Wired in `task-drawer-create-delete`. */
function NewTaskButton() {
  return (
    <Button size="md">
      <PlusIcon aria-hidden="true" />
      New task
    </Button>
  );
}

/** The header and the lanes, while the project loads. */
function BoardPageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-14 items-center px-6 pt-5 pb-3">
        <Skeleton className="h-6 w-48" />
      </div>
      <BoardArea>
        <BoardSkeleton />
      </BoardArea>
    </div>
  );
}
