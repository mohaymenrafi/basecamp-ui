"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { DelayedSkeleton } from "@/components/feedback/delayed-skeleton";
import { ForbiddenState } from "@/components/feedback/forbidden-state";
import { PROJECT_NOT_FOUND_TITLE } from "@/components/feedback/not-found-state";
import { QueryBoundary } from "@/components/feedback/query-boundary";
import { PAGE_STATE_CLASS } from "@/components/feedback/state-layout";
import { DocumentTitle } from "@/components/layout/document-title";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { can } from "@/lib/permissions";
import { useHydrated } from "@/lib/use-hydrated";
import { projectQueryOptions } from "../queries";
import { DangerZone } from "./delete-project-dialog";
import { GeneralForm } from "./general-form";

/** A 640 px column, left-aligned, 24 px between sections (design decision 3). */
const COLUMN = "flex max-w-160 flex-col gap-6 px-4 md:px-6 pb-6";

/**
 * Project settings (PRD 11.13), for the owner only. Other members get the
 * forbidden state; a non-member gets the not found state (PRD 12.1 rule 5).
 */
export function SettingsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const projectQuery = useQuery(projectQueryOptions(projectId));
  const hydrated = useHydrated();

  if (!hydrated) {
    return (
      <DelayedSkeleton>
        <SettingsPageSkeleton />
      </DelayedSkeleton>
    );
  }

  return (
    <QueryBoundary
      query={projectQuery}
      skeleton={<SettingsPageSkeleton />}
      stateClassName={PAGE_STATE_CLASS}
      notFoundTitle={PROJECT_NOT_FOUND_TITLE}
      forbidden="not-found"
    >
      {(project) =>
        can(project.myRole, "project.update") ? (
          <>
            <DocumentTitle page="Settings" project={project.name} />
            <PageHeader title="Settings" />
            <div className={COLUMN}>
              {/* Keyed by id: another project's settings start fresh. */}
              <GeneralForm key={project.id} project={project} />
              <DangerZone project={project} />
            </div>
          </>
        ) : (
          <>
            <DocumentTitle page="Settings" project={project.name} />
            <ForbiddenState className={PAGE_STATE_CLASS} />
          </>
        )
      }
    </QueryBoundary>
  );
}

function SettingsPageSkeleton() {
  return (
    <>
      <div className="flex min-h-14 items-center px-4 pt-5 pb-3 md:px-6">
        <Skeleton className="h-6 w-32" />
      </div>
      <div className={COLUMN}>
        <Skeleton className="h-82 rounded-lg" />
        <Skeleton className="h-36 rounded-lg" />
      </div>
    </>
  );
}
