"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/user-avatar";
import { formatDate, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ID, NoteListItem } from "@/types/api";

/** Each row link carries its note id, so focus can go back to it. */
export const NOTE_ROW_ATTRIBUTE = "data-note-id";

/** The task table frame, so notes read like the list view (design decision 6). */
const FRAME = "max-w-300 overflow-hidden rounded-xl bg-raised shadow-card";
const ROW =
  "relative flex h-16 flex-col justify-center gap-1 border-b border-line px-4 last:border-b-0 [transition:background-color_120ms_ease] hover:bg-fill-hover";

/**
 * The note rows (PRD 11.17): title and "<user> · Updated <time>". The list
 * API sends no `content`, so there is no preview, and every row has the same
 * height.
 */
export function NoteList({
  notes,
  selectedId,
  onOpen,
  className,
}: {
  notes: NoteListItem[];
  selectedId: ID | null;
  onOpen: (noteId: ID) => void;
  className?: string;
}) {
  return (
    <ul aria-label="Notes" className={cn(FRAME, className)}>
      {notes.map((note) => (
        <NoteRow
          key={note.id}
          note={note}
          selected={note.id === selectedId}
          onOpen={onOpen}
        />
      ))}
    </ul>
  );
}

/**
 * A row. The title is a link stretched over the row, so a click anywhere or
 * Enter on the focused title opens the sheet; a modified click opens a tab.
 */
function NoteRow({
  note,
  selected,
  onOpen,
}: {
  note: NoteListItem;
  selected: boolean;
  onOpen: (noteId: ID) => void;
}) {
  return (
    <li
      className={cn(ROW, selected && "bg-fill-selected hover:bg-fill-selected")}
    >
      <a
        href={`?note=${note.id}`}
        {...{ [NOTE_ROW_ATTRIBUTE]: note.id }}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          onOpen(note.id);
        }}
        className="block truncate rounded-sm text-body font-semibold text-ink outline-offset-[-2px] after:absolute after:inset-0 after:content-['']"
      >
        {note.title}
      </a>
      <p className="flex min-w-0 items-center gap-1.5 text-small text-ink-muted">
        <UserAvatar user={note.createdBy} size={20} />
        <span className="truncate">
          {note.createdBy.username} · Updated{" "}
          <time dateTime={note.updatedAt} title={formatDate(note.updatedAt)}>
            {formatRelative(note.updatedAt)}
          </time>
        </span>
      </p>
    </li>
  );
}

/** Four rows at the real height (PERF-30). */
export function NoteListSkeleton() {
  return (
    <div aria-busy="true" className={FRAME}>
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className={cn(ROW, "hover:bg-transparent")}>
          <Skeleton className="h-4 w-64 max-w-full" />
          <div className="flex items-center gap-1.5">
            <Skeleton className="size-5 rounded-full" />
            <Skeleton className="h-3.5 w-40" />
          </div>
        </div>
      ))}
    </div>
  );
}
