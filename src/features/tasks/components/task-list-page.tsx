"use client";

import { useQuery } from "@tanstack/react-query";
import { ListTodoIcon, PlusIcon, SearchXIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { useQueryState, useQueryStates } from "nuqs";
import { useEffect } from "react";
import { Blaze } from "@/components/blaze";
import { DelayedSkeleton } from "@/components/feedback/delayed-skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { PROJECT_NOT_FOUND_TITLE } from "@/components/feedback/not-found-state";
import { QueryBoundary } from "@/components/feedback/query-boundary";
import { DocumentTitle } from "@/components/layout/document-title";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/user-avatar";
import { meQueryOptions } from "@/features/auth/queries";
import { AssigneeSelect } from "@/features/board/components/assignee-filter";
import { ASSIGNEE_ME } from "@/features/board/filter-tasks";
import { STATUS_LABEL } from "@/features/board/columns";
import { membersOptions } from "@/features/members/queries";
import { projectQueryOptions } from "@/features/projects/queries";
import { formatRelative } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import type { CurrentUser, ID, TaskListItem, TaskStatus } from "@/types/api";
import {
  DRAWER_FOCUS_FALLBACK_ATTRIBUTE,
  TASK_CARD_ATTRIBUTE,
  useOpenTask,
} from "../drawer-opener";
import {
  LIST_SORTS,
  LIST_STATUSES,
  type ListParams,
  type ListSort,
  listSearchParams,
  SORT_LABEL,
  toListQuery,
} from "../list-search-params";
import { listTasksOptions } from "../queries";
import { NEW_TASK, taskParam } from "../search-params";
import { TaskDrawer } from "./task-drawer";
import { ViewSwitch } from "./view-switch";

/** Radix Select items cannot have an empty value, so All has a word. */
const ALL = "all";

/** The `Badge` lamp names for each status. */
const BADGE_STATUS = {
  backlog: "backlog",
  todo: "todo",
  "in-progress": "progress",
  done: "done",
} as const satisfies Record<TaskStatus, string>;

function selectUserId(user: CurrentUser): ID {
  return user.id;
}

/**
 * The list view of a project (PRD 11.9): all tasks, filtered, sorted and
 * paginated on the server, opening the same drawer as the board. The project
 * and the first page start together, so there is no waterfall.
 */
export function TaskListPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const projectQuery = useQuery(projectQueryOptions(projectId));
  // Started here for the assignee filter and the drawer (PRD 11.9).
  useQuery(membersOptions(projectId));
  const hydrated = useHydrated();

  if (!hydrated) {
    return (
      <DelayedSkeleton>
        <ListPageSkeleton />
      </DelayedSkeleton>
    );
  }

  return (
    <QueryBoundary
      query={projectQuery}
      skeleton={<ListPageSkeleton />}
      notFoundTitle={PROJECT_NOT_FOUND_TITLE}
      forbidden="not-found"
    >
      {(project) => (
        <>
          <DocumentTitle page="List" project={project.name} />
          <PageHeader
            title={project.name}
            switcher={<ViewSwitch projectId={projectId} current="list" />}
            actions={<NewTaskButton />}
          />
          <TaskList projectId={projectId} />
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
  );
}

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

function TaskList({ projectId }: { projectId: ID }) {
  const [params, setParams] = useQueryStates(listSearchParams);
  const { status, assignee, sort, page } = params;
  const listParams: ListParams = { status, assignee, sort, page };
  const { data: meId } = useQuery({
    ...meQueryOptions,
    select: selectUserId,
  });
  const listQuery = useQuery({
    ...listTasksOptions(projectId, listParams, toListQuery(listParams, meId)),
    // "Me" waits for the user id; without it the query would ask for all tasks.
    enabled: assignee !== ASSIGNEE_ME || meId !== undefined,
  });
  const openTask = useOpenTask();
  const filtering = status !== null || assignee !== null;
  const totalPages = listQuery.data?.pagination.totalPages ?? 0;
  const outOfRange =
    !listQuery.isPlaceholderData && totalPages >= 1 && page > totalPages;

  // A page beyond the last goes to the last page (FR-LIST-03).
  useEffect(() => {
    if (outOfRange)
      void setParams({ page: totalPages }, { history: "replace" });
  }, [outOfRange, totalPages, setParams]);

  // Filter and sort changes reset the page in the same URL update (FR-LIST-01).
  const setFilter = (change: Partial<Omit<ListParams, "page">>) =>
    void setParams({ ...change, page: null });

  return (
    <div className="flex flex-col gap-3 px-4 pb-6 md:px-6">
      <div
        role="search"
        aria-label="Filter tasks"
        className="flex flex-wrap items-center gap-2"
      >
        <StatusFilter
          value={status}
          onChange={(value) => setFilter({ status: value })}
        />
        <AssigneeSelect
          projectId={projectId}
          value={assignee}
          onChange={(value) => setFilter({ assignee: value })}
        />
        <SortSelect
          value={sort}
          onChange={(value) => setFilter({ sort: value })}
        />
      </div>
      <QueryBoundary
        query={listQuery}
        skeleton={<TaskTableSkeleton />}
        notFoundTitle={PROJECT_NOT_FOUND_TITLE}
        forbidden="not-found"
      >
        {(data) =>
          data.items.length === 0 && !outOfRange ? (
            filtering ? (
              <EmptyState
                icon={SearchXIcon}
                title="No tasks match the filters."
                action={
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() =>
                      void setParams({
                        status: null,
                        assignee: null,
                        page: null,
                      })
                    }
                  >
                    Clear filters
                  </Button>
                }
                className="pt-6"
              />
            ) : (
              <EmptyState
                icon={ListTodoIcon}
                title="No tasks yet"
                action={
                  <Button size="md" onClick={() => openTask(NEW_TASK)}>
                    <PlusIcon aria-hidden="true" />
                    New task
                  </Button>
                }
                className="pt-6"
              />
            )
          ) : (
            <>
              <TaskTable
                tasks={data.items}
                onOpenTask={openTask}
                // Dimmed with no transition while the next page loads.
                className={cn(listQuery.isPlaceholderData && "opacity-70")}
              />
              <Pagination
                pagination={data.pagination}
                disabled={listQuery.isPlaceholderData}
                onPageChange={(next) => void setParams({ page: next })}
                className="max-w-300"
              />
            </>
          )
        }
      </QueryBoundary>
    </div>
  );
}

function StatusFilter({
  value,
  onChange,
}: {
  value: TaskStatus | null;
  onChange: (value: TaskStatus | null) => void;
}) {
  const label = value ? STATUS_LABEL[value] : "All";
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(next) =>
        onChange(next === ALL ? null : (next as TaskStatus))
      }
    >
      <SelectTrigger
        size="md"
        aria-label={`Status: ${label}`}
        className={cn("w-auto min-w-32", value !== null && "bg-fill-selected")}
      >
        <SelectValue>Status: {label}</SelectValue>
      </SelectTrigger>
      <SelectContent align="start">
        <SelectItem value={ALL}>All</SelectItem>
        {LIST_STATUSES.map((status) => (
          <SelectItem key={status} value={status}>
            <span className="flex items-center gap-2">
              <Blaze status={status} size="sm" />
              {STATUS_LABEL[status]}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function SortSelect({
  value,
  onChange,
}: {
  value: ListSort;
  onChange: (value: ListSort) => void;
}) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as ListSort)}>
      <SelectTrigger
        size="md"
        aria-label={`Sort: ${SORT_LABEL[value]}`}
        className="w-auto min-w-40"
      >
        <SelectValue>Sort: {SORT_LABEL[value]}</SelectValue>
      </SelectTrigger>
      <SelectContent align="start">
        {LIST_SORTS.map((sort) => (
          <SelectItem key={sort} value={sort}>
            {SORT_LABEL[sort]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** The table frame: the members table style (design decision 4). */
const FRAME =
  "max-w-300 overflow-x-auto rounded-xl bg-raised shadow-card scrollbar-thin";
const TABLE = "w-full min-w-180 table-fixed border-collapse text-left";
const HEAD_CELL = "h-9 px-4 text-caption font-normal text-ink-muted";
const ROW =
  "relative h-12 border-b border-line last:border-b-0 [transition:background-color_120ms_ease] hover:bg-fill-hover";
const CELL = "px-4";

function Columns() {
  return (
    <colgroup>
      <col />
      <col className="w-36" />
      <col className="w-44" />
      <col className="w-24" />
      <col className="w-32" />
    </colgroup>
  );
}

function Head() {
  return (
    <thead>
      <tr className="border-b border-line">
        <th scope="col" className={HEAD_CELL}>
          Title
        </th>
        <th scope="col" className={HEAD_CELL}>
          Status
        </th>
        <th scope="col" className={HEAD_CELL}>
          Assignee
        </th>
        <th scope="col" className={HEAD_CELL}>
          Subtasks
        </th>
        <th scope="col" className={HEAD_CELL}>
          Updated
        </th>
      </tr>
    </thead>
  );
}

function TaskTable({
  tasks,
  onOpenTask,
  className,
}: {
  tasks: TaskListItem[];
  onOpenTask: (taskId: ID) => void;
  className?: string;
}) {
  const [openTaskId] = useQueryState("task", taskParam);
  return (
    <div className={cn(FRAME, className)}>
      <table className={TABLE}>
        <Columns />
        <Head />
        <tbody>
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              selected={task.id === openTaskId}
              onOpen={onOpenTask}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * A row. The title is a link stretched over the whole row, so a click
 * anywhere or Enter on the focused title opens the drawer (FR-LIST-01).
 */
function TaskRow({
  task,
  selected,
  onOpen,
}: {
  task: TaskListItem;
  selected: boolean;
  onOpen: (taskId: ID) => void;
}) {
  const { total, done } = task.subtaskCount;
  const assignee = task.assignedTo;
  return (
    <tr
      className={cn(ROW, selected && "bg-fill-selected hover:bg-fill-selected")}
    >
      <td className={CELL}>
        <a
          href={`?task=${task.id}`}
          {...{ [TASK_CARD_ATTRIBUTE]: task.id }}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            onOpen(task.id);
          }}
          className="block truncate rounded-sm text-body text-ink outline-offset-[-2px] after:absolute after:inset-0 after:content-['']"
        >
          {task.title}
        </a>
      </td>
      <td className={CELL}>
        <Badge variant="status" status={BADGE_STATUS[task.status]}>
          {STATUS_LABEL[task.status]}
        </Badge>
      </td>
      <td className={CELL}>
        <span className="flex min-w-0 items-center gap-2">
          <UserAvatar user={assignee} size={24} />
          <span
            className={cn(
              "truncate text-body",
              assignee ? "text-ink" : "text-ink-muted",
            )}
          >
            {assignee ? assignee.username : "Unassigned"}
          </span>
        </span>
      </td>
      <td className={cn(CELL, "text-small text-ink-muted tabular-nums")}>
        {total > 0 ? (
          <span aria-label={`${done} of ${total} subtasks done`}>
            {done}/{total}
          </span>
        ) : null}
      </td>
      <td className={cn(CELL, "text-small whitespace-nowrap text-ink-muted")}>
        <time dateTime={task.updatedAt}>{formatRelative(task.updatedAt)}</time>
      </td>
    </tr>
  );
}

/** Eight rows of the final 48 px height (design decision 4). */
function TaskTableSkeleton() {
  return (
    <div className={FRAME}>
      <table className={TABLE}>
        <Columns />
        <Head />
        <tbody>
          {Array.from({ length: 8 }, (_, index) => (
            <tr
              key={index}
              className="h-12 border-b border-line last:border-b-0"
            >
              <td className={CELL}>
                <Skeleton className="h-4 w-56" />
              </td>
              <td className={CELL}>
                <Skeleton className="h-5 w-20 rounded-full" />
              </td>
              <td className={CELL}>
                <Skeleton className="h-4 w-28" />
              </td>
              <td className={CELL}>
                <Skeleton className="h-4 w-8" />
              </td>
              <td className={CELL}>
                <Skeleton className="h-4 w-20" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ListPageSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="flex min-h-14 items-center px-4 pt-5 pb-3 md:px-6">
        <Skeleton className="h-6 w-48" />
      </div>
      <div className="flex flex-col gap-3 px-4 pb-6 md:px-6">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-32 pointer-coarse:h-10" />
          <Skeleton className="h-8 w-36 pointer-coarse:h-10" />
          <Skeleton className="h-8 w-40 pointer-coarse:h-10" />
        </div>
        <TaskTableSkeleton />
      </div>
    </div>
  );
}
