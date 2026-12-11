import { UsersIcon } from "lucide-react";
import Link from "next/link";
import { Blaze } from "@/components/blaze";
import { Badge } from "@/components/ui/badge";
import { usePrefetchBoard } from "@/features/board/prefetch";
import { formatRelative } from "@/lib/format";
import { identityFor } from "@/lib/identity";
import { cn } from "@/lib/utils";
import type { ProjectListItem, ProjectRole } from "@/types/api";
import { projectBoardPath } from "../mutations";

const ROLE_LABEL: Record<ProjectRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
};

export function memberCountLabel(count: number): string {
  return count === 1 ? "1 member" : `${count} members`;
}

/** Fixed height, so the skeleton and ghost cards match (PERF-30). */
export const PROJECT_CARD_HEIGHT = "h-34";

/**
 * One project in the grid (design decision 4). The whole card is one link
 * named by the project name; the other details describe it.
 */
export function ProjectCard({ project }: { project: ProjectListItem }) {
  // Hover or focus prefetches the board data (PERF-17).
  const prefetch = usePrefetchBoard(project.id);
  const nameId = `project-${project.id}-name`;
  const detailsId = `project-${project.id}-details`;

  return (
    <Link
      href={projectBoardPath(project.id)}
      aria-labelledby={nameId}
      aria-describedby={detailsId}
      onPointerEnter={prefetch}
      onFocus={prefetch}
      className={cn(
        "flex flex-col gap-1 rounded-2xl bg-raised p-4 shadow-card",
        PROJECT_CARD_HEIGHT,
        "[transition:box-shadow_160ms_ease,transform_120ms_var(--ease-out)] hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--ink)_10%,transparent),0_4px_12px_-4px_color-mix(in_oklab,var(--ink)_10%,transparent)]",
        "active:translate-y-px motion-reduce:active:translate-y-0",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <Blaze identity={identityFor(project.id)} />
        <h2
          id={nameId}
          className="min-w-0 truncate text-heading font-semibold text-ink"
        >
          {project.name}
        </h2>
      </div>
      <div id={detailsId} className="flex min-h-0 flex-1 flex-col">
        {project.description ? (
          <p className="line-clamp-2 text-body wrap-anywhere text-ink-muted">
            {project.description}
          </p>
        ) : null}
        <div className="mt-auto flex items-center gap-3 pt-2">
          <Badge variant={project.myRole === "owner" ? "owner" : "neutral"}>
            {ROLE_LABEL[project.myRole]}
          </Badge>
          <span className="flex shrink-0 items-center gap-1 text-caption whitespace-nowrap text-ink-muted tabular-nums">
            <UsersIcon aria-hidden="true" className="size-3.5" />
            {memberCountLabel(project.memberCount)}
          </span>
          <span className="ml-auto truncate text-caption text-ink-muted">
            Updated {formatRelative(project.updatedAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}
