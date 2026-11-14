import type { Metadata } from "next";
import { Suspense } from "react";
import { BoardPage } from "@/features/board/components/board-page";

// The fallback until the project name is known; `BoardPage` then sets
// "Board · <Project> · Project Camp".
export const metadata: Metadata = {
  title: "Board · Project Camp",
};

// The board reads the URL (`projectId`, `?task=`), which is unknown while the
// route prerenders, so it renders under Suspense (Cache Components).
export default function BoardRoute() {
  return (
    <Suspense>
      <BoardPage />
    </Suspense>
  );
}
