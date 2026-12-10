import { z } from "zod";

/** Field messages (PRD 11.7). */
export const PROJECT_MESSAGES = {
  name: "Use 3 to 100 characters.",
  description: "Use 1000 characters or fewer.",
  duplicateName: "You already have a project with this name.",
} as const;

/** Create project (PRD 11.7). The limits match the API (BE-10). */
export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, PROJECT_MESSAGES.name)
    .max(100, PROJECT_MESSAGES.name),
  description: z.string().trim().max(1000, PROJECT_MESSAGES.description),
});

export type CreateProjectValues = z.input<typeof createProjectSchema>;
export type CreateProjectOutput = z.output<typeof createProjectSchema>;

/** Project settings (PRD 11.13): the same rules as create. */
export const updateProjectSchema = createProjectSchema;
