import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Projects · Project Camp",
};

// Placeholder so the route guard and shell have an app route. The real list
// replaces it in `projects-list-create`.
export default function ProjectsPage() {
  return <PageHeader title="Projects" />;
}
