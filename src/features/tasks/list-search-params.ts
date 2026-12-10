import { createParser, parseAsInteger, parseAsStringLiteral } from "nuqs";
import {
  ASSIGNEE_ME,
  ASSIGNEE_UNASSIGNED,
} from "@/features/board/filter-tasks";
import type { TaskStatus } from "@/types/api";
import { taskParam } from "./search-params";

export const LIST_STATUSES = [
  "backlog",
  "todo",
  "in-progress",
  "done",
] as const satisfies readonly TaskStatus[];

/** The sort options and their API values (FR-LIST-02). */
export const LIST_SORTS = [
  "-updatedAt",
  "-createdAt",
  "createdAt",
  "title",
] as const;
export type ListSort = (typeof LIST_SORTS)[number];

export const SORT_LABEL: Record<ListSort, string> = {
  "-updatedAt": "Last updated",
  "-createdAt": "Newest",
  createdAt: "Oldest",
  title: "Title A to Z",
};

export const LIST_PAGE_SIZE = 20;

const OBJECT_ID = /^[a-f0-9]{24}$/i;

/** `me`, `unassigned` or a 24-character hex user id; anything else is All. */
export const assigneeParser = createParser({
  parse: (value: string) =>
    value === ASSIGNEE_ME ||
    value === ASSIGNEE_UNASSIGNED ||
    OBJECT_ID.test(value)
      ? value
      : null,
  serialize: (value: string) => value,
});

/** Whole pages from 1 up; anything else is page 1. */
export const pageParser = createParser({
  parse: (value: string) => {
    const page = parseAsInteger.parse(value);
    return page !== null && page >= 1 ? page : null;
  },
  serialize: (value: number) => String(value),
});

/**
 * The list view's URL state (`task-list-view` design decision 1). An invalid
 * value parses to its default, so it never reaches the API, which answers
 * 422 to bad query values (FR-LIST-05). Every param replaces the history
 * entry except `page`, so Back steps through pages.
 */
export const listSearchParams = {
  task: taskParam,
  status: parseAsStringLiteral(LIST_STATUSES).withOptions({
    history: "replace",
  }),
  assignee: assigneeParser.withOptions({ history: "replace" }),
  sort: parseAsStringLiteral(LIST_SORTS)
    .withDefault("-updatedAt")
    .withOptions({ history: "replace" }),
  page: pageParser.withDefault(1),
};

export interface ListParams {
  status: TaskStatus | null;
  assignee: string | null;
  sort: ListSort;
  page: number;
}

/**
 * The API query for the list params. "Me" becomes the current user's id and
 * "Unassigned" stays as is; `sort` is always sent, because the API default
 * is `-createdAt`.
 */
export function toListQuery(
  { status, assignee, sort, page }: ListParams,
  meId: string | undefined,
) {
  const assignedTo = assignee === ASSIGNEE_ME ? meId : (assignee ?? undefined);
  return {
    page,
    limit: LIST_PAGE_SIZE,
    sort,
    ...(status ? { status } : {}),
    ...(assignedTo ? { assignedTo } : {}),
  };
}
