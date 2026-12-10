import { Badge } from "@/components/ui/badge";
import type { ProjectRole } from "@/types/api";

export const ROLE_LABEL: Record<ProjectRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
};

/** Owner uses the primary badge; Admin and Member the neutral one (design decision 4). */
export function RoleBadge({ role }: { role: ProjectRole }) {
  return (
    <Badge variant={role === "owner" ? "owner" : "neutral"}>
      {ROLE_LABEL[role]}
    </Badge>
  );
}
