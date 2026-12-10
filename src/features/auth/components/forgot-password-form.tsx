"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { MailCheckIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SERVER_FORM_ERROR,
  applyServerErrors,
  isApiError,
} from "@/lib/api-error";
import { forgotPassword } from "../api";
import { AUTH_FORM_ERRORS } from "../form-errors";
import {
  forgotPasswordSchema,
  type ForgotPasswordOutput,
  type ForgotPasswordValues,
} from "../schemas";
import { AuthCard } from "./auth-card";
import { Field, FormError } from "./form-parts";

const SENT_MESSAGE =
  "If an account uses this email, we sent a reset link. Check your inbox.";

// The sent view fades in over 150 ms (opacity only); reduced motion swaps it.
const FADE_IN =
  "animate-in fade-in duration-150 ease-(--ease-out) motion-reduce:animate-none";

/**
 * Forgot password (PRD 11.3). Every result except a network error or 422
 * shows the same message, so the page never tells whether an account exists
 * (design decision 1).
 */
export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const form = useForm<ForgotPasswordValues, unknown, ForgotPasswordOutput>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onTouched",
    defaultValues: { email: "" },
  });
  const { errors } = form.formState;

  const request = useMutation({
    mutationFn: (email: string) => forgotPassword(email),
    meta: { handlesErrors: true },
    onSettled: (_data, error) => {
      if (error) {
        if (!isApiError(error) || error.status === 0) {
          form.setError(SERVER_FORM_ERROR, {
            type: "server",
            message: AUTH_FORM_ERRORS.network,
          });
          return;
        }
        if (error.status === 422) {
          applyServerErrors(form, error);
          return;
        }
      }
      setSent(true);
    },
  });

  if (sent) {
    return (
      <AuthCard
        key="sent"
        title="Check your inbox"
        icon={
          <MailCheckIcon aria-hidden="true" className="size-6 text-primary" />
        }
        contentClassName={FADE_IN}
      >
        <p className="mb-6 text-ink" role="status">
          {SENT_MESSAGE}
        </p>
        <Button asChild size="lg" variant="outline" className="w-full">
          <Link href="/login">Back to log in</Link>
        </Button>
      </AuthCard>
    );
  }

  const onSubmit = form.handleSubmit(({ email }) => request.mutate(email));

  return (
    <AuthCard
      title="Reset your password"
      footerLink={{ href: "/login", label: "Back to log in" }}
    >
      <p className="mb-6 text-ink-muted">
        Enter the email of your account. We will send you a link to set a new
        password.
      </p>
      <form noValidate onSubmit={onSubmit}>
        <Field label="Email" error={errors.email?.message}>
          {(control) => (
            <Input
              {...control}
              {...form.register("email")}
              size="lg"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
            />
          )}
        </Field>
        <div className="mt-6">
          <FormError message={errors.root?.server?.message} />
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={request.isPending}
          >
            Send reset link
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
