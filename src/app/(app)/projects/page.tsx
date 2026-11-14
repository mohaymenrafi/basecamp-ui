import type { Metadata } from "next";
import { ProjectListPage } from "@/features/projects/components/project-list-page";

export const metadata: Metadata = {
  title: "Projects · Project Camp",
};

export default function ProjectsPage() {
  return <ProjectListPage />;
}
