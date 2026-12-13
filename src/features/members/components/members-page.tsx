"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { DelayedSkeleton } from "@/components/feedback/delayed-skeleton";
import { PROJECT_NOT_FOUND_TITLE } from "@/components/feedback/not-found-state";
import { QueryBoundary } from "@/components/feedback/query-boundary";
import { PAGE_STATE_CLASS } from "@/components/feedback/state-layout";
import { DocumentTitle } from "@/components/layout/document-title";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { meQueryOptions } from "@/features/auth/queries";
import { projectQueryOptions } from "@/features/projects/queries";
import { can } from "@/lib/permissions";
import { useHydrated } from "@/lib/use-hydrated";
import type { CurrentUser, ID } from "@/types/api";
import { membersOptions } from "../queries";
import { selectSortedMembers } from "../sort";
import { AddMemberDialog } from "./add-member-dialog";
import { MembersTable, MembersTableSkeleton } from "./members-table";
import { MembersViewerProvider } from "./members-viewer";
import { ActionsCell } from "./remove-member-button";
import { RoleCell } from "./role-select";

function selectUserId(user: CurrentUser): ID {
  return user.id;
}

/**
 * The members of a project (PRD 11.12). The project and members queries start
 * together, so there is no waterfall. A 403 on the project shows the not
 * found state (PRD 12.1 rule 5).
 */
export function MembersPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const projectQuery = useQuery(projectQueryOptions(projectId));
  const membersQuery = useQuery({
    ...membersOptions(projectId),
    select: selectSortedMembers,
  });
  const { data: currentUserId } = useQuery({
    ...meQueryOptions,
    select: selectUserId,
  });
  const hydrated = useHydrated();

  if (!hydrated) {
    // The markup the server sent while every query was pending.
    return (
      <DelayedSkeleton>
        <MembersPageSkeleton />
      </DelayedSkeleton>
    );
  }

  return (
    <QueryBoundary
      query={projectQuery}
      skeleton={<MembersPageSkeleton />}
      stateClassName={PAGE_STATE_CLASS}
      notFoundTitle={PROJECT_NOT_FOUND_TITLE}
      forbidden="not-found"
    >
      {(project) => (
        <>
          <DocumentTitle page="Members" project={project.name} />
          <PageHeader
            title="Members"
            actions={
              can(project.myRole, "member.add") ? (
                <AddMemberDialog projectId={projectId} />
              ) : null
            }
          />
          <div className="px-4 pb-6 md:px-6">
            <QueryBoundary
              query={membersQuery}
              skeleton={<MembersTableSkeleton />}
              notFoundTitle={PROJECT_NOT_FOUND_TITLE}
              forbidden="not-found"
            >
              {(members) => (
                <MembersViewerProvider
                  value={{
                    projectId,
                    projectName: project.name,
                    role: project.myRole,
                    currentUserId,
                  }}
                >
                  <MembersTable
                    members={members}
                    currentUserId={currentUserId}
                    RoleCell={RoleCell}
                    ActionsCell={ActionsCell}
                  />
                </MembersViewerProvider>
              )}
            </QueryBoundary>
          </div>
        </>
      )}
    </QueryBoundary>
  );
}

function MembersPageSkeleton() {
  return (
    <>
      <div className="flex min-h-14 items-center px-4 pt-5 pb-3 md:px-6">
        <Skeleton className="h-6 w-32" />
      </div>
      <div className="px-4 pb-6 md:px-6">
        <MembersTableSkeleton />
      </div>
    </>
  );
}
