import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Board · Project Camp",
};

// Placeholder so that creating a project lands somewhere. `board-display`
// replaces it with the real board.
export default function BoardPage() {
  return <PageHeader title="Board" />;
}
