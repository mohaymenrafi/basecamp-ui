import type { CurrentUser, Pagination, ProjectListItem } from "@/types/api";

/** Test-only base URL; matches `NEXT_PUBLIC_API_URL` in vitest.config.ts. */
export const API = "http://localhost:8000/api/v1";

export const alice: CurrentUser = {
  id: "64b000000000000000000001",
  username: "alice",
  email: "alice@example.com",
  fullname: "Alice Moreno",
  avatar: {},
  isEmailVerified: true,
  createdAt: "2026-11-01T09:00:00.000Z",
  updatedAt: "2026-11-01T09:00:00.000Z",
};

export const project: ProjectListItem = {
  id: "64b000000000000000000101",
  name: "Website relaunch",
  description: "",
  createdBy: {
    id: alice.id,
    username: alice.username,
    fullname: alice.fullname,
    avatar: {},
  },
  myRole: "owner",
  createdAt: "2026-11-02T09:00:00.000Z",
  updatedAt: "2026-11-02T09:00:00.000Z",
  memberCount: 3,
};

export function pagination(total: number): Pagination {
  return {
    page: 1,
    limit: 20,
    total,
    totalPages: total === 0 ? 0 : 1,
    hasNextPage: false,
    hasPrevPage: false,
  };
}

/** A success envelope (PRD 13.2). */
export function ok<T>(data: T, statusCode = 200) {
  return { statusCode, success: true, message: "Success", data };
}

/** An error envelope (PRD 13.2). */
export function fail(
  statusCode: number,
  code: string,
  message: string,
  errors: Array<string | { field: string; message: string }> = [],
) {
  return { statusCode, success: false, code, message, errors, data: null };
}
