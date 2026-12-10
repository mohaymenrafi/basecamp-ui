import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { Page, Task, TaskDetail, TaskListItem } from "@/types/api";
import {
  getTaskSnapshot,
  insertCreatedTask,
  patchTaskInCaches,
  removeTask,
  removeTaskDetail,
  restoreTaskSnapshot,
} from "./cache";
import { taskKeys } from "./queries";

const PROJECT = "p1";
const user = { id: "u1", username: "rafi", avatar: {} };

const serverTask: Task = {
  id: "t2",
  projectId: PROJECT,
  title: "Deploy API",
  description: "Ship it",
  status: "todo",
  assignedTo: user,
  createdBy: user,
  createdAt: "2026-12-10T00:00:00.000Z",
  updatedAt: "2026-12-10T00:00:00.000Z",
};

const existing: TaskListItem = {
  ...serverTask,
  id: "t1",
  title: "Fix login redirect",
  subtaskCount: { total: 2, done: 1 },
};

function boardPage(items: TaskListItem[]): Page<TaskListItem> {
  return {
    items,
    pagination: {
      total: items.length,
      page: 1,
      limit: 100,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  } as Page<TaskListItem>;
}

function board(queryClient: QueryClient) {
  return queryClient.getQueryData<Page<TaskListItem>>(taskKeys.board(PROJECT));
}

describe("insertCreatedTask", () => {
  it("puts the task on top with a zero subtask count and seeds the detail", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(taskKeys.board(PROJECT), boardPage([existing]));

    insertCreatedTask(queryClient, PROJECT, serverTask);

    const page = board(queryClient);
    expect(page?.items.map((task) => task.id)).toEqual(["t2", "t1"]);
    expect(page?.items[0]?.subtaskCount).toEqual({ total: 0, done: 0 });
    expect(page?.items[1]).toBe(existing);
    expect(page?.pagination.total).toBe(2);
    expect(
      queryClient.getQueryData<TaskDetail>(taskKeys.detail(PROJECT, "t2")),
    ).toEqual({
      ...serverTask,
      subtaskCount: { total: 0, done: 0 },
      subtasks: [],
    });
  });
});

describe("removeTaskDetail", () => {
  it("removes an unobserved detail at once", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(taskKeys.detail(PROJECT, "t1"), existing);

    removeTaskDetail(queryClient, PROJECT, "t1");

    expect(
      queryClient.getQueryCache().find({
        queryKey: taskKeys.detail(PROJECT, "t1"),
      }),
    ).toBeUndefined();
  });

  it("waits for the last observer to leave, and never refetches the deleted task", () => {
    const queryClient = new QueryClient();
    const queryFn = vi.fn();
    queryClient.setQueryData(taskKeys.detail(PROJECT, "t1"), existing);
    const observer = new QueryObserver(queryClient, {
      queryKey: taskKeys.detail(PROJECT, "t1"),
      queryFn,
      staleTime: Infinity,
    });
    const unsubscribe = observer.subscribe(() => {});

    removeTask(queryClient, PROJECT, "t1");
    removeTaskDetail(queryClient, PROJECT, "t1");
    // The closing drawer still reads the task.
    expect(observer.getCurrentResult().data).toBe(existing);

    unsubscribe();
    expect(
      queryClient.getQueryCache().find({
        queryKey: taskKeys.detail(PROJECT, "t1"),
      }),
    ).toBeUndefined();
    expect(queryFn).not.toHaveBeenCalled();
  });
});

describe("list view pages", () => {
  const listKey = (params: object) => [...taskKeys.lists(PROJECT), params];
  const other: TaskListItem = { ...existing, id: "t3", title: "Other" };

  function setup() {
    const queryClient = new QueryClient();
    queryClient.setQueryData(
      listKey({ page: 1 }),
      boardPage([existing, other]),
    );
    queryClient.setQueryData(
      listKey({ status: "todo", page: 1 }),
      boardPage([existing]),
    );
    return queryClient;
  }

  function list(queryClient: QueryClient, params: object) {
    return queryClient.getQueryData<Page<TaskListItem>>(listKey(params));
  }

  it("patches the task on every cached list page and keeps other rows by reference", () => {
    const queryClient = setup();
    const before = list(queryClient, { page: 1 });

    patchTaskInCaches(queryClient, PROJECT, "t1", { status: "done" });

    expect(list(queryClient, { page: 1 })?.items[0]?.status).toBe("done");
    expect(
      list(queryClient, { status: "todo", page: 1 })?.items[0]?.status,
    ).toBe("done");
    expect(list(queryClient, { page: 1 })?.items[1]).toBe(before?.items[1]);
  });

  it("removes the task from list pages and lowers their totals", () => {
    const queryClient = setup();

    removeTask(queryClient, PROJECT, "t1");

    expect(
      list(queryClient, { page: 1 })?.items.map((task) => task.id),
    ).toEqual(["t3"]);
    expect(list(queryClient, { page: 1 })?.pagination.total).toBe(1);
    expect(list(queryClient, { status: "todo", page: 1 })?.items).toEqual([]);
  });

  it("snapshots from a list page when the board is not loaded, and restores it", () => {
    const queryClient = setup();
    const snapshot = getTaskSnapshot(queryClient, PROJECT, "t1");
    expect(snapshot.board).toBe(existing);

    patchTaskInCaches(queryClient, PROJECT, "t1", { title: "Changed" });
    restoreTaskSnapshot(queryClient, PROJECT, "t1", snapshot);

    expect(list(queryClient, { page: 1 })?.items[0]).toStrictEqual(existing);
    expect(board(queryClient)).toBeUndefined();
  });
});
