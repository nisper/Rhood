import * as React from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";

type CornerBannerProps = {
  onDismiss?: () => void;
  variant?: "archive" | "base";
};

function CornerBanner({ onDismiss, variant = "archive" }: CornerBannerProps) {
  const [isVisible, setIsVisible] = React.useState(true);

  if (!isVisible) return null;

  const dismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  return (
    <>
    {createPortal(
      <div aria-hidden="true" className="corner-banner-backdrop-enter fixed inset-0 z-30 bg-[var(--rh-theme-surface-backdrop)] md:hidden" onClick={dismiss} />,
      document.body,
    )}
    <aside
      aria-label={variant === "archive" ? "Об архиве объявлений" : "О работе с объектами"}
      className={`archive-overlay-enter relative ml-auto box-border flex h-[380px] w-full max-w-[min(430px,calc(100vw-16px))] md:w-[330px] md:max-w-[calc(100vw-32px)] flex-col items-center justify-end gap-[var(--rh-sizing-base-module-2)] rounded-[var(--rh-sizing-border-radius-xlg)] px-[var(--rh-sizing-base-module-2-5)] pb-[var(--rh-sizing-base-module-2-5)] pt-[var(--rh-sizing-base-module-2-5)] text-center ${variant === "archive" ? "text-[var(--rh-theme-text-neutral-primary-contrast)] overflow-hidden" : "text-[var(--rh-theme-text-neutral-primary)] overflow-visible"}`}
      style={variant === "archive" ? {
        backgroundColor: "var(--rh-theme-surface-neutral-ultra-dark)",
        backgroundImage:
          "radial-gradient(ellipse 350px 328px at 50% 0%, #154ef9 0%, #1641c1 25%, #18348a 50%, #192752 75%, #192136 87.5%, #1a1a1a 100%)",
      } : {
        backgroundColor: "#EBD7C3",
        backgroundImage: "radial-gradient(ellipse at top left, #FFF5EC 0%, #EBD7C3 55%, #D6BA9E 100%)",
      }}
    >
      {variant === "archive" ? (
        <div className="relative size-[417px] shrink-0">
          <img
            alt=""
            aria-hidden="true"
            className="absolute inset-0 block size-full max-w-none"
            height={417}
            src="/Rhood/assets/archive-overlay-ellipse.png"
            width={417}
          />
        </div>
      ) : null}
      <div className="relative z-10 flex w-full shrink-0 flex-col items-center justify-center gap-[var(--rh-sizing-base-module-2)] pt-[var(--rh-sizing-base-module-4)] text-center leading-none">
        {variant === "base" && (
          // The image has 64 px of transparent space below the flame at this size.
          // Align its visible bottom with this block's top, 32 px above the heading.
          <div className="pointer-events-none absolute left-1/2 -top-[236px] size-[300px] -translate-x-1/2">
            <img
              alt=""
              aria-hidden="true"
              className="block size-full object-contain"
              height={400}
              src="/Rhood/assets/banner-fire-metal-warm.png"
              width={400}
            />
          </div>
        )}
        <h2 className="relative w-full shrink-0 font-[var(--rh-typography-font-family-sans)] text-[32px] font-bold tracking-[0.0544px]">
          {variant === "archive" ? "Архив объявлений" : "Выбирай, за\u00a0что\u00a0браться"}
        </h2>
        <p className="relative w-full shrink-0 font-[var(--rh-typography-font-family-sans)] text-[16px] font-normal leading-[1.2] tracking-[0.0306px]">
          {variant === "archive" ? (
            <>
              {"Объявления, опубликованные за последние 6\u00a0месяцев и\u00a0уже снятые с публикации"}
            </>
          ) : (
            "Цена, ликвидность, новизна объявления и\u00a0интерес покупателей — ориентиры\u00a0для\u00a0твоего решения."
          )}
        </p>
      </div>
      <Button
        appearance="contrast"
        className="relative z-10 mt-[var(--rh-sizing-base-module-1)] w-full shrink-0"
        endIcon={false}
        onClick={dismiss}
        size="lg"
        startIcon={false}
      >
        Буду пользоваться
      </Button>
    </aside>
    </>
  );
}

export { CornerBanner };
