"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon, SearchXIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQueryState, useQueryStates } from "nuqs";
import { useDeferredValue, useMemo } from "react";
import { DelayedSkeleton } from "@/components/feedback/delayed-skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { PROJECT_NOT_FOUND_TITLE } from "@/components/feedback/not-found-state";
import { QueryBoundary } from "@/components/feedback/query-boundary";
import { DocumentTitle } from "@/components/layout/document-title";
import { PageHeader } from "@/components/layout/page-header";
import { Notice } from "@/components/notice";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { meQueryOptions } from "@/features/auth/queries";
import { membersOptions } from "@/features/members/queries";
import { projectQueryOptions } from "@/features/projects/queries";
import { BOARD_TASK_LIMIT } from "@/features/tasks/api";
import { TaskDrawer } from "@/features/tasks/components/task-drawer";
import { ViewSwitch } from "@/features/tasks/components/view-switch";
import {
  DRAWER_FOCUS_FALLBACK_ATTRIBUTE,
  useOpenTask,
} from "@/features/tasks/drawer-opener";
import { boardTasksOptions } from "@/features/tasks/queries";
import { NEW_TASK } from "@/features/tasks/search-params";
import { useHydrated } from "@/lib/use-hydrated";
import { MOBILE_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import type { CurrentUser, ID } from "@/types/api";
import {
  BOARD_STATUSES,
  type BoardSummary,
  selectBoardSummary,
  statusCountsSelector,
  visibleCountSelector,
} from "../columns";
import { isFiltering, type TaskFilters } from "../filter-tasks";
import { boardColumnParam, boardFilterParams } from "../search-params";
import { BOARD_SCROLL_ATTRIBUTE, BoardDnd } from "./board-dnd";
import { BoardFilters } from "./board-filters";
import { BoardSkeleton } from "./board-skeleton";
import { Column } from "./column";
import { LANE_GRID } from "./lane";
import { StatusTabs, statusTabPanelId } from "./status-tabs";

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
            <PageHeader
              title={project.name}
              switcher={<ViewSwitch projectId={projectId} current="board" />}
              actions={<NewTaskButton />}
            />
            <BoardFilters projectId={projectId} />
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
            <TaskDrawer projectId={projectId} role={project.myRole}>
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
    <div
      {...{ [BOARD_SCROLL_ATTRIBUTE]: "" }}
      className="flex min-h-0 flex-1 scrollbar-thin flex-col overflow-x-auto overflow-y-hidden px-4 pb-4 md:px-6 md:pb-6"
    >
      {children}
    </div>
  );
}

function selectUserId(user: CurrentUser): ID {
  return user.id;
}

function Board({
  projectId,
  summary,
}: {
  projectId: ID;
  summary: BoardSummary;
}) {
  const openTask = useOpenTask();

  // The search box updates `q` on every key press. The lanes filter on a
  // deferred copy, a low-priority render that typing interrupts (PERF-22).
  const [{ q, assignee }, setFilters] = useQueryStates(boardFilterParams);
  const deferredQ = useDeferredValue(q);
  const deferredAssignee = useDeferredValue(assignee);
  const stale = q !== deferredQ || assignee !== deferredAssignee;
  const { data: meId } = useQuery({
    ...meQueryOptions,
    select: selectUserId,
  });
  // One object per filter change, so the memoized columns skip the urgent
  // render and rebuild their selectors only in the deferred one.
  const filters = useMemo<TaskFilters>(
    () => ({ q: deferredQ, assignee: deferredAssignee, meId }),
    [deferredQ, deferredAssignee, meId],
  );
  const filtering = isFiltering(filters);
  const countSelect = useMemo(() => visibleCountSelector(filters), [filters]);
  const { data: visibleCount } = useQuery({
    ...boardTasksOptions(projectId),
    select: countSelect,
  });
  const noMatch = filtering && !summary.empty && visibleCount === 0;
  // Phones show one column behind status tabs (FR-BOARD-12).
  const mobile = useMediaQuery(MOBILE_QUERY);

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
      {noMatch ? (
        <EmptyState
          icon={SearchXIcon}
          title="No tasks match the filters."
          action={
            <Button
              variant="outline"
              size="md"
              onClick={() => void setFilters({ q: null, assignee: null })}
            >
              Clear filters
            </Button>
          }
          className={cn("pt-6", stale && "opacity-70")}
        />
      ) : (
        // Dimmed while the deferred filter catches up, with no transition:
        // it lasts a frame or two (design decision 4).
        <BoardDnd projectId={projectId}>
          {mobile ? (
            <PhoneBoard
              projectId={projectId}
              emptyProject={summary.empty}
              filters={filters}
              onOpenTask={openTask}
              stale={stale}
            />
          ) : (
            <div className={cn(LANE_GRID, stale && "opacity-70")}>
              {BOARD_STATUSES.map((status) => (
                <Column
                  key={status}
                  projectId={projectId}
                  status={status}
                  emptyProject={summary.empty}
                  filters={filters}
                  onOpenTask={openTask}
                />
              ))}
            </div>
          )}
        </BoardDnd>
      )}
    </div>
  );
}

/**
 * The board under 768 px (`responsive-layout` design decision 2): status tabs
 * with counts, then the selected column at full width. The `col` param keeps
 * the tab across reloads and shared links.
 */
function PhoneBoard({
  projectId,
  emptyProject,
  filters,
  onOpenTask,
  stale,
}: {
  projectId: ID;
  emptyProject: boolean;
  filters: TaskFilters;
  onOpenTask: (taskId: ID) => void;
  stale: boolean;
}) {
  const [active, setActive] = useQueryState("col", boardColumnParam);
  const countsSelect = useMemo(() => statusCountsSelector(filters), [filters]);
  const { data: counts } = useQuery({
    ...boardTasksOptions(projectId),
    select: countsSelect,
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <StatusTabs
        active={active}
        counts={counts}
        onChange={(status) => void setActive(status)}
      />
      <div
        role="tabpanel"
        id={statusTabPanelId(active)}
        aria-labelledby={`board-tab-${active}`}
        className={cn(
          "grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)]",
          stale && "opacity-70",
        )}
      >
        <Column
          key={active}
          projectId={projectId}
          status={active}
          emptyProject={emptyProject}
          filters={filters}
          onOpenTask={onOpenTask}
        />
      </div>
    </div>
  );
}

/**
 * Opens the drawer in create mode (FR-TASK-07). It also takes focus back
 * after a delete, when the task's card is gone.
 */
function NewTaskButton() {
  const openTask = useOpenTask();
  return (
    <Button
      size="md"
      onClick={() => openTask(NEW_TASK)}
      {...{ [DRAWER_FOCUS_FALLBACK_ATTRIBUTE]: "" }}
    >
      <PlusIcon aria-hidden="true" />
      New task
    </Button>
  );
}

/** The header and the lanes, while the project loads. */
function BoardPageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-14 items-center px-4 pt-5 pb-3 md:px-6">
        <Skeleton className="h-6 w-48" />
      </div>
      <div className="flex items-center gap-2 px-4 pb-3 md:px-6">
        <Skeleton className="h-8 w-60 pointer-coarse:h-10" />
        <Skeleton className="h-8 w-36 pointer-coarse:h-10" />
      </div>
      <BoardArea>
        <BoardSkeleton />
      </BoardArea>
    </div>
  );
}
