import { QueryObserver } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "./api-error";

const notify = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
  undo: vi.fn(),
}));
vi.mock("@/lib/notify", () => ({ notify }));

const { makeQueryClient, MUTATION_ERROR_COPY } = await import("./query-client");

const apiError = (status: number, code = "X") =>
  new ApiError({ status, code, message: "API message" });

beforeEach(() => vi.clearAllMocks());

/** Runs a query to completion and returns the number of attempts. */
async function attempts(fail: (attempt: number) => ApiError | null) {
  const queryClient = makeQueryClient();
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retryDelay: 0 },
  });
  let count = 0;
  const observer = new QueryObserver(queryClient, {
    queryKey: ["test"],
    queryFn: async () => {
      count += 1;
      const error = fail(count);
      if (error) throw error;
      return "data";
    },
  });
  const result = await new Promise<{ status: string; data: unknown }>(
    (resolve) => {
      const unsubscribe = observer.subscribe((r) => {
        if (r.status !== "pending" && r.fetchStatus === "idle") {
          unsubscribe();
          resolve(r);
        }
      });
    },
  );
  return { count, result };
}

describe("query retries", () => {
  it("does not retry a 404", async () => {
    const { count, result } = await attempts(() => apiError(404));
    expect(count).toBe(1);
    expect(result.status).toBe("error");
  });

  it("retries a 503 two times and then shows the data", async () => {
    const { count, result } = await attempts((n) =>
      n <= 2 ? apiError(503) : null,
    );
    expect(count).toBe(3);
    expect(result).toMatchObject({ status: "success", data: "data" });
  });

  it("retries network errors at most two times", async () => {
    const { count } = await attempts(() => apiError(0, "NETWORK_ERROR"));
    expect(count).toBe(3);
  });

  it("uses the PRD 14.1 cache defaults", () => {
    const queries = makeQueryClient().getDefaultOptions().queries;
    expect(queries).toMatchObject({
      staleTime: 30_000,
      gcTime: 300_000,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    });
  });
});

describe("mutation error toasts", () => {
  async function runFailingMutation(
    error: ApiError,
    meta?: { handlesErrors?: boolean; projectId?: string },
  ) {
    const queryClient = makeQueryClient();
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    await queryClient
      .getMutationCache()
      .build(queryClient, {
        mutationFn: () => Promise.reject(error),
        meta,
      })
      .execute(undefined)
      .catch(() => undefined);
    return { invalidate };
  }

  it("status 0 shows the network toast", async () => {
    await runFailingMutation(apiError(0, "NETWORK_ERROR"));
    expect(notify.error).toHaveBeenCalledWith(MUTATION_ERROR_COPY.network);
    expect(MUTATION_ERROR_COPY.network).toBe(
      "The server did not respond. Try again.",
    );
  });

  it("403 shows the permission toast and refetches the project", async () => {
    const { invalidate } = await runFailingMutation(
      apiError(403, "FORBIDDEN"),
      {
        projectId: "p1",
      },
    );
    expect(notify.error).toHaveBeenCalledWith(
      "You do not have permission to do this.",
    );
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["projects", "p1"] });
  });

  it("403 EMAIL_NOT_VERIFIED shows no permission toast", async () => {
    await runFailingMutation(apiError(403, "EMAIL_NOT_VERIFIED"));
    expect(notify.error).not.toHaveBeenCalled();
  });

  it("429 shows the rate limit toast", async () => {
    await runFailingMutation(apiError(429, "RATE_LIMITED"));
    expect(notify.error).toHaveBeenCalledWith(
      "Too many requests. Wait one minute and try again.",
    );
  });

  it("500 shows the generic toast", async () => {
    await runFailingMutation(apiError(500, "INTERNAL"));
    expect(notify.error).toHaveBeenCalledWith(
      "Something went wrong. Try again.",
    );
  });

  it("4xx form errors show no toast", async () => {
    await runFailingMutation(apiError(422, "VALIDATION_FAILED"));
    expect(notify.error).not.toHaveBeenCalled();
  });

  it("skips the toast when the mutation handles errors", async () => {
    await runFailingMutation(apiError(500, "INTERNAL"), {
      handlesErrors: true,
    });
    expect(notify.error).not.toHaveBeenCalled();
  });
});
