"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { SettingsSection } from "@/components/layout/settings-section";
import { Button } from "@/components/ui/button";
import {
  Field,
  FormError,
  PasswordInput,
} from "@/features/auth/components/form-parts";
import { applyServerErrors } from "@/lib/api-error";
import { showMutationError } from "@/lib/query-client";
import { useChangePassword } from "../mutations";
import {
  ACCOUNT_MESSAGES,
  type ChangePasswordValues,
  changePasswordErrorTarget,
  changePasswordSchema,
  EMPTY_CHANGE_PASSWORD,
} from "../schemas";

/** 360 px fields, full width on phones (design decision 2). */
const FIELD = "w-full sm:max-w-90";

/**
 * Change password (PRD 11.14, design decisions 1 and 2). The autocomplete
 * values let password managers fill the current password and save the new one.
 */
export function ChangePasswordForm({ username }: { username: string }) {
  const queryClient = useQueryClient();
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onTouched",
    defaultValues: EMPTY_CHANGE_PASSWORD,
  });
  const { errors } = form.formState;
  const changePassword = useChangePassword();

  const onSubmit = form.handleSubmit(({ oldPassword, newPassword }) => {
    changePassword.mutate(
      { oldPassword, newPassword },
      {
        onSuccess: () => form.reset(EMPTY_CHANGE_PASSWORD),
        onError: (error) => {
          switch (changePasswordErrorTarget(error)) {
            case "wrong-current":
              form.setError(
                "oldPassword",
                { type: "server", message: ACCOUNT_MESSAGES.wrongCurrent },
                { shouldFocus: true },
              );
              return;
            case "global":
              showMutationError(queryClient, error);
              return;
            case "form":
              applyServerErrors(form, error);
          }
        },
      },
    );
  });

  return (
    <SettingsSection
      title="Change password"
      description="Use 6 or more characters."
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        {/* Lets password managers link the new password to this account. */}
        <input
          type="text"
          name="username"
          autoComplete="username"
          hidden
          readOnly
          value={username}
        />
        <div className={FIELD}>
          <Field label="Current password" error={errors.oldPassword?.message}>
            {(control) => (
              <PasswordInput
                {...control}
                {...form.register("oldPassword")}
                size="md"
                autoComplete="current-password"
              />
            )}
          </Field>
        </div>
        <div className={FIELD}>
          <Field label="New password" error={errors.newPassword?.message}>
            {(control) => (
              <PasswordInput
                {...control}
                {...form.register("newPassword")}
                size="md"
                autoComplete="new-password"
              />
            )}
          </Field>
        </div>
        <div className={FIELD}>
          <Field
            label="Confirm new password"
            error={errors.confirmPassword?.message}
          >
            {(control) => (
              <PasswordInput
                {...control}
                {...form.register("confirmPassword")}
                size="md"
                autoComplete="new-password"
              />
            )}
          </Field>
        </div>
        <div>
          <FormError message={errors.root?.server?.message} />
          <Button type="submit" loading={changePassword.isPending}>
            Change password
          </Button>
        </div>
      </form>
    </SettingsSection>
  );
}
