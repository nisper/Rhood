import * as React from "react";
import { X } from "lucide-react";

import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

type ModalHeaderProps = Omit<React.ComponentProps<"header">, "title"> & {
  closeButton?: boolean;
  description?: React.ReactNode;
  headerContent?: React.ReactNode;
  icon?: React.ReactNode;
  isMobile?: boolean;
  onClose?: () => void;
  title: React.ReactNode;
  titleAs?: "h1" | "h2";
  titleId?: string;
};

function ModalHeader({
  className,
  closeButton = true,
  description,
  headerContent,
  icon,
  isMobile = false,
  onClose,
  title,
  titleAs: Title = "h2",
  titleId,
  ...props
}: ModalHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-10 flex items-start justify-between gap-4 bg-[color-mix(in_srgb,var(--rh-theme-fill-contrast-static)_75%,transparent)] px-4 backdrop-blur-[12px]",
        !isMobile && "md:px-6",
        isMobile ? "pt-[var(--rh-sizing-base-module-1)] pb-[var(--rh-sizing-base-module-1-5)]" : "pt-6 pb-4",
        className,
      )}
      {...props}
    >
      <div className="grid min-w-0 flex-1 gap-2">
        <Title
          className={cn(
            isMobile ? "rh-typography-h5" : "rh-typography-h4",
            "text-left text-[var(--rh-theme-text-neutral-primary)]",
            icon && "flex items-start gap-[var(--rh-sizing-base-module-1)]",
            headerContent && "sr-only",
          )}
          id={titleId}
        >
          {icon && <span aria-hidden="true" className={cn("inline-flex shrink-0 [&>svg]:size-full", isMobile ? "size-[var(--rh-sizing-base-module-3)]" : "size-[calc(var(--rh-sizing-base-module-3)+var(--rh-sizing-base-module-0-5))]")}>{icon}</span>}
          {icon ? <span className="min-w-0">{title}</span> : title}
        </Title>
        {headerContent}
        {description && (
          <p className="rh-typography-b1 text-[var(--rh-theme-text-neutral-primary)]">
            {description}
          </p>
        )}
      </div>

      {closeButton && !isMobile && (
        <IconButton
          appearance="ghost"
          aria-label="Закрыть modal"
          className="-m-2"
          icon={<X aria-hidden="true" />}
          onClick={onClose}
          size="md"
        />
      )}
    </header>
  );
}

export { ModalHeader };
export type { ModalHeaderProps };
