import { createParser } from "nuqs";
import { pageParser } from "@/features/tasks/list-search-params";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

/** `?note=<id>` opens the note sheet; anything but an ObjectId is no note. */
export const noteParam = createParser({
  parse: (value: string) => (OBJECT_ID.test(value) ? value : null),
  serialize: (value: string) => value,
});

/**
 * The notes page's URL state (design decision 3). `page` pushes, so Back
 * steps through pages; an invalid value is page 1.
 */
export const notesSearchParams = {
  note: noteParam,
  page: pageParser.withDefault(1),
};
