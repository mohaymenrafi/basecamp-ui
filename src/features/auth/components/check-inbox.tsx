"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MailCheckIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isApiError } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { resendVerification } from "../api";
import { RESEND_VERIFICATION_ENABLED } from "../constants";
import { AUTH_FORM_ERRORS } from "../form-errors";
import { authKeys } from "../queries";
import { AUTH_MESSAGES } from "../schemas";
import type { CurrentUser } from "@/types/api";
import { AuthCard } from "./auth-card";
import { Field } from "./form-parts";

const RESEND_COOLDOWN_MS = 60_000;
const RESEND_TOAST = "If this email needs verification, we sent a new link.";

const emailSchema = z.email(AUTH_MESSAGES.email);

/** The `email` param, only if it is a valid email (FR-VER-02). */
function validEmail(value: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  return emailSchema.safeParse(trimmed).success ? trimmed : null;
}

/**
 * Reads `email` from the URL. `useSearchParams` suspends during prerender,
 * so the page renders `<CheckInbox email={null} />` as the static fallback.
 */
export function CheckInboxFromParams() {
  const params = useSearchParams();
  return <CheckInbox email={validEmail(params.get("email"))} />;
}

/**
 * "Check your inbox" (PRD 11.15). Public and logged out: it never calls
 * `GET /users/me` or the guard (FR-VER-01).
 */
export function CheckInbox({ email }: { email: string | null }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  // A verified user goes to the app. Only the cache decides (FR-VER-03).
  useEffect(() => {
    const me = queryClient.getQueryData<CurrentUser>(authKeys.me);
    if (me?.isEmailVerified) router.replace("/projects");
  }, [queryClient, router]);

  return (
    <AuthCard
      title="Check your inbox"
      icon={
        <MailCheckIcon aria-hidden="true" className="size-6 text-primary" />
      }
      footerLink={{ href: "/register", label: "Use another account" }}
    >
      <p className="mb-6 text-ink">
        {email ? (
          <>
            We sent a verification link to{" "}
            <span className="font-semibold wrap-anywhere">{email}</span>.
          </>
        ) : (
          "We sent a verification link to your email."
        )}{" "}
        Open the link to verify your email, then log in. The link expires in 20
        minutes.
      </p>
      <div className="flex flex-col gap-3">
        <Button asChild size="lg" className="w-full">
          <Link href="/login">I verified my email</Link>
        </Button>
        {RESEND_VERIFICATION_ENABLED ? (
          <ResendLink email={email} />
        ) : (
          <p className="text-center text-small text-ink-muted">
            Did not get the email? Check the spam folder.
          </p>
        )}
      </div>
    </AuthCard>
  );
}

const resendSchema = z.object({
  email: z.string().trim().pipe(z.email(AUTH_MESSAGES.email)),
});
type ResendValues = z.input<typeof resendSchema>;
type ResendOutput = z.output<typeof resendSchema>;

/**
 * "Send a new link" (after BE-25). Every non-network result shows the same
 * toast and cooldown, so it never shows whether the account exists or is
 * already verified (FR-VER-04).
 */
function ResendLink({ email }: { email: string | null }) {
  const [coolingDown, setCoolingDown] = useState(false);
  const form = useForm<ResendValues, unknown, ResendOutput>({
    resolver: zodResolver(resendSchema),
    mode: "onTouched",
    defaultValues: { email: email ?? "" },
  });

  useEffect(() => {
    if (!coolingDown) return;
    const timer = window.setTimeout(
      () => setCoolingDown(false),
      RESEND_COOLDOWN_MS,
    );
    return () => window.clearTimeout(timer);
  }, [coolingDown]);

  const resend = useMutation({
    mutationFn: (address: string) => resendVerification(address),
    meta: { handlesErrors: true },
    onSettled: (_data, error) => {
      if (isApiError(error) && error.status === 0) {
        notify.error(AUTH_FORM_ERRORS.network);
        return;
      }
      notify.success(RESEND_TOAST);
      setCoolingDown(true);
    },
  });

  const onSubmit = form.handleSubmit(({ email: address }) =>
    resend.mutate(address),
  );

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-3">
      {email ? null : (
        <Field label="Email" error={form.formState.errors.email?.message}>
          {(control) => (
            <Input
              {...control}
              {...form.register("email")}
              size="lg"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
            />
          )}
        </Field>
      )}
      <Button
        type="submit"
        size="lg"
        variant="outline"
        className="w-full"
        loading={resend.isPending}
        disabled={coolingDown}
      >
        {coolingDown ? "Sent" : "Send a new link"}
      </Button>
    </form>
  );
}
