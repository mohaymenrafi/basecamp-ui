import type { ID, ProjectRole } from "@/types/api";

/** Every permission decision in the UI goes through `can()` (PRD 7.1 rule 6, 12.3). */
export type Action =
  | "project.view"
  | "project.update"
  | "project.delete"
  | "member.view"
  | "member.add"
  | "member.updateRole"
  | "member.remove"
  | "task.view"
  | "task.create"
  | "task.update"
  | "task.delete"
  | "subtask.view"
  | "subtask.create"
  | "subtask.update"
  | "subtask.delete"
  | "note.view"
  | "note.create"
  | "note.update"
  | "note.delete";

export interface PermissionContext {
  /** `member.add`: the new role. `member.updateRole`/`member.remove`: the target's current role. */
  targetRole?: ProjectRole;
  targetUserId?: ID;
  currentUserId?: ID;
}

const ALL = ["owner", "admin", "member"] as const;
const MANAGERS = ["owner", "admin"] as const;
const OWNER = ["owner"] as const;

/** The PRD 12.2 matrix, in one object. The backend makes the final decision. */
export const MATRIX: Record<Action, readonly ProjectRole[]> = {
  "project.view": ALL,
  "project.update": OWNER,
  "project.delete": OWNER,
  "member.view": ALL,
  "member.add": MANAGERS,
  "member.updateRole": MANAGERS,
  "member.remove": MANAGERS,
  "task.view": ALL,
  "task.create": ALL,
  "task.update": ALL,
  "task.delete": MANAGERS,
  "subtask.view": ALL,
  "subtask.create": ALL,
  "subtask.update": ALL,
  "subtask.delete": ALL,
  "note.view": ALL,
  "note.create": ALL,
  "note.update": ALL,
  "note.delete": MANAGERS,
};

/** The extra conditions in PRD 12.2: nobody adds, changes or removes an owner, or themselves. */
function meetsCondition(action: Action, ctx: PermissionContext): boolean {
  switch (action) {
    case "member.add":
      return ctx.targetRole !== "owner";
    case "member.updateRole":
    case "member.remove": {
      if (ctx.targetRole === "owner") return false;
      const isSelf =
        ctx.targetUserId !== undefined &&
        ctx.targetUserId === ctx.currentUserId;
      return !isSelf;
    }
    default:
      return true;
  }
}

/** Returns false for every action while the role is unknown. */
export function can(
  role: ProjectRole | undefined,
  action: Action,
  ctx: PermissionContext = {},
): boolean {
  if (!role) return false;
  return MATRIX[action].includes(role) && meetsCondition(action, ctx);
}
