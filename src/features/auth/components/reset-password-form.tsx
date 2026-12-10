"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { CircleAlertIcon } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  SERVER_FORM_ERROR,
  applyServerErrors,
  isApiError,
} from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { resetPassword } from "../api";
import { AUTH_FORM_ERRORS } from "../form-errors";
import {
  resetPasswordSchema,
  type ResetPasswordOutput,
  type ResetPasswordValues,
} from "../schemas";
import { AuthCard } from "./auth-card";
import { Field, FormError, PasswordInput } from "./form-parts";

const SUCCESS_TOAST = "Your password changed. Log in with the new password.";

// The error view fades in over 150 ms (opacity only); reduced motion swaps it.
const FADE_IN =
  "animate-in fade-in duration-150 ease-(--ease-out) motion-reduce:animate-none";

const TITLE = "Set a new password";

/** The form without a token. It is the static shell while params resolve. */
export function ResetPasswordShell() {
  return <ResetPasswordCard token={null} />;
}

/** Reads the token from the URL (design decision 2). Render under `<Suspense>`. */
export function ResetPasswordForm() {
  const { token } = useParams<{ token: string }>();
  return <ResetPasswordCard token={token} />;
}

/**
 * Reset password (PRD 11.4). 200 goes to `/login` with a toast. 404 shows
 * the invalid link view with a link to request a new one.
 */
function ResetPasswordCard({ token }: { token: string | null }) {
  const router = useRouter();
  const form = useForm<ResetPasswordValues, unknown, ResetPasswordOutput>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onTouched",
    defaultValues: { password: "", confirmPassword: "" },
  });
  const { errors } = form.formState;

  const reset = useMutation({
    mutationFn: (newPassword: string) => {
      if (!token) throw new Error("The reset token is not ready.");
      return resetPassword(token, newPassword);
    },
    meta: { handlesErrors: true },
    onSuccess: () => {
      notify.success(SUCCESS_TOAST);
      router.replace("/login");
    },
    onError: (error) => {
      if (!isApiError(error) || error.status === 0) {
        form.setError(SERVER_FORM_ERROR, {
          type: "server",
          message: AUTH_FORM_ERRORS.network,
        });
      } else if (error.status === 422) {
        applyServerErrors(form, error);
      } else if (error.status !== 404) {
        form.setError(SERVER_FORM_ERROR, {
          type: "server",
          message: AUTH_FORM_ERRORS.server,
        });
      }
    },
  });

  if (isApiError(reset.error) && reset.error.status === 404) {
    return (
      <AuthCard
        key="invalid"
        title="This link is not valid or it expired."
        icon={
          <CircleAlertIcon aria-hidden="true" className="size-6 text-danger" />
        }
        footerLink={{ href: "/login", label: "Back to log in" }}
        contentClassName={FADE_IN}
      >
        <Button asChild size="lg" className="w-full">
          <Link href="/forgot-password">Send a new link</Link>
        </Button>
      </AuthCard>
    );
  }

  const onSubmit = form.handleSubmit(({ password }) => reset.mutate(password));

  return (
    <AuthCard
      title={TITLE}
      footerLink={{ href: "/login", label: "Back to log in" }}
    >
      <form noValidate onSubmit={onSubmit}>
        {/* Lets a password manager tie the new password to an account. */}
        <input
          type="text"
          name="username"
          autoComplete="username"
          hidden
          readOnly
        />
        <div className="flex flex-col gap-4">
          <Field label="New password" error={errors.password?.message}>
            {(control) => (
              <PasswordInput
                {...control}
                {...form.register("password")}
                autoComplete="new-password"
                autoFocus
              />
            )}
          </Field>
          <Field
            label="Confirm password"
            error={errors.confirmPassword?.message}
          >
            {(control) => (
              <PasswordInput
                {...control}
                {...form.register("confirmPassword")}
                autoComplete="new-password"
              />
            )}
          </Field>
        </div>
        <div className="mt-6">
          <FormError message={errors.root?.server?.message} />
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={reset.isPending || reset.isSuccess}
            disabled={!token}
          >
            Set new password
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
