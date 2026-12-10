"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Select as SelectPrimitive } from "radix-ui";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";

function Select(props: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root {...props} />;
}

function SelectGroup(
  props: React.ComponentProps<typeof SelectPrimitive.Group>,
) {
  return <SelectPrimitive.Group {...props} />;
}

function SelectValue(
  props: React.ComponentProps<typeof SelectPrimitive.Value>,
) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

// The trigger is a button, so the base-layer rule for `select` does not reach
// it. `text-heading` is 16 px, which stops iOS from zooming on focus.
const selectTriggerVariants = cva(
  [
    "flex w-full items-center justify-between gap-2 rounded-lg bg-raised px-3 text-left text-body whitespace-nowrap text-ink shadow-key",
    "[transition:background-color_120ms_ease,box-shadow_120ms_ease] hover:bg-[color-mix(in_oklab,var(--raised)_97%,var(--ink))] data-[state=open]:shadow-key-pressed",
    "aria-invalid:shadow-[inset_0_0_0_1px_var(--danger)]",
    "disabled:cursor-not-allowed disabled:bg-lane disabled:text-ink-faint disabled:shadow-none",
    "data-[placeholder]:text-ink-muted",
    "*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2",
    "pointer-coarse:text-heading",
  ],
  {
    variants: {
      size: {
        md: "h-9 pointer-coarse:h-10",
        lg: "h-10 px-3",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/**
 * Inline selects (the drawer properties, the members Role cell): no key shape
 * at rest, `fill-hover` on hover and `fill-selected` while open. The value and
 * chevron mark them as controls.
 */
const INLINE_SELECT_TRIGGER =
  "h-7 w-auto max-w-full min-w-0 gap-1.5 bg-transparent px-2 shadow-none hover:bg-fill-hover data-[state=open]:bg-fill-selected data-[state=open]:shadow-none pointer-coarse:h-10 pointer-coarse:text-body";

function SelectTrigger({
  className,
  size,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> &
  VariantProps<typeof selectTriggerVariants>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(selectTriggerVariants({ size }), className)}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="size-4 shrink-0 text-ink-muted" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className,
  children,
  position = "popper",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        sideOffset={sideOffset}
        className={cn(
          "relative z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-xl bg-raised text-ink shadow-overlay",
          "data-[state=open]:animate-in data-[state=open]:duration-[160ms] data-[state=open]:ease-out data-[state=open]:fade-in-0 data-[state=open]:zoom-in-96 motion-reduce:data-[state=open]:[--tw-enter-scale:1]",
          "data-[state=closed]:animate-out data-[state=closed]:duration-[120ms] data-[state=closed]:ease-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-96 motion-reduce:data-[state=closed]:[--tw-exit-scale:1]",
          className,
        )}
        {...props}
      >
        <SelectPrimitive.Viewport className="p-1">
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-2 py-1.5 text-caption text-ink-muted", className)}
      {...props}
    />
  );
}

// Options with a lamp or an avatar put it 8 px before the label (gap-2).
function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex h-8 w-full cursor-default items-center gap-2 rounded-md px-2 text-body outline-none select-none",
        "data-[highlighted]:bg-fill-hover",
        "data-[disabled]:pointer-events-none data-[disabled]:text-ink-faint",
        "pointer-coarse:h-10",
        className,
      )}
      {...props}
    >
      {/* Children (an icon and a label) sit inside this span, so it needs its own gap. */}
      <SelectPrimitive.ItemText asChild>
        <span className="flex min-w-0 items-center gap-2">{children}</span>
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="ml-auto">
        <CheckIcon className="size-4 text-ink" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("-mx-1 my-1 h-px bg-line", className)}
      {...props}
    />
  );
}

export {
  INLINE_SELECT_TRIGGER,
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
};
