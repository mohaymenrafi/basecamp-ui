import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsPage } from "@/features/projects/components/settings-page";

// The fallback until the project name is known; `SettingsPage` then sets
// "Settings · <Project> · Project Camp".
export const metadata: Metadata = {
  title: "Settings · Project Camp",
};

// The page reads `projectId` from the URL, which is unknown while the route
// prerenders, so it renders under Suspense (Cache Components).
export default function SettingsRoute() {
  return (
    <Suspense>
      <SettingsPage />
    </Suspense>
  );
}
