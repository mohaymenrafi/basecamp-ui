"use client";

import { useSyncExternalStore } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon } from "lucide-react";
import { Spinner } from "@/components/feedback/spinner";

// Unstyled on purpose: toasts are `raised` with a 1 px `line` border, no
// colored backgrounds (design system 11). The theme follows the `.dark` class
// through the tokens, so this does not read a theme itself.
const NARROW_QUERY = "(max-width: 767px)";

function subscribeNarrow(onChange: () => void) {
  const media = window.matchMedia(NARROW_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

// Bottom right, 16 px from the edges; bottom center under 768 px (design system 11).
function useToastPosition(): ToasterProps["position"] {
  const narrow = useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia(NARROW_QUERY).matches,
    () => false,
  );
  return narrow ? "bottom-center" : "bottom-right";
}

function Toaster(props: ToasterProps) {
  const position = useToastPosition();
  return (
    <Sonner
      position={position}
      offset={16}
      mobileOffset={16}
      icons={{
        success: <CircleCheckIcon className="size-4 text-primary" />,
        error: <CircleAlertIcon className="size-4 text-danger" />,
        info: <InfoIcon className="size-4 text-ink-muted" />,
        warning: <InfoIcon className="size-4 text-status-progress" />,
        loading: <Spinner className="text-ink-muted" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full max-w-90 items-start gap-2 rounded-xl border border-line bg-raised p-3 text-body text-ink shadow-overlay",
          icon: "mt-0.5 shrink-0",
          content: "flex flex-1 flex-col gap-0.5",
          title: "text-body font-semibold",
          description: "text-small text-ink-muted",
          actionButton:
            "h-7 shrink-0 rounded-md px-2 text-body font-semibold text-primary [transition:background-color_120ms_ease] hover:bg-fill-hover",
          cancelButton:
            "h-7 shrink-0 rounded-md px-2 text-body font-semibold text-ink-muted [transition:background-color_120ms_ease] hover:bg-fill-hover",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
