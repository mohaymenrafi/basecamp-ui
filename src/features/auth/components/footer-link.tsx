"use client";

import type { Route } from "next";
import Link from "next/link";

export function FooterLink({ href, label }: { href: Route; label: string }) {
  return (
    <p className="mt-5 text-center">
      <Link
        href={href}
        // Keep focus in the form: a blur would show a field error and shift
        // the link under the pointer before the click lands.
        onPointerDown={(event) => event.preventDefault()}
        className="rounded-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        {label}
      </Link>
    </p>
  );
}
