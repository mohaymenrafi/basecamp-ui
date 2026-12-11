import type { Metadata } from "next";
import { Suspense } from "react";
import { NotesPage } from "@/features/notes/components/notes-page";

// The fallback until the project name is known; `NotesPage` then sets
// "Notes · <Project> · Project Camp".
export const metadata: Metadata = {
  title: "Notes · Project Camp",
};

// The page reads the URL (`projectId` and its params), which is unknown
// while the route prerenders, so it renders under Suspense.
export default function NotesRoute() {
  return (
    <Suspense>
      <NotesPage />
    </Suspense>
  );
}
