import { z } from "zod";
import { BOARD_STATUSES } from "@/features/board/columns";

/** The API limits (PRD 11.10 field limits). */
export const TITLE_MAX_LENGTH = 250;
export const DESCRIPTION_MAX_LENGTH = 5000;

/** Field messages (PRD 17.3). */
export const TASK_MESSAGES = {
  titleRequired: "Enter a title.",
  titleTooLong: "Use 250 characters or fewer.",
  descriptionTooLong: "Use 5000 characters or fewer.",
} as const;

export const taskTitleSchema = z
  .string()
  .trim()
  .min(1, TASK_MESSAGES.titleRequired)
  .max(TITLE_MAX_LENGTH, TASK_MESSAGES.titleTooLong);

/**
 * Create task (FR-TASK-07, design decision 2). The limits match the API:
 * title 1 to 250 characters after trimming, description at most 5000, and
 * `assignedTo` a member id or `null` for "Unassigned".
 */
export const createTaskSchema = z.object({
  title: taskTitleSchema,
  status: z.enum(BOARD_STATUSES),
  assignedTo: z.string().min(1).nullable(),
  description: z
    .string()
    .max(DESCRIPTION_MAX_LENGTH, TASK_MESSAGES.descriptionTooLong),
});

export type CreateTaskValues = z.input<typeof createTaskSchema>;
export type CreateTaskOutput = z.output<typeof createTaskSchema>;
