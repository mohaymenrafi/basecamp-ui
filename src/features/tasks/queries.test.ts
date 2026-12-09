import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Page, TaskDetail, TaskListItem } from "@/types/api";

const api = vi.hoisted(() => ({
  fetchBoardTasks: vi.fn(),
  fetchTaskDetail: vi.fn(),
}));
vi.mock("./api", () => api);

const { taskDetailOptions, taskKeys } = await import("./queries");

const PROJECT = "p1";
const user = { id: "u1", username: "rafi", avatar: {} };

const boardTask: TaskListItem = {
  id: "t1",
  projectId: PROJECT,
  title: "Fix login redirect",
  description: "",
  status: "todo",
  assignedTo: null,
  createdBy: user,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-02T00:00:00.000Z",
  subtaskCount: { total: 0, done: 0 },
};

const detail: TaskDetail = { ...boardTask, subtasks: [] };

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

function observe(queryClient: QueryClient, taskId: string) {
  return new QueryObserver(
    queryClient,
    taskDetailOptions(queryClient, PROJECT, taskId),
  );
}

beforeEach(() => vi.clearAllMocks());

describe("taskDetailOptions", () => {
  it("shows the board task at once, then fetches the detail one time", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(taskKeys.board(PROJECT), boardPage([boardTask]));
    api.fetchTaskDetail.mockResolvedValue(detail);

    const observer = observe(queryClient, "t1");
    // Before any subscription or fetch: the board fields are there.
    expect(observer.getCurrentResult().data).toEqual(boardTask);
    expect(observer.getCurrentResult().isPending).toBe(false);

    const unsubscribe = observer.subscribe(() => {});
    await vi.waitFor(() =>
      expect(observer.getCurrentResult().data?.subtasks).toEqual([]),
    );
    unsubscribe();

    expect(api.fetchTaskDetail).toHaveBeenCalledTimes(1);
    expect(api.fetchTaskDetail).toHaveBeenCalledWith(PROJECT, "t1");
  });

  it("is pending when the task is not on the board (a shared link)", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(taskKeys.board(PROJECT), boardPage([boardTask]));

    const observer = observe(queryClient, "other");
    expect(observer.getCurrentResult().data).toBeUndefined();
    expect(observer.getCurrentResult().isPending).toBe(true);
  });
});
