import type { Route } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// `/projects` is added by `projects-list-create`; drop the cast after that.
const PROJECTS = "/projects" as Route;

export function GoToProjects() {
  return (
    <Button asChild variant="outline">
      <Link href={PROJECTS}>Go to projects</Link>
    </Button>
  );
}
