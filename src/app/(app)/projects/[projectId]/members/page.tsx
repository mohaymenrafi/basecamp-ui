import type { Metadata } from "next";
import { Suspense } from "react";
import { MembersPage } from "@/features/members/components/members-page";

// The fallback until the project name is known; `MembersPage` then sets
// "Members · <Project> · Project Camp".
export const metadata: Metadata = {
  title: "Members · Project Camp",
};

// The page reads `projectId` from the URL, which is unknown while the route
// prerenders, so it renders under Suspense (Cache Components).
export default function MembersRoute() {
  return (
    <Suspense>
      <MembersPage />
    </Suspense>
  );
}
