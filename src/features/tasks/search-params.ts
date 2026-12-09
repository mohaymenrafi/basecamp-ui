import { parseAsString } from "nuqs";

/**
 * `?task=<id>` opens the task drawer (PRD 9.1, 11.10). The board and the
 * list view share it, so a task link works on both.
 */
export const taskParam = parseAsString;

/**
 * The reserved `task` value for create mode (`?task=new`, design decision 1).
 * Task ids are hex ObjectIds, so no task has this id.
 */
export const NEW_TASK = "new";
