import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects · Project Camp",
};

// Placeholder so the route guard has an app route to protect. The real list
// replaces it in `projects-list-create`.
export default function ProjectsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 p-6">
      <h1 className="text-display font-semibold text-ink">Projects</h1>
    </main>
  );
}
