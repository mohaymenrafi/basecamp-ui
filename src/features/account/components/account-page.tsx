"use client";

import { useQuery } from "@tanstack/react-query";
import { DelayedSkeleton } from "@/components/feedback/delayed-skeleton";
import { QueryBoundary } from "@/components/feedback/query-boundary";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { meQueryOptions } from "@/features/auth/queries";
import { useHydrated } from "@/lib/use-hydrated";
import { ChangePasswordForm } from "./change-password-form";
import { ProfileSection } from "./profile-section";

/** The same 640 px column as project settings (design decision 2). */
const COLUMN = "flex max-w-160 flex-col gap-6 px-4 md:px-6 pb-6";

/** The user's own profile and password change (PRD 11.14). */
export function AccountPage() {
  const meQuery = useQuery(meQueryOptions);
  // The server has no user, so the first client render matches it.
  const hydrated = useHydrated();

  return (
    <>
      <PageHeader title="Account" />
      {!hydrated ? (
        <DelayedSkeleton>
          <AccountPageSkeleton />
        </DelayedSkeleton>
      ) : (
        <QueryBoundary
          query={meQuery}
          skeleton={<AccountPageSkeleton />}
          notFoundTitle="Account not found"
        >
          {(user) => (
            <div className={COLUMN}>
              <ProfileSection user={user} />
              <ChangePasswordForm username={user.username} />
            </div>
          )}
        </QueryBoundary>
      )}
    </>
  );
}

function AccountPageSkeleton() {
  return (
    <div className={COLUMN}>
      <Skeleton className="h-34 rounded-lg" />
      <Skeleton className="h-96 rounded-lg" />
    </div>
  );
}
