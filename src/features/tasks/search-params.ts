import { parseAsString } from "nuqs";

/**
 * `?task=<id>` opens the task drawer (PRD 9.1, 11.10). The board and the
 * list view share it, so a task link works on both.
 */
export const taskParam = parseAsString;
