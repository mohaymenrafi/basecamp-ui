/**
 * Domain types under the PRD 7.4 names. Everything here comes from the
 * generated contract (`pnpm api:generate`); only `Page<T>` is a frontend shape.
 * Features import types from this module, never from `src/api/generated`.
 */
import type {
  ApiErrorResponse,
  MemberUser,
  Pagination,
  Project as GeneratedProject,
  ProjectListItem,
  ProjectMember,
  Subtask as GeneratedSubtask,
  Task,
  TaskDetailSubtask,
  User,
  UserRef,
} from "@/api/generated/types.gen";

/** 24-character hex ObjectId. */
export type ID = string;
/** Only list items carry the role in the generated types (PRD 7.4). */
export type ProjectRole = ProjectListItem["myRole"];
export type TaskStatus = Task["status"];
/** Show `url` if set. The frontend ignores `localPath`. */
export type Avatar = UserRef["avatar"];

/**
 * The generated `Project` has no role. `features/projects/api.ts` copies the
 * `role` from `GET /projects/:projectId` into `myRole`, so a detail has the same
 * shape as a list item (PRD 7.4, 12.1 rule 2).
 */
export type Project = GeneratedProject & { myRole: ProjectRole };

/** Generated name: `UserRef`. */
export type UserSummary = UserRef;
/** Generated name: `User`. */
export type CurrentUser = User;
/** Generated name: `ProjectMember`. `id` is the membership id; member URLs use `user.id`. */
export type Member = ProjectMember;
/** `UserSummary` with `email`, as used in `Member.user`. */
export type MemberUserSummary = MemberUser;
/**
 * `createdBy` is populated in subtask responses and a raw id inside
 * `TaskDetail.subtasks` (BE-27).
 */
export type Subtask = GeneratedSubtask | TaskDetailSubtask;

/** Error codes the API sends in `code` (PRD 13.2, BE-20). */
export type ApiErrorCode = ApiErrorResponse["code"];

export type {
  Note,
  NoteListItem,
  Pagination,
  ProjectListItem,
  SubtaskCount,
  Task,
  TaskDetail,
  TaskListItem,
} from "@/api/generated/types.gen";

/** Frontend shape for every paginated list (D-18). */
export interface Page<T> {
  items: T[];
  pagination: Pagination;
}
