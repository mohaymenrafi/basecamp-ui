import { http, HttpResponse } from "msw/http";
import { alice, API, ok, pagination, project } from "./fixtures";

/** Default happy-path handlers. Tests override them with `server.use(...)`. */
export const handlers = [
  http.get(`${API}/users/me`, () => HttpResponse.json(ok(alice))),
  http.post(`${API}/users/refresh-token`, () =>
    HttpResponse.json(ok({ accessToken: "x", refreshToken: "y" })),
  ),
  http.get(`${API}/projects`, () =>
    HttpResponse.json(ok({ projects: [project], pagination: pagination(1) })),
  ),
];
