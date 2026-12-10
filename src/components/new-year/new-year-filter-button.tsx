import * as React from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type NewYearFilterButtonProps = React.ComponentProps<"button"> & {
  icon?: React.ReactNode;
  dropdown?: boolean;
  expanded?: boolean;
  compact?: boolean;
};

/** Local to the experimental New Year search bar. */
export function NewYearFilterButton({ icon, dropdown = false, expanded = false, compact = false, className, children, ...props }: NewYearFilterButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "rh-typography-button inline-flex min-w-0 w-full flex-1 basis-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-[100px] bg-transparent text-[var(--rh-theme-text-neutral-primary)] transition-colors duration-150 motion-reduce:transition-none gap-[var(--rh-sizing-common-input-gap-lg)] px-[var(--rh-sizing-common-input-px-lg)] py-[var(--rh-sizing-common-input-py-lg)] min-h-[calc(var(--rh-sizing-typography-line-height-md)+var(--rh-sizing-common-input-py-lg)*2+var(--rh-sizing-common-input-shape-border-width)*2)] enabled:hover:bg-[color-mix(in_srgb,var(--rh-theme-fill-neutral-dark)_6%,transparent)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--rh-theme-text-neutral-focus)] disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-[var(--rh-sizing-typography-line-height-md)]",
        compact && "px-[var(--rh-sizing-base-module-2)]",
        expanded && "bg-[color-mix(in_srgb,var(--rh-theme-fill-neutral-dark)_8%,transparent)]",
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

export function NewYearFilterField({ label, value, expanded, onExpandedChange, children }: {
  label: string;
  value: React.ReactNode;
  expanded: boolean;
  onExpandedChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const anchorRef = React.useRef<HTMLSpanElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const panelId = React.useId();
  const [position, setPosition] = React.useState<{ left: number; top: number } | null>(null);

  React.useLayoutEffect(() => {
    if (!expanded) return;
    const updatePosition = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const panelWidth = panelRef.current?.getBoundingClientRect().width ?? rect.width;
      setPosition({ left: Math.max(8, Math.min(rect.left, window.innerWidth - panelWidth - 8)), top: rect.bottom + 4 });
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [expanded]);

  React.useEffect(() => {
    if (!expanded) return;
    const closeOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!anchorRef.current?.contains(target) && !panelRef.current?.contains(target)) onExpandedChange(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onExpandedChange(false);
      anchorRef.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [expanded, onExpandedChange]);

  return <>
    <span className="flex min-w-0 flex-1 basis-0" ref={anchorRef}>
      <NewYearFilterButton aria-label={label} aria-expanded={expanded} aria-controls={expanded ? panelId : undefined} aria-haspopup="dialog" dropdown expanded={expanded} onClick={() => onExpandedChange(!expanded)}>{value}</NewYearFilterButton>
    </span>
    {expanded && position && createPortal(
      <div id={panelId} ref={panelRef} role="dialog" aria-label={label} className="fixed z-50" style={position}>{children}</div>, document.body,
    )}
  </>;
}
