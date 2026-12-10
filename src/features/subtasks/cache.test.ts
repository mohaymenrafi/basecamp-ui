import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { adjustSubtaskCount } from "@/features/tasks/cache";
import { type DrawerTask, taskKeys } from "@/features/tasks/queries";
import type { Page, Subtask, TaskListItem } from "@/types/api";
import {
  type CachedSubtask,
  insertSubtask,
  patchSubtask,
  removeSubtask,
  replaceSubtask,
  selectSubtasks,
  toCachedSubtask,
} from "./cache";

const PROJECT = "p1";
const TASK = "t1";
const user = { id: "u1", username: "rafi", avatar: {} };

function subtask(
  id: string,
  createdAt: string,
  isCompleted = false,
): CachedSubtask {
  return {
    id,
    taskId: TASK,
    projectId: PROJECT,
    title: `Subtask ${id}`,
    isCompleted,
    createdBy: "u1",
    createdAt,
    updatedAt: createdAt,
  };
}

const first = subtask("s1", "2026-12-01T00:00:00.000Z", true);
const second = subtask("s2", "2026-12-02T00:00:00.000Z");
const third = subtask("s3", "2026-12-03T00:00:00.000Z");

const boardTask: TaskListItem = {
  id: TASK,
  projectId: PROJECT,
  title: "Fix login redirect",
  description: "",
  status: "todo",
  assignedTo: null,
  createdBy: user,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
  subtaskCount: { total: 3, done: 1 },
};
const otherTask: TaskListItem = { ...boardTask, id: "t2" };

function setup(subtasks: CachedSubtask[] | null = [first, second, third]) {
  const queryClient = new QueryClient();
  queryClient.setQueryData<Page<TaskListItem>>(taskKeys.board(PROJECT), {
    items: [boardTask, otherTask],
    pagination: {
      total: 2,
      page: 1,
      limit: 100,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  } as Page<TaskListItem>);
  const detail: DrawerTask = { ...boardTask };
  if (subtasks) detail.subtasks = subtasks;
  queryClient.setQueryData(taskKeys.detail(PROJECT, TASK), detail);
  return queryClient;
}

function detail(queryClient: QueryClient) {
  return queryClient.getQueryData<DrawerTask>(taskKeys.detail(PROJECT, TASK));
}

function boardItems(queryClient: QueryClient) {
  return queryClient.getQueryData<Page<TaskListItem>>(taskKeys.board(PROJECT))
    ?.items;
}

function counts(queryClient: QueryClient) {
  return {
    board: boardItems(queryClient)?.[0]?.subtaskCount,
    detail: detail(queryClient)?.subtaskCount,
  };
}

function ids(queryClient: QueryClient) {
  return detail(queryClient)?.subtasks?.map((item) => item.id);
}

describe("adjustSubtaskCount", () => {
  it("moves the count on the board item and in the detail", () => {
    const queryClient = setup();
    adjustSubtaskCount(queryClient, PROJECT, TASK, 1, 1);
    expect(counts(queryClient)).toEqual({
      board: { total: 4, done: 2 },
      detail: { total: 4, done: 2 },
    });
    // Other tasks keep their reference.
    expect(boardItems(queryClient)?.[1]).toBe(otherTask);
  });

  it("never goes below 0 or lets done pass total", () => {
    const queryClient = setup();
    adjustSubtaskCount(queryClient, PROJECT, TASK, -5, -5);
    expect(counts(queryClient).board).toEqual({ total: 0, done: 0 });
    adjustSubtaskCount(queryClient, PROJECT, TASK, 1, 3);
    expect(counts(queryClient).detail).toEqual({ total: 1, done: 1 });
  });

  it("does nothing when the task is not cached", () => {
    const queryClient = new QueryClient();
    adjustSubtaskCount(queryClient, PROJECT, TASK, 1, 0);
    expect(detail(queryClient)).toBeUndefined();
  });
});

describe("insertSubtask", () => {
  it("adds a new subtask at the end and counts it", () => {
    const queryClient = setup();
    const added = subtask("s4", "2026-12-04T00:00:00.000Z", true);
    insertSubtask(queryClient, PROJECT, TASK, added);
    expect(ids(queryClient)).toEqual(["s1", "s2", "s3", "s4"]);
    expect(counts(queryClient)).toEqual({
      board: { total: 4, done: 2 },
      detail: { total: 4, done: 2 },
    });
  });

  it("puts a subtask back in its place by createdAt", () => {
    const queryClient = setup([first, third]);
    insertSubtask(queryClient, PROJECT, TASK, second);
    expect(ids(queryClient)).toEqual(["s1", "s2", "s3"]);
  });

  it("ignores an id that is in the list already", () => {
    const queryClient = setup();
    insertSubtask(queryClient, PROJECT, TASK, second);
    expect(ids(queryClient)).toEqual(["s1", "s2", "s3"]);
    expect(counts(queryClient).board).toEqual({ total: 3, done: 1 });
  });

  it("changes nothing before the detail has subtasks", () => {
    const queryClient = setup(null);
    insertSubtask(queryClient, PROJECT, TASK, second);
    expect(detail(queryClient)?.subtasks).toBeUndefined();
    expect(counts(queryClient).board).toEqual({ total: 3, done: 1 });
  });
});

describe("patchSubtask", () => {
  it("counts a completed subtask in both caches", () => {
    const queryClient = setup();
    patchSubtask(queryClient, PROJECT, TASK, "s2", { isCompleted: true });
    expect(detail(queryClient)?.subtasks?.[1]?.isCompleted).toBe(true);
    expect(counts(queryClient)).toEqual({
      board: { total: 3, done: 2 },
      detail: { total: 3, done: 2 },
    });
    // Other subtasks keep their reference.
    expect(detail(queryClient)?.subtasks?.[0]).toBe(first);
  });

  it("leaves the count alone for a rename", () => {
    const queryClient = setup();
    patchSubtask(queryClient, PROJECT, TASK, "s1", { title: "Deploy" });
    expect(detail(queryClient)?.subtasks?.[0]?.title).toBe("Deploy");
    expect(counts(queryClient).board).toEqual({ total: 3, done: 1 });
  });

  it("does nothing for an unknown id", () => {
    const queryClient = setup();
    const before = detail(queryClient);
    patchSubtask(queryClient, PROJECT, TASK, "nope", { isCompleted: true });
    expect(detail(queryClient)).toBe(before);
    expect(counts(queryClient).board).toEqual({ total: 3, done: 1 });
  });
});

describe("removeSubtask", () => {
  it("takes the subtask and its counts out", () => {
    const queryClient = setup();
    removeSubtask(queryClient, PROJECT, TASK, "s1");
    expect(ids(queryClient)).toEqual(["s2", "s3"]);
    expect(counts(queryClient)).toEqual({
      board: { total: 2, done: 0 },
      detail: { total: 2, done: 0 },
    });
  });

  it("then insertSubtask restores the list and the counts", () => {
    const queryClient = setup();
    removeSubtask(queryClient, PROJECT, TASK, "s1");
    insertSubtask(queryClient, PROJECT, TASK, first);
    expect(ids(queryClient)).toEqual(["s1", "s2", "s3"]);
    expect(counts(queryClient).board).toEqual({ total: 3, done: 1 });
  });
});

describe("replaceSubtask", () => {
  const server: Subtask = {
    ...subtask("s9", "2026-12-09T00:00:00.000Z", true),
    createdBy: user,
  };

  it("writes the server subtask over the temp one and keeps the id shape", () => {
    const queryClient = setup();
    const temp = subtask("temp-1", "2026-12-09T00:00:00.000Z", true);
    insertSubtask(queryClient, PROJECT, TASK, temp);
    replaceSubtask(queryClient, PROJECT, TASK, "temp-1", server);
    expect(ids(queryClient)).toEqual(["s1", "s2", "s3", "s9"]);
    expect(detail(queryClient)?.subtasks?.[3]?.createdBy).toBe("u1");
    expect(counts(queryClient).board).toEqual({ total: 4, done: 2 });
  });

  it("follows a completion state the server changed", () => {
    const queryClient = setup();
    const temp = subtask("temp-1", "2026-12-09T00:00:00.000Z", false);
    insertSubtask(queryClient, PROJECT, TASK, temp);
    replaceSubtask(queryClient, PROJECT, TASK, "temp-1", server);
    expect(counts(queryClient).detail).toEqual({ total: 4, done: 2 });
  });

  it("adds the server subtask when a refetch dropped the temp one", () => {
    const queryClient = setup();
    replaceSubtask(queryClient, PROJECT, TASK, "temp-gone", server);
    expect(ids(queryClient)).toEqual(["s1", "s2", "s3", "s9"]);
  });
});

describe("toCachedSubtask", () => {
  it("keeps an id createdBy as it is", () => {
    expect(toCachedSubtask(first)).toEqual(first);
  });
});

describe("selectSubtasks", () => {
  it("keeps a sorted list by reference", () => {
    const subtasks = [first, second, third];
    expect(selectSubtasks({ ...boardTask, subtasks })).toBe(subtasks);
  });

  it("sorts by createdAt, oldest first", () => {
    const result = selectSubtasks({
      ...boardTask,
      subtasks: [third, first, second],
    });
    expect(result?.map((item) => item.id)).toEqual(["s1", "s2", "s3"]);
  });

  it("is undefined before the detail arrives", () => {
    expect(selectSubtasks(boardTask)).toBeUndefined();
  });
});
