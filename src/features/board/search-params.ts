import { parseAsString, parseAsStringLiteral } from "nuqs";
import { taskParam } from "@/features/tasks/search-params";
import { BOARD_STATUSES } from "./columns";

/**
 * The board's URL state (PRD 9.1). `task` opens the task drawer. `q` and
 * `assignee` are the filters (FR-BOARD-07, FR-BOARD-08). The filters replace
 * the history entry, so typing does not fill the back button (design risks).
 */
export const boardSearchParams = {
  task: taskParam,
  /** Title search. An empty string is the default and leaves the URL. */
  q: parseAsString.withDefault("").withOptions({ history: "replace" }),
  /** `me`, `unassigned` or a member's user id. No param means All. */
  assignee: parseAsString.withOptions({ history: "replace" }),
};

/** The two filter params, for `useQueryStates`. */
export const boardFilterParams = {
  q: boardSearchParams.q,
  assignee: boardSearchParams.assignee,
};

/**
 * The column a phone shows (`responsive-layout` design decision 2). It
 * replaces the history entry, so switching tabs does not fill the back
 * button. An unknown value falls back to Backlog.
 */
export const boardColumnParam = parseAsStringLiteral(BOARD_STATUSES)
  .withDefault("backlog")
  .withOptions({ history: "replace" });
