import { formatPriceValue, formatRoominessValue } from "@/lib/object-filter-format";
import * as React from "react";
import { Settings2, X } from "lucide-react";

import { NewYearFilterButton, NewYearFilterField } from "./new-year-filter-button";
import { InputNumberRange } from "@/components/ui/input-number-range";
import { MenuItemSingleSelect } from "@/components/ui/menu-item-single-select";
import { Menu } from "@/components/ui/menu";
import { ObjectFilter, type ObjectFilterControlsContext, type ObjectFilterProps } from "@/components/ui/object-filter";
import { ToggleChip } from "@/components/ui/toggle-chip";

const roominessOptions = ["Студия", "1", "2", "3", "4+"];

function NewYearSearchControls({ values, updateValues, onPropertyTypeChange, openFilters, resetFilters, isFilterModified }: ObjectFilterControlsContext) {
  const [expanded, setExpanded] = React.useState<"propertyType" | "roominess" | "area" | "price" | null>(null);
  const areaValue = !values.areaStart && !values.areaEnd ? "Площадь"
    : !values.areaStart ? `до ${values.areaEnd} м²`
    : !values.areaEnd ? `от ${values.areaStart} м²`
    : values.areaStart === values.areaEnd ? `${values.areaStart} м²`
    : `${values.areaStart}–${values.areaEnd} м²`;

  return (
    <div
      className="mx-auto grid max-w-4xl grid-flow-col auto-cols-fr items-start gap-0 overflow-x-auto rounded-full p-[var(--rh-sizing-base-module-1)]"
      style={{
        background: "color-mix(in srgb, var(--rh-theme-fill-contrast) 80%, transparent)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        boxShadow: "0 8px 24px color-mix(in srgb, var(--rh-palette-blue-grey-700) 15%, transparent)",
      }}
    >
      <NewYearFilterButton icon={<Settings2 aria-hidden="true" />} onClick={openFilters}>Фильтры</NewYearFilterButton>
      <NewYearFilterField label="Тип недвижимости" value={values.propertyType} expanded={expanded === "propertyType"} onExpandedChange={(open) => setExpanded(open ? "propertyType" : null)}>
        <Menu>
          {["Квартиры", "Дома", "Участки"].map((propertyType) => (
            <MenuItemSingleSelect key={propertyType} icon={false} rightSlot={false} secondaryText={false} selected={values.propertyType === propertyType} onClick={() => {
              updateValues({ propertyType });
              onPropertyTypeChange?.(propertyType);
              setExpanded(null);
            }}>{propertyType}</MenuItemSingleSelect>
          ))}
        </Menu>
      </NewYearFilterField>
      {values.propertyType === "Квартиры" && (
        <NewYearFilterField
          label="Количество комнат"
          value={formatRoominessValue(values.roominess)} expanded={expanded === "roominess"}
          onExpandedChange={(open) => setExpanded(open ? "roominess" : null)}
        >
            <Menu className="mt-1 p-2">
              <div className="flex gap-[var(--rh-sizing-base-module-0-75)]">
                {roominessOptions.map((option) => (
                  <ToggleChip key={option} checked={values.roominess.includes(option)} icon={false} size="md"
                    onCheckedChange={(checked) => updateValues({ roominess: checked ? [...values.roominess, option] : values.roominess.filter((value) => value !== option) })}
                  >{option}</ToggleChip>
                ))}
              </div>
              {values.roominess.length > 0 && <NewYearFilterButton onClick={() => updateValues({ roominess: [] })}>Сбросить</NewYearFilterButton>}
            </Menu>
        </NewYearFilterField>
      )}
      {(["area", "price"] as const).map((key) => {
        const isPrice = key === "price";
        const label = isPrice ? "Цена" : "Площадь";
        const startValue = isPrice ? values.priceStart : values.areaStart;
        const endValue = isPrice ? values.priceEnd : values.areaEnd;
        const changeRange = (start: string, end: string) => updateValues(isPrice ? { priceStart: start, priceEnd: end } : { areaStart: start, areaEnd: end });
        return (
          <NewYearFilterField key={key} label={label} value={isPrice ? formatPriceValue(startValue, endValue) : areaValue} expanded={expanded === key} onExpandedChange={(open) => setExpanded(open ? key : null)}>
            <Menu>
              <InputNumberRange aria-label={`Диапазон: ${label.toLowerCase()}`} appearance="default" size="lg" unit={isPrice ? "₽" : "м²"}
                startInputProps={{ value: startValue, placeholder: "от", groupThousands: isPrice, onChange: (event) => changeRange(event.target.value, endValue) }}
                endInputProps={{ value: endValue, placeholder: "до", groupThousands: isPrice, onChange: (event) => changeRange(startValue, event.target.value) }}
              />
              {(startValue || endValue) && <NewYearFilterButton onClick={() => changeRange("", "")}>Сбросить</NewYearFilterButton>}
            </Menu>
          </NewYearFilterField>
        );
      })}
      {isFilterModified && <NewYearFilterButton compact icon={<X aria-hidden="true" />} aria-label="Очистить фильтры" onClick={resetFilters} />}
    </div>
  );
}

/** Independent experimental presentation; ObjectFilter supplies the shared filter behavior. */
export function NewYearSearchBar(props: ObjectFilterProps) {
  return <ObjectFilter {...props} surface="transparent" showFilterActions={false} showSelectedFilters={false} renderControls={(context) => <NewYearSearchControls {...context} />} />;
}
