import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type NewYearFilterButtonProps = React.ComponentProps<"button"> & {
  icon?: React.ReactNode;
  dropdown?: boolean;
  expanded?: boolean;
  compact?: boolean;
  layout?: "fill" | "content" | "icon";
  appearance?: "navigation" | "chip";
};

/** Local to the experimental New Year search bar. */
export function NewYearFilterButton({ icon, dropdown = false, expanded = false, compact = false, layout = "fill", appearance = "navigation", className, children, ...props }: NewYearFilterButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "rh-typography-button inline-flex min-w-0 w-full flex-1 basis-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-[100px] bg-transparent text-[var(--rh-theme-text-neutral-primary)] transition-colors duration-150 motion-reduce:transition-none gap-[var(--rh-sizing-common-input-gap-lg)] px-[var(--rh-sizing-common-input-px-lg)] py-[var(--rh-sizing-common-input-py-lg)] min-h-[calc(var(--rh-sizing-typography-line-height-md)+var(--rh-sizing-common-input-py-lg)*2+var(--rh-sizing-common-input-shape-border-width)*2)] enabled:hover:bg-[color-mix(in_srgb,var(--rh-theme-fill-neutral-dark)_6%,transparent)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--rh-theme-text-neutral-focus)] disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-[var(--rh-sizing-typography-line-height-md)]",
        layout === "content" && "w-auto flex-none",
        compact && "px-[var(--rh-sizing-base-module-2)]",
        layout === "icon" && "aspect-square w-[calc(var(--rh-sizing-typography-line-height-md)+var(--rh-sizing-common-input-py-lg)*2+var(--rh-sizing-common-input-shape-border-width)*2)] flex-none rounded-full p-0",
        expanded && "bg-[color-mix(in_srgb,var(--rh-theme-fill-neutral-dark)_8%,transparent)]",
        appearance === "chip" && "bg-[color-mix(in_srgb,var(--rh-theme-fill-contrast)_75%,transparent)] enabled:hover:bg-[var(--rh-theme-fill-contrast)]",
        appearance === "chip" && expanded && "bg-[var(--rh-theme-fill-neutral-dark)] text-[var(--rh-theme-text-neutral-primary-contrast)] enabled:hover:bg-[var(--rh-theme-fill-neutral-dark-hover)]",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
      {dropdown && <ChevronDown aria-hidden="true" className={cn("transition-transform", expanded && "rotate-180")} />}
    </button>
  );
}

