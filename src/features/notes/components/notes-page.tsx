"use client";

import { useQuery } from "@tanstack/react-query";
import { NotebookPenIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { useQueryStates } from "nuqs";
import { useEffect } from "react";
import { DelayedSkeleton } from "@/components/feedback/delayed-skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { PROJECT_NOT_FOUND_TITLE } from "@/components/feedback/not-found-state";
import { QueryBoundary } from "@/components/feedback/query-boundary";
import { PAGE_STATE_CLASS } from "@/components/feedback/state-layout";
import { DocumentTitle } from "@/components/layout/document-title";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { projectQueryOptions } from "@/features/projects/queries";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import type { ID, ProjectRole } from "@/types/api";
import { notesListOptions } from "../queries";
import { notesSearchParams } from "../search-params";
import { NewNoteButton } from "./new-note-dialog";
import { NoteList, NoteListSkeleton } from "./note-list";
import { NOTES_FOCUS_FALLBACK_ATTRIBUTE, NoteSheet } from "./note-sheet";

/**
 * The notes of a project (PRD 11.17): a paginated list, newest first, with a
 * "New note" dialog and a sheet to read and edit a note. The project and the
 * first page start together, so there is no waterfall.
 */
export function NotesPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const projectQuery = useQuery(projectQueryOptions(projectId));
  const [{ page }] = useQueryStates(notesSearchParams);
  // Started here, next to the project query (no waterfall).
  useQuery(notesListOptions(projectId, page));
  const hydrated = useHydrated();

  if (!hydrated) {
    return (
      <DelayedSkeleton>
        <NotesPageSkeleton />
      </DelayedSkeleton>
    );
  }

  return (
    <QueryBoundary
      query={projectQuery}
      skeleton={<NotesPageSkeleton />}
      stateClassName={PAGE_STATE_CLASS}
      notFoundTitle={PROJECT_NOT_FOUND_TITLE}
      forbidden="not-found"
    >
      {(project) => (
        <>
          <DocumentTitle page="Notes" project={project.name} />
          <PageHeader
            title="Notes"
            actions={<NewNoteHeaderButton projectId={projectId} />}
          />
          <Notes projectId={projectId} role={project.myRole} />
        </>
      )}
    </QueryBoundary>
  );
}

function NewNoteHeaderButton({ projectId }: { projectId: ID }) {
  return (
    <span {...{ [NOTES_FOCUS_FALLBACK_ATTRIBUTE]: "" }} className="contents">
      <NewNoteButton projectId={projectId} />
    </span>
  );
}

function Notes({
  projectId,
  role,
}: {
  projectId: ID;
  role: ProjectRole | undefined;
}) {
  const [{ page, note }, setParams] = useQueryStates(notesSearchParams);
  const listQuery = useQuery(notesListOptions(projectId, page));
  const totalPages = listQuery.data?.pagination.totalPages ?? 0;
  const outOfRange =
    !listQuery.isPlaceholderData && totalPages >= 1 && page > totalPages;

  // A page beyond the last goes to the last page (FR-LIST-03 behavior).
  useEffect(() => {
    if (outOfRange)
      void setParams({ page: totalPages }, { history: "replace" });
  }, [outOfRange, totalPages, setParams]);

  return (
    <div className="flex flex-col gap-3 px-4 pb-6 md:px-6">
      <QueryBoundary
        query={listQuery}
        skeleton={<NoteListSkeleton />}
        notFoundTitle={PROJECT_NOT_FOUND_TITLE}
        forbidden="not-found"
      >
        {(data) =>
          data.items.length === 0 && !outOfRange ? (
            <EmptyState
              icon={NotebookPenIcon}
              title="No notes yet"
              description="Write down decisions, links, and meeting notes for your team."
              action={<NewNoteButton projectId={projectId} />}
              className="pt-6"
            />
          ) : (
            <>
              <NoteList
                notes={data.items}
                selectedId={note}
                onOpen={(noteId) =>
                  void setParams({ note: noteId }, { history: "push" })
                }
                // Dimmed with no transition while the next page loads.
                className={cn(listQuery.isPlaceholderData && "opacity-70")}
              />
              <Pagination
                pagination={data.pagination}
                disabled={listQuery.isPlaceholderData}
                onPageChange={(next) => void setParams({ page: next })}
                className="max-w-300"
              />
            </>
          )
        }
      </QueryBoundary>
      <NoteSheet projectId={projectId} role={role} />
    </div>
  );
}

function NotesPageSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="flex min-h-14 shrink-0 items-center px-4 pt-5 pb-3 md:px-6">
        <Skeleton className="h-6 w-24" />
      </div>
      <div className="flex flex-col gap-3 px-4 pb-6 md:px-6">
        <NoteListSkeleton />
      </div>
    </div>
  );
}
