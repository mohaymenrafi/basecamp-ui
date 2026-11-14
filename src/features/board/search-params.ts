import { parseAsString } from "nuqs";

/**
 * The board's URL state (PRD 9.1). `task` opens the task drawer. The filters
 * add `q` and `assignee` later.
 */
export const boardSearchParams = {
  task: parseAsString,
};
