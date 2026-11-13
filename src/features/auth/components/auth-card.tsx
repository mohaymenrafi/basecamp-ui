import type { Route } from "next";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** The card surface shared by every auth screen (design decision 6). */
export const AUTH_CARD_CLASS =
  "rounded-2xl border border-line bg-surface p-6 md:p-8";

interface AuthCardProps {
  title: string;
  children: React.ReactNode;
  /** A 24 px icon above the title. */
  icon?: React.ReactNode;
  /** The link under the card ("Create an account", "Log in"). */
  footerLink?: { href: Route; label: string };
  /** Extra classes for the content inside the card (for example a fade). */
  contentClassName?: string;
}

/** The auth card and the link below it. */
export function AuthCard({
  title,
  children,
  icon,
  footerLink,
  contentClassName,
}: AuthCardProps) {
  return (
    <>
      <section aria-labelledby="auth-card-title" className={AUTH_CARD_CLASS}>
        <div className={cn(contentClassName)}>
          {icon ? <div className="mb-4">{icon}</div> : null}
          <h1
            id="auth-card-title"
            className="mb-6 text-display font-semibold text-ink"
          >
            {title}
          </h1>
          {children}
        </div>
      </section>
      {footerLink ? <FooterLink {...footerLink} /> : null}
    </>
  );
}

export function FooterLink({ href, label }: { href: Route; label: string }) {
  return (
    <p className="mt-5 text-center">
      <Link
        href={href}
        className="rounded-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        {label}
      </Link>
    </p>
  );
}
