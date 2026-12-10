import { z } from "zod";

export const NOTE_TITLE_MAX_LENGTH = 250;
export const NOTE_CONTENT_MAX_LENGTH = 5000;
/** The content counter shows after this length (PRD 11.17). */
export const NOTE_COUNTER_FROM = 4500;

/** Field messages (PRD 16.2). */
export const NOTE_MESSAGES = {
  title: `Use 1 to ${NOTE_TITLE_MAX_LENGTH} characters.`,
  content: `Use 1 to ${NOTE_CONTENT_MAX_LENGTH} characters.`,
} as const;

/** Create and edit a note (FR-NOTE-03, FR-NOTE-04). The limits match the API. */
export const noteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, NOTE_MESSAGES.title)
    .max(NOTE_TITLE_MAX_LENGTH, NOTE_MESSAGES.title),
  content: z
    .string()
    .trim()
    .min(1, NOTE_MESSAGES.content)
    .max(NOTE_CONTENT_MAX_LENGTH, NOTE_MESSAGES.content),
});

export type NoteValues = z.input<typeof noteSchema>;
export type NoteOutput = z.output<typeof noteSchema>;
