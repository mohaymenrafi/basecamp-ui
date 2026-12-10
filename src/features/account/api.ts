import { changePassword as changePasswordRequest } from "@/api/generated/sdk.gen";
import { unwrap } from "@/lib/api-client";

export interface ChangePasswordInput {
  oldPassword: string;
  newPassword: string;
}

/** `POST /users/change-password` (PRD 16.2). A wrong current password is a 400. */
export async function changePassword(
  input: ChangePasswordInput,
): Promise<void> {
  unwrap(await changePasswordRequest({ body: input }));
}
