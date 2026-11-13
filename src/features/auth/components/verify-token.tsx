"use client";

import { useMutation } from "@tanstack/react-query";
import { CircleAlertIcon, CircleCheckIcon } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { Spinner } from "@/components/feedback/spinner";
import { Button } from "@/components/ui/button";
import { isApiError } from "@/lib/api-error";
import { verifyEmail } from "../api";
import { AUTH_FORM_ERRORS } from "../form-errors";
import { AuthCard } from "./auth-card";

// The result fades in over 150 ms (opacity only); reduced motion swaps it.
const FADE_IN =
  "animate-in fade-in duration-150 ease-(--ease-out) motion-reduce:animate-none";

/** The loading card. It is also the static fallback while params resolve. */
export function VerifyingCard() {
  return (
    <AuthCard
      title="Verifying your email…"
      icon={<Spinner className="size-6 text-ink-muted" />}
    >
      {null}
    </AuthCard>
  );
}

/**
 * The email link page (PRD 11.5). It sends the verify request exactly once
 * per page load, also when React runs effects twice in development.
 */
export function VerifyToken() {
  const { token } = useParams<{ token: string }>();
  const verify = useMutation({
    mutationFn: verifyEmail,
    meta: { handlesErrors: true },
  });
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    verify.mutate(token);
    // `verify.mutate` is stable; the guard makes this run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (verify.isSuccess) {
    return (
      <AuthCard
        key="verified"
        title="Your email is verified."
        icon={
          <CircleCheckIcon aria-hidden="true" className="size-6 text-primary" />
        }
        contentClassName={FADE_IN}
      >
        <p className="mb-6 text-ink">Log in to start using Project Camp.</p>
        <Button asChild size="lg" className="w-full">
          <Link href="/login">Log in</Link>
        </Button>
      </AuthCard>
    );
  }

  if (verify.isError) {
    // A request that never reached the API is not a bad link: offer a retry.
    if (isApiError(verify.error) && verify.error.status === 0) {
      return (
        <AuthCard
          key="offline"
          title={AUTH_FORM_ERRORS.network}
          icon={
            <CircleAlertIcon
              aria-hidden="true"
              className="size-6 text-danger"
            />
          }
          contentClassName={FADE_IN}
        >
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={() => verify.mutate(token)}
          >
            Retry
          </Button>
        </AuthCard>
      );
    }

    return (
      <AuthCard
        key="invalid"
        title="This link is not valid or it expired."
        icon={
          <CircleAlertIcon aria-hidden="true" className="size-6 text-danger" />
        }
        footerLink={{ href: "/login", label: "Log in" }}
        contentClassName={FADE_IN}
      >
        <Button asChild size="lg" className="w-full">
          <Link href="/verify-email">Send a new link</Link>
        </Button>
      </AuthCard>
    );
  }

  return <VerifyingCard />;
}
