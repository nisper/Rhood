import * as React from "react"
import { Button } from "@/components/ui/button"
import { InputNumberRange } from "@/components/ui/input-number-range"
import { Menu } from "@/components/ui/menu"
import { MenuItemMultiselect } from "@/components/ui/menu-item-multiselect"
import { MenuItemSingleSelect } from "@/components/ui/menu-item-single-select"
import { Select } from "@/components/ui/select"
import { useMenuOpen } from "@/hooks/use-menu-open"
import { cn } from "@/lib/utils"

function QuickRangeFilter({
  shape = "default",
  size,
  appearance,
  expanded,
  endValue,
  groupThousands = false,
  label,
  onExpandedChange,
  onRangeChange,
  startValue,
  unit,
  value,
  width,
}: {
  size: "sm" | "md" | "lg"
  shape?: "default" | "square"
  appearance: "default" | "contrast" | "glass" | "ghost"
  expanded: boolean
  endValue: string
  groupThousands?: boolean
  label: string
  onExpandedChange: (expanded: boolean) => void
  onRangeChange: (startValue: string, endValue: string) => void
  startValue: string
  unit?: string
  value: string
  width: string
}) {
  return (
    <Select
      appearance={appearance}
      shape={shape}
      aria-label={label}
      className={cn((startValue || endValue) && "tabular-nums")}
      expanded={expanded}
      label={false}
      menu={expanded && (
        <Menu className="absolute left-0 top-full z-20 mt-1 min-w-full !p-0">
          <InputNumberRange
            aria-label={`Диапазон: ${label.toLowerCase()}`}
            appearance="default"
            className={width}
            endInputProps={{
              ...(groupThousands && { groupThousands: true }),
              onChange: (event) => onRangeChange(startValue, event.target.value),
              placeholder: "до",
              value: endValue,
            }}
            size="lg"
            startInputProps={{
              ...(groupThousands && { groupThousands: true }),
              onChange: (event) => onRangeChange(event.target.value, endValue),
              placeholder: "от",
              value: startValue,
            }}
            unit={unit}
          />
          {(startValue || endValue) && (
            <div className="mt-2 flex">
              <Button
                appearance="ghost"
                endIcon={false}
                onClick={() => onRangeChange("", "")}
                size="sm"
                startIcon={false}
              >
                Сбросить
              </Button>
            </div>
          )}
        </Menu>
      )}
      onClick={() => onExpandedChange(!expanded)}
      onExpandedChange={onExpandedChange}
      size={size}
      value={value}
    />
  )
}

function ArchiveFilterSelect({
  shape = "default",
  size = "sm",
  appearance = "default",
  label,
  multiSelect = false,
  value: controlledValue,
  selectedValues: controlledSelectedValues,
  onFilterChange,
  onValueChange,
  onSelectedValuesChange,
  options,
}: {
  size?: "sm" | "md" | "lg"
  shape?: "default" | "square"
  appearance?: "default" | "contrast" | "glass" | "ghost"
  label: string
  multiSelect?: boolean
  value?: string
  selectedValues?: readonly string[]
  onFilterChange?: () => void
  onValueChange?: (value: string) => void
  onSelectedValuesChange?: (values: string[]) => void
  options: readonly string[]
}) {
  const menuRef = React.useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useMenuOpen(menuRef)
  const [uncontrolledValue, setUncontrolledValue] = React.useState(label)
  const [uncontrolledSelectedValues, setUncontrolledSelectedValues] = React.useState<string[]>([])
  const value = controlledValue ?? uncontrolledValue
  const selectedValues = controlledSelectedValues ?? uncontrolledSelectedValues
  const displayValue = multiSelect && selectedValues.length > 0
    ? selectedValues.length > 1
      ? `${selectedValues[0]} +${selectedValues.length - 1}`
      : selectedValues[0]
    : value

  return (
    <div className={expanded ? "relative z-40" : "relative"} ref={menuRef}>
      <Select
        appearance={appearance}
        shape={shape}
        expanded={expanded}
        label={false}
        menu={
          expanded && (
            <Menu
              aria-label={label}
              aria-multiselectable={multiSelect || undefined}
              className="absolute left-0 top-full z-20 mt-1 min-w-full"
              role="listbox"
            >
              {options.map((option) => multiSelect ? (
                <MenuItemMultiselect
                  aria-selected={selectedValues.includes(option)}
                  checked={selectedValues.includes(option)}
                  icon={false}
                  key={option}
                  onClick={(event) => {
                    event.stopPropagation()
                    const next = selectedValues.includes(option)
                      ? selectedValues.filter((item) => item !== option)
                      : [...selectedValues, option]
                    if (controlledSelectedValues === undefined) setUncontrolledSelectedValues(next)
                    onSelectedValuesChange?.(next)
                    onFilterChange?.()
                  }}
                  rightSlot={false}
                  role="option"
                  secondaryText={false}
                  tabIndex={0}
                >
                  {option}
                </MenuItemMultiselect>
              ) : (
                <MenuItemSingleSelect
                  icon={false}
                  key={option}
                  onClick={(event) => {
                    event.stopPropagation()
                    if (value !== option) onFilterChange?.()
                    if (controlledValue === undefined) setUncontrolledValue(option)
                    onValueChange?.(option)
                    setExpanded(false)
                  }}
                  rightSlot={false}
                  role="option"
                  secondaryText={false}
                  selected={option === value}
                >
                  {option}
                </MenuItemSingleSelect>
              ))}
            </Menu>
          )
        }
        onClick={() => setExpanded((current) => !current)}
        onExpandedChange={setExpanded}
        size={size}
        value={displayValue}
      />
    </div>
  )
}

export { ArchiveFilterSelect, QuickRangeFilter }
