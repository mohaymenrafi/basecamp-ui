"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

const avatarVariants = cva(
  "group/avatar relative flex shrink-0 items-center justify-center overflow-hidden rounded-full select-none",
  {
    variants: {
      size: {
        20: "size-5",
        24: "size-6",
        28: "size-7",
        32: "size-8",
        48: "size-12",
      },
    },
    defaultVariants: { size: 24 },
  },
);

const identities = [
  "clay",
  "ochre",
  "moss",
  "lake",
  "dusk",
  "heather",
] as const;
type Identity = (typeof identities)[number];

function Avatar({
  className,
  size,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> &
  VariantProps<typeof avatarVariants>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size ?? 24}
      className={cn(avatarVariants({ size }), className)}
      {...props}
    />
  );
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <>
      <AvatarPrimitive.Image
        data-slot="avatar-image"
        className={cn("aspect-square size-full object-cover", className)}
        {...props}
      />
      {/* 1 px inner ring so a pale photo keeps its edge. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-ink/8 ring-inset"
      />
    </>
  );
}

// Initials sit on the identity palette (design system 4.2). Callers pass the
// color picked by hashing the user id.
function AvatarFallback({
  className,
  identity = "moss",
  style,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback> & {
  identity?: Identity;
}) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center text-caption font-semibold group-data-[size=48]/avatar:text-heading",
        className,
      )}
      style={{
        background: `var(--id-${identity}-bg)`,
        color: `var(--id-${identity}-fg)`,
        ...style,
      }}
      {...props}
    />
  );
}

// An empty slot: dashed outline, no fill.
function AvatarUnassigned({
  className,
  size,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof avatarVariants>) {
  return (
    <span
      data-slot="avatar-unassigned"
      className={cn(
        avatarVariants({ size }),
        "border border-dashed border-line-strong",
        className,
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarImage, AvatarFallback, AvatarUnassigned, identities };
export type { Identity };
