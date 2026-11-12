import { beforeEach, describe, expect, it, vi } from "vitest";

const toast = vi.hoisted(() =>
  Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
);
vi.mock("sonner", () => ({ toast }));

const { notify } = await import("./notify");

beforeEach(() => vi.clearAllMocks());

describe("notify", () => {
  it("closes success toasts after 3 s", () => {
    notify.success("Project created.");
    expect(toast.success).toHaveBeenCalledWith("Project created.", {
      duration: 3000,
    });
  });

  it("closes error toasts after 6 s", () => {
    notify.error("Something went wrong. Try again.");
    expect(toast.error).toHaveBeenCalledWith(
      "Something went wrong. Try again.",
      {
        duration: 6000,
      },
    );
  });

  it("keeps undo toasts for 5 s with an Undo action", () => {
    const onUndo = vi.fn();
    notify.undo("Task deleted.", onUndo);
    expect(toast).toHaveBeenCalledWith("Task deleted.", {
      duration: 5000,
      action: { label: "Undo", onClick: onUndo },
    });
  });
});
