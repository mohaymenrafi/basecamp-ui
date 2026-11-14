import type { Route } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

/** `/projects/:projectId` goes to the board (PRD 9.1). */
export default function ProjectRoute({
  params,
}: PageProps<"/projects/[projectId]">) {
  // `params` is runtime data for a dynamic route, so it is read inside a
  // Suspense boundary (Cache Components).
  return (
    <Suspense>
      <RedirectToBoard params={params} />
    </Suspense>
  );
}

async function RedirectToBoard({
  params,
}: {
  params: PageProps<"/projects/[projectId]">["params"];
}): Promise<React.ReactNode> {
  const { projectId } = await params;
  redirect(`/projects/${projectId}/board` as Route);
}
