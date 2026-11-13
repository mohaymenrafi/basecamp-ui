import type { Route } from "next";
import Link from "next/link";

interface AuthCardProps {
  title: string;
  children: React.ReactNode;
  /** The link under the card ("Create an account", "Log in"). */
  footerLink: { href: Route; label: string };
}

/** The auth form card and the link below it (design decision 6). */
export function AuthCard({ title, children, footerLink }: AuthCardProps) {
  return (
    <>
      <section
        aria-labelledby="auth-card-title"
        className="rounded-2xl border border-line bg-surface p-6 md:p-8"
      >
        <h1
          id="auth-card-title"
          className="mb-6 text-display font-semibold text-ink"
        >
          {title}
        </h1>
        {children}
      </section>
      <p className="mt-5 text-center">
        <Link
          href={footerLink.href}
          className="rounded-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {footerLink.label}
        </Link>
      </p>
    </>
  );
}
