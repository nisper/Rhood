import * as React from "react"

import { InputNumber, type InputNumberProps, type InputNumberSize, type InputNumberState } from "@/components/ui/input-number"
import { cn } from "@/lib/utils"

type InputNumberRangeAppearance = "default" | "neutral"
type RangeInputProps = Omit<InputNumberProps, "appearance" | "className" | "disabled" | "endText" | "error" | "size" | "startText" | "state">

type InputNumberRangeProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  /** Controls the shared field background. */
  appearance?: InputNumberRangeAppearance
  orientation?: "inline" | "stacked"
  focusBorder?: "default" | "transparent"
  focusShadow?: "none" | "soft"
  /** White surface with a transparent border on hover. Opt-in for custom scenes. */
  hoverAppearance?: "default" | "white"
  /** Makes both values unavailable. */
  disabled?: boolean
  /** Shows the error treatment on the shared field outline. */
  error?: boolean
  /** Props for the first numeric input. Group styling always takes precedence. */
  startInputProps?: RangeInputProps
  /** Props for the second numeric input. Group styling always takes precedence. */
  endInputProps?: RangeInputProps
  /** Visual state for component previews; native hover and focus work by default. */
  state?: InputNumberState
  /** The separator between values. */
  separator?: React.ReactNode
  size?: InputNumberSize
  /** Optional unit displayed in a dedicated section after the second field. */
  unit?: React.ReactNode
}

const sizeClasses: Record<InputNumberSize, string> = {
  lg: "h-[calc(var(--rh-sizing-typography-line-height-md)+var(--rh-sizing-common-input-py-lg)+var(--rh-sizing-common-input-py-lg)+var(--rh-sizing-common-input-shape-border-width)*2)]",
  md: "h-[calc(var(--spacing)*10)]",
  sm: "h-[calc(var(--spacing)*9)]",
}

function groupStateClasses({ appearance, disabled, error, state }: { appearance: InputNumberRangeAppearance; disabled: boolean; error: boolean; state: InputNumberState }) {
  if (error) {
    return state === "focused"
      ? "border-[color:var(--rh-theme-border-error)] [border-width:var(--rh-sizing-common-input-shape-focused-border-width)]"
      : "border-[color:var(--rh-theme-border-error)]"
  }

  if (state === "focused") {
    return "border-[color:var(--rh-theme-border-focus)] bg-[var(--rh-theme-surface-bg)] [border-width:var(--rh-sizing-common-input-shape-focused-border-width)]"
  }

  if (state === "hovered") return "border-[color:var(--rh-theme-border-hover)] bg-[var(--rh-theme-surface-bg)]"
  if (appearance === "neutral" && !disabled) return "border-transparent"
  return "border-[color:var(--rh-theme-border-light)]"
}

/** Two numeric values in one shared field outline, for example a minimum and maximum area. */
function InputNumberRange({
  appearance = "default",
  className,
  disabled = false,
  endInputProps,
  error = false,
  orientation = "inline",
  focusBorder = "default",
  focusShadow = "none",
  hoverAppearance = "default",
  separator = "–",
  size = "md",
  startInputProps,
  state,
  unit,
  ...props
}: InputNumberRangeProps) {
  const [isFocused, setIsFocused] = React.useState(false)
  const [isHovered, setIsHovered] = React.useState(false)
  const resolvedState = state ?? (isFocused ? "focused" : isHovered ? "hovered" : "default")

  const startProps = startInputProps ?? {}
  const endProps = endInputProps ?? {}
  const required = Boolean(startProps.required || endProps.required)

  return (
    <div
      {...props}
      aria-disabled={disabled || undefined}
      className={cn(
        "flex w-full items-stretch overflow-hidden border [border-width:var(--rh-sizing-common-input-shape-border-width)] transition-[background-color,border-color,box-shadow] duration-150 motion-reduce:transition-none",
        appearance === "neutral" ? "bg-[var(--rh-theme-fill-input-neutral)]" : "bg-[var(--rh-theme-surface-bg)]",
        orientation === "stacked" ? "grid grid-cols-[minmax(0,1fr)_auto]" : sizeClasses[size],
        groupStateClasses({ appearance, disabled, error, state: resolvedState }),
        focusBorder === "transparent" && resolvedState === "focused" && !error && "border-transparent",
        hoverAppearance === "white" && resolvedState === "hovered" && !disabled && !error && "border-transparent bg-[var(--rh-palette-neutral-white)]",
        disabled && "cursor-not-allowed bg-[var(--rh-theme-surface-bg)] text-[color:var(--rh-theme-text-neutral-disabled)]",
        className,
      )}
      style={{
        gridTemplateRows: orientation === "stacked" ? `repeat(2, ${size === "lg" ? "calc(var(--rh-sizing-typography-line-height-md) + var(--rh-sizing-common-input-py-lg) * 2 + var(--rh-sizing-common-input-shape-border-width) * 2)" : size === "md" ? "calc(var(--spacing) * 10)" : "calc(var(--spacing) * 9)"})` : undefined,
        borderRadius: "var(--rh-sizing-common-input-shape-border-radius)",
        boxShadow: focusShadow === "soft" && resolvedState === "focused" && !disabled
          ? "0 2px 8px color-mix(in srgb, var(--rh-palette-blue-grey-700) 12%, transparent)"
          : undefined,
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false)
        props.onBlurCapture?.(event)
      }}
      onFocusCapture={(event) => {
        setIsFocused(true)
        props.onFocusCapture?.(event)
      }}
      onMouseEnter={(event) => {
        if (!disabled) setIsHovered(true)
        props.onMouseEnter?.(event)
      }}
      onMouseLeave={(event) => {
        setIsHovered(false)
        props.onMouseLeave?.(event)
      }}
      role="group"
    >
      <InputNumber
        {...startProps}
        className={orientation === "stacked" ? "col-start-1 row-start-1" : undefined}
        aria-label={startProps["aria-label"] ?? "Начальное значение"}
        bare
        disabled={disabled}
        endText={undefined}
        error={false}
        size={size}
        required={required}
        showRequiredIndicator={false}
        startText={undefined}
        state="default"
      />
      {orientation === "inline" && <span aria-hidden="true" className="shrink-0 self-center text-base leading-6 text-[color:var(--parser-text-neutral-secondary)]">
        {separator}
      </span>}
      <InputNumber
        {...endProps}
        className={orientation === "stacked" ? "col-start-1 row-start-2" : undefined}
        aria-label={endProps["aria-label"] ?? "Конечное значение"}
        bare
        disabled={disabled}
        endText={undefined}
        error={false}
        size={size}
        required={required}
        showRequiredIndicator={false}
        startText={undefined}
        state="default"
      />
      {(unit || required) && (
        <span
          aria-hidden="true"
          className={cn(
            "flex shrink-0 items-center text-[color:var(--rh-theme-text-neutral-primary)]",
            orientation === "stacked" && "col-start-2 row-start-1 row-span-2",
            size === "lg"
              ? "pr-[var(--rh-sizing-common-input-px-lg)] text-[length:var(--rh-sizing-typography-font-size-md)] leading-[var(--rh-sizing-typography-line-height-md)]"
              : size === "md"
                ? "pr-[var(--rh-sizing-common-input-px-md)] text-[length:var(--rh-sizing-typography-font-size-md)] leading-[var(--rh-sizing-typography-line-height-md)]"
                : "pr-[var(--rh-sizing-common-input-px-sm)] text-[length:var(--rh-sizing-typography-font-size-sm)] leading-[var(--rh-sizing-typography-line-height-sm)]",
          )}
        >
          {unit}
          {required && <span className={cn(unit && "ml-1", "text-[var(--rh-theme-text-error)]")}>*</span>}
        </span>
      )}
    </div>
  )
}

export { InputNumberRange }
export type { InputNumberRangeAppearance, InputNumberRangeProps }
