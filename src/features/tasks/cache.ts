import type { QueryClient } from "@tanstack/react-query";
import type {
  ID,
  Page,
  SubtaskCount,
  Task,
  TaskDetail,
  TaskListItem,
} from "@/types/api";
import { type DrawerTask, findBoardTask, taskKeys } from "./queries";

/**
 * Cache helpers for the board list, the list view pages and the task detail
 * (PRD 14.3, design decision 3). Each one changes only the task it names and
 * keeps every other item by reference, so structural sharing re-renders only
 * that task's column or row.
 */

type BoardPage = Page<TaskListItem>;

/** The prefix of a quick-add task that the server has not created yet. */
const TEMP_ID_PREFIX = "temp-";

export function tempTaskId(): ID {
  return `${TEMP_ID_PREFIX}${crypto.randomUUID()}`;
}

/** True for a quick-add card that waits for the server (design decision 4). */
export function isPendingTask(task: Pick<TaskListItem, "id">): boolean {
  return task.id.startsWith(TEMP_ID_PREFIX);
}

function updateBoard(
  queryClient: QueryClient,
  projectId: ID,
  update: (page: BoardPage) => BoardPage,
): void {
  queryClient.setQueryData<BoardPage>(taskKeys.board(projectId), (page) =>
    page ? update(page) : page,
  );
}

/**
 * Applies `update` to every cached list view page of the project, whatever
 * its filters (`task-list-view` design decision 3).
 */
function updateLists(
  queryClient: QueryClient,
  projectId: ID,
  update: (page: BoardPage) => BoardPage,
): void {
  queryClient.setQueriesData<BoardPage>(
    { queryKey: taskKeys.lists(projectId) },
    (page) => (page ? update(page) : page),
  );
}

/** The board and every list page: where a task item can be cached. */
function updateTaskPages(
  queryClient: QueryClient,
  projectId: ID,
  update: (page: BoardPage) => BoardPage,
): void {
  updateBoard(queryClient, projectId, update);
  updateLists(queryClient, projectId, update);
}


function mapTask(
  page: BoardPage,
  taskId: ID,
  map: (task: TaskListItem) => TaskListItem,
): BoardPage {
  let found = false;
  const items = page.items.map((task) => {
    if (task.id !== taskId) return task;
    found = true;
    return map(task);
  });
  return found ? { ...page, items } : page;
}

/**
 * The list item (from the board, or else a list page) and the detail of one
 * task, as cached now.
 */
export interface TaskSnapshot {
  board: TaskListItem | undefined;
  detail: TaskDetail | undefined;
}

export function getTaskSnapshot(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
): TaskSnapshot {
  return {
    board: findBoardTask(queryClient, projectId, taskId),
    detail: queryClient.getQueryData<TaskDetail>(
      taskKeys.detail(projectId, taskId),
    ),
  };
}

/**
 * Writes a snapshot back. Only that task changes, so a concurrent update of
 * another task is kept.
 */
export function restoreTaskSnapshot(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
  snapshot: TaskSnapshot,
): void {
  const { board, detail } = snapshot;
  if (board)
    updateTaskPages(queryClient, projectId, (page) =>
      mapTask(page, taskId, () => board),
    );
  if (detail) {
    queryClient.setQueryData<TaskDetail>(
      taskKeys.detail(projectId, taskId),
      detail,
    );
  }
}

/** Applies a partial change to the list items and the detail, if cached. */
export function patchTaskInCaches(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
  patch: Partial<Task>,
): void {
  updateTaskPages(queryClient, projectId, (page) =>
    mapTask(page, taskId, (task) => ({ ...task, ...patch })),
  );
  queryClient.setQueryData<TaskDetail>(
    taskKeys.detail(projectId, taskId),
    (detail) => (detail ? { ...detail, ...patch } : detail),
  );
}

/** Puts a task at the top of the board and counts it in the total. */
export function insertTask(
  queryClient: QueryClient,
  projectId: ID,
  task: TaskListItem,
): void {
  updateBoard(queryClient, projectId, (page) => ({
    items: [task, ...page.items],
    pagination: { ...page.pagination, total: page.pagination.total + 1 },
  }));
}

/**
 * Writes a server task over the cached one with the id `taskId` (a temp id
 * after a create). The server `Task` has no `subtaskCount` or `subtasks`, so
 * the cached item is spread first and keeps them (PRD 14.3).
 */
export function replaceTask(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
  serverTask: Task,
): void {
  updateTaskPages(queryClient, projectId, (page) =>
    mapTask(page, taskId, (task) => ({ ...task, ...serverTask })),
  );
  queryClient.setQueryData<TaskDetail>(
    taskKeys.detail(projectId, serverTask.id),
    (detail) => (detail ? { ...detail, ...serverTask } : detail),
  );
}

/** Takes a task off the board and the list pages, and out of their totals. */
export function removeTask(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
): void {
  updateTaskPages(queryClient, projectId, (page) => {
    const items = page.items.filter((task) => task.id !== taskId);
    if (items.length === page.items.length) return page;
    return {
      items,
      pagination: {
        ...page.pagination,
        total: Math.max(0, page.pagination.total - 1),
      },
    };
  });
}

/**
 * Adds a task made in the drawer (PRD 14.3, design decision 2). The create
 * response has no `subtaskCount`, so the board item gets a zero count. The
 * detail is seeded too, with no subtasks, so the drawer shows the new task
 * at once.
 */
export function insertCreatedTask(
  queryClient: QueryClient,
  projectId: ID,
  task: Task,
): void {
  const subtaskCount = { total: 0, done: 0 };
  insertTask(queryClient, projectId, { ...task, subtaskCount });
  queryClient.setQueryData<TaskDetail>(taskKeys.detail(projectId, task.id), {
    ...task,
    subtaskCount,
    subtasks: [],
  });
}

/**
 * Drops a task's detail from the cache once nothing reads it (design
 * decision 3). The closing drawer still observes the detail while it animates
 * out; removing the query under it would fetch the deleted task again and
 * show the 404 toast. With no observer, it goes at once.
 */
export function removeTaskDetail(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
): void {
  const queryCache = queryClient.getQueryCache();
  const query = queryCache.find({
    queryKey: taskKeys.detail(projectId, taskId),
    exact: true,
  });
  if (!query) return;
  if (query.getObserversCount() === 0) {
    queryCache.remove(query);
    return;
  }
  const unsubscribe = queryCache.subscribe((event) => {
    if (event.query !== query) return;
    if (event.type === "removed") {
      unsubscribe();
    } else if (
      event.type === "observerRemoved" &&
      query.getObserversCount() === 0
    ) {
      unsubscribe();
      queryCache.remove(query);
    }
  });
}

function shiftCount(
  count: SubtaskCount,
  deltaTotal: number,
  deltaDone: number,
): SubtaskCount {
  const total = Math.max(0, count.total + deltaTotal);
  return { total, done: Math.min(total, Math.max(0, count.done + deltaDone)) };
}

/**
 * Moves a task's `subtaskCount` by the given deltas on the board item and in
 * the detail, if cached (`subtasks` design decision 1). The card progress and
 * the drawer header then agree without a refetch. Counts never go below 0,
 * and `done` never goes above `total`.
 */
export function adjustSubtaskCount(
  queryClient: QueryClient,
  projectId: ID,
  taskId: ID,
  deltaTotal: number,
  deltaDone: number,
): void {
  if (deltaTotal === 0 && deltaDone === 0) return;
  updateTaskPages(queryClient, projectId, (page) =>
    mapTask(page, taskId, (task) => ({
      ...task,
      subtaskCount: shiftCount(task.subtaskCount, deltaTotal, deltaDone),
    })),
  );
  queryClient.setQueryData<DrawerTask>(
    taskKeys.detail(projectId, taskId),
    (detail) =>
      detail
        ? {
            ...detail,
            subtaskCount: shiftCount(
              detail.subtaskCount,
              deltaTotal,
              deltaDone,
            ),
          }
        : detail,
  );
}
