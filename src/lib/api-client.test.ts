import { http, HttpResponse } from "msw/http";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getCurrentUser,
  listProjects,
  listTasks,
  loginUser,
  updateTask,
} from "@/api/generated/sdk.gen";
import { onEmailNotVerified, onSessionEnded } from "@/lib/auth-events";
import { API, fail, ok, pagination, project } from "@/test/msw/fixtures";
import { server } from "@/test/msw/server";
import { ApiError } from "./api-error";
import {
  addTracingHeaders,
  setSocketIdProvider,
  TRACING_HEADERS_ENABLED,
  toPage,
  unwrap,
} from "./api-client";

const unauthorized = () =>
  HttpResponse.json(fail(401, "UNAUTHORIZED", "Unauthorized request"), {
    status: 401,
  });

/** Returns 401 for the first `times` calls, then 200 with the project list. */
function projectsExpiringOnce(times = 1) {
  let calls = 0;
  return http.get(`${API}/projects`, () => {
    calls += 1;
    return calls <= times
      ? unauthorized()
      : HttpResponse.json(
          ok({ projects: [project], pagination: pagination(1) }),
        );
  });
}

function countRefreshes(status = 200) {
  const counter = { count: 0 };
  server.use(
    http.post(`${API}/users/refresh-token`, async () => {
      counter.count += 1;
      // Keep the refresh in flight long enough for parallel 401s to join it.
      await new Promise((resolve) => setTimeout(resolve, 20));
      return status === 200
        ? HttpResponse.json(ok({}))
        : HttpResponse.json(fail(status, "UNAUTHORIZED", "Expired"), {
            status,
          });
    }),
  );
  return counter;
}

afterEach(() => setSocketIdProvider(() => undefined));

describe("credentials", () => {
  it("sends cookies and returns the envelope data", async () => {
    // MSW rebuilds the request and drops `credentials`, so read it from the
    // Request the client hands to fetch.
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const res = await getCurrentUser();
    const sent = fetchSpy.mock.calls[0][0] as Request;
    fetchSpy.mockRestore();

    expect(unwrap(res).username).toBe("alice");
    expect(sent.credentials).toBe("include");
    expect(sent.url).toBe(`${API}/users/me`);
  });

  it("sends JSON bodies with Content-Type application/json", async () => {
    let contentType: string | null = null;
    server.use(
      http.patch(`${API}/projects/:projectId/tasks/:taskId`, ({ request }) => {
        contentType = request.headers.get("content-type");
        return HttpResponse.json(ok({ task: {} }));
      }),
    );
    await updateTask({
      path: { projectId: project.id, taskId: "64b000000000000000000201" },
      body: { title: "A" },
    });
    expect(contentType).toBe("application/json");
  });
});

describe("session refresh", () => {
  it("refreshes once and retries the request after a 401", async () => {
    const refresh = countRefreshes();
    server.use(projectsExpiringOnce());

    const res = await listProjects();
    expect(unwrap(res).projects).toHaveLength(1);
    expect(refresh.count).toBe(1);
  });

  it("shares one refresh between three parallel 401s", async () => {
    const refresh = countRefreshes();
    server.use(projectsExpiringOnce(3));

    const results = await Promise.all([
      listProjects(),
      listProjects(),
      listProjects(),
    ]);
    expect(results.map((r) => unwrap(r).projects.length)).toEqual([1, 1, 1]);
    expect(refresh.count).toBe(1);
  });

  it("replays the request body on the retry", async () => {
    countRefreshes();
    let calls = 0;
    let lastBody: unknown;
    server.use(
      http.patch(
        `${API}/projects/:projectId/tasks/:taskId`,
        async ({ request }) => {
          calls += 1;
          lastBody = await request.json();
          return calls === 1
            ? unauthorized()
            : HttpResponse.json(ok({ task: { id: "t1" } }));
        },
      ),
    );

    await updateTask({
      path: { projectId: project.id, taskId: "64b000000000000000000201" },
      body: { title: "New title" },
    });
    expect(calls).toBe(2);
    expect(lastBody).toEqual({ title: "New title" });
  });

  it("does not refresh when login returns 401", async () => {
    const refresh = countRefreshes();
    server.use(http.post(`${API}/users/login`, unauthorized));

    await expect(
      loginUser({ body: { email: "alice@example.com", password: "wrong" } }),
    ).rejects.toMatchObject({ status: 401, code: "UNAUTHORIZED" });
    expect(refresh.count).toBe(0);
  });

  it("fails with UNAUTHORIZED and signals once when the refresh fails", async () => {
    countRefreshes(401);
    server.use(http.get(`${API}/projects`, unauthorized));
    const sessionEnded = vi.fn();
    const off = onSessionEnded(sessionEnded);

    const results = await Promise.allSettled([listProjects(), listProjects()]);
    off();

    for (const result of results) {
      expect(result.status).toBe("rejected");
      const reason = (result as PromiseRejectedResult).reason;
      expect(reason).toBeInstanceOf(ApiError);
      expect(reason).toMatchObject({ status: 401, code: "UNAUTHORIZED" });
    }
    expect(sessionEnded).toHaveBeenCalledTimes(1);
  });
});

describe("email not verified", () => {
  it("signals and still rejects for the caller", async () => {
    server.use(
      http.get(`${API}/projects`, () =>
        HttpResponse.json(
          fail(403, "EMAIL_NOT_VERIFIED", "Verify your email"),
          {
            status: 403,
          },
        ),
      ),
    );
    const listener = vi.fn();
    const off = onEmailNotVerified(listener);

    await expect(listProjects()).rejects.toMatchObject({
      status: 403,
      code: "EMAIL_NOT_VERIFIED",
    });
    off();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe("network errors", () => {
  it("rejects with status 0 and NETWORK_ERROR", async () => {
    server.use(http.get(`${API}/projects`, () => HttpResponse.error()));
    await expect(listProjects()).rejects.toMatchObject({
      status: 0,
      code: "NETWORK_ERROR",
    });
  });
});

describe("tracing headers", () => {
  it("is off until BE-15 ships", () => {
    expect(TRACING_HEADERS_ENABLED).toBe(false);
  });

  it("sends no tracing headers while the flag is off", async () => {
    setSocketIdProvider(() => "abc");
    const seen: Headers[] = [];
    server.use(
      http.patch(`${API}/projects/:projectId/tasks/:taskId`, ({ request }) => {
        seen.push(request.headers);
        return HttpResponse.json(ok({ task: {} }));
      }),
    );

    await updateTask({
      path: { projectId: project.id, taskId: "64b000000000000000000201" },
      body: { status: "done" },
    });
    expect(seen[0].has("x-request-id")).toBe(false);
    expect(seen[0].has("x-socket-id")).toBe(false);
  });

  it("with the flag on, adds a new request id and the socket id on mutations only", () => {
    setSocketIdProvider(() => "abc");
    const get = addTracingHeaders(new Request(`${API}/projects`), true);
    const patch = addTracingHeaders(
      new Request(`${API}/projects/1`, { method: "PATCH" }),
      true,
    );

    const getId = get.headers.get("X-Request-Id");
    expect(getId).toMatch(/^[0-9a-f-]{36}$/);
    expect(patch.headers.get("X-Request-Id")).not.toBe(getId);
    expect(get.headers.has("X-Socket-Id")).toBe(false);
    expect(patch.headers.get("X-Socket-Id")).toBe("abc");
  });

  it("with the flag on, omits the socket id when no socket is connected", () => {
    const patch = addTracingHeaders(
      new Request(`${API}/projects/1`, { method: "PATCH" }),
      true,
    );
    expect(patch.headers.has("X-Socket-Id")).toBe(false);
  });
});

describe("unwrap and toPage", () => {
  it("unwrap returns only the data field", () => {
    const envelope = { data: ok({ project }) };
    expect(unwrap(envelope)).toEqual({ project });
  });

  it("toPage renames the resource array to items and keeps pagination", async () => {
    const task = { id: "t1" };
    server.use(
      http.get(`${API}/projects/:projectId/tasks`, () =>
        HttpResponse.json(ok({ tasks: [task], pagination: pagination(1) })),
      ),
    );

    const res = await listTasks({ path: { projectId: project.id } });
    const page = toPage(unwrap(res), "tasks");
    expect(page).toEqual({ items: [task], pagination: pagination(1) });
  });
});
