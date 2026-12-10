import * as React from "react";
import "./new-year-search-bar.css";
import { ArrowLeft, Check, Settings2, X } from "lucide-react";

import { NewYearFilterButton } from "./new-year-filter-button";
import { InputNumberRange } from "@/components/ui/input-number-range";
import { ObjectFilter, type ObjectFilterControlsContext, type ObjectFilterProps } from "@/components/ui/object-filter";
import { formatPriceValue, formatRoominessValue } from "@/lib/object-filter-format";
import { cn } from "@/lib/utils";

const roominessOptions = ["Студия", "1", "2", "3", "4+"];
const propertyTypeOptions = ["Квартиры", "Дома", "Участки"];
const editorLabels = { propertyType: "Тип недвижимости", roominess: "Комнаты", area: "Площадь", price: "Цена" };
type Editor = keyof typeof editorLabels;

function NewYearSearchControls({ values, updateValues, onPropertyTypeChange, openFilters, resetFilters, isFilterModified }: ObjectFilterControlsContext) {
  const [editor, setEditor] = React.useState<Editor | null>(null);
  const barRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const editorTitleId = React.useId();
  const areaValue = !values.areaStart && !values.areaEnd ? "Площадь"
    : !values.areaStart ? `до ${values.areaEnd} м²`
    : !values.areaEnd ? `от ${values.areaStart} м²`
    : values.areaStart === values.areaEnd ? `${values.areaStart} м²`
    : `${values.areaStart}–${values.areaEnd} м²`;

  function openEditor(next: Editor, event?: React.MouseEvent<HTMLButtonElement>) {
    if (!editor && event) triggerRef.current = event.currentTarget;
    setEditor(next);
  }

  function closeEditor() {
    setEditor(null);
    // The overview buttons mount again before focus is restored.
    requestAnimationFrame(() => {
      const label = triggerRef.current?.getAttribute("aria-label");
      const buttons = barRef.current?.querySelectorAll<HTMLButtonElement>("button");
      const trigger = Array.from(buttons ?? []).find((button) => button.getAttribute("aria-label") === label);
      trigger?.focus();
    });
  }

  React.useEffect(() => {
    if (!editor) return;
    const selector = editor === "price" || editor === "area" ? "input" : "button";
    barRef.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [editor]);

  const isPrice = editor === "price";
  const rangeStart = isPrice ? values.priceStart : values.areaStart;
  const rangeEnd = isPrice ? values.priceEnd : values.areaEnd;
  const changeRange = (start: string, end: string) => updateValues(isPrice ? { priceStart: start, priceEnd: end } : { areaStart: start, areaEnd: end });
  const visibleEditors: Editor[] = values.propertyType === "Квартиры" ? ["propertyType", "roominess", "area", "price"] : ["propertyType", "area", "price"];
  const summaries = { propertyType: values.propertyType, roominess: formatRoominessValue(values.roominess), area: areaValue, price: formatPriceValue(values.priceStart, values.priceEnd) };

  return (
    <div
      ref={barRef}
      role={editor ? "group" : undefined}
      aria-labelledby={editor ? editorTitleId : undefined}
      onKeyDown={(event) => {
        if (editor && event.key === "Escape") {
          event.stopPropagation();
          closeEditor();
        }
      }}
      className="mx-auto max-w-4xl overflow-x-auto rounded-full p-[var(--rh-sizing-base-module-1)]"
      style={{
        background: "color-mix(in srgb, var(--rh-theme-fill-contrast) 80%, transparent)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        boxShadow: "0 8px 24px color-mix(in srgb, var(--rh-palette-blue-grey-700) 15%, transparent)",
      }}
    >
      <div
        key={editor ?? "overview"}
        data-direction={editor ? "forward" : "back"}
        data-dividers={!editor || undefined}
        style={!editor && isFilterModified ? { gridTemplateColumns: `repeat(${visibleEditors.length + 1}, minmax(0, 1fr)) auto` } : undefined}
        className={cn(
          "new-year-search-content w-full min-w-0 gap-0",
          editor ? "flex items-center" : "grid grid-flow-col auto-cols-fr items-start",
        )}
      >
      {editor ? <>
        <NewYearFilterButton layout="icon" aria-label="Назад к фильтрам" icon={<ArrowLeft aria-hidden="true" />} onClick={closeEditor} />
        <span id={editorTitleId} className="rh-typography-button shrink-0 px-[var(--rh-sizing-base-module-1)] text-[var(--rh-theme-text-neutral-primary)]">{editorLabels[editor]}</span>
        <div className={cn(
          "flex min-w-0 flex-1 items-center justify-center gap-[var(--rh-sizing-base-module-0-5)] pl-[var(--rh-sizing-base-module-1)]",
          editor !== "propertyType" && "pr-[var(--rh-sizing-base-module-1)]",
        )}>
          {editor === "propertyType" && propertyTypeOptions.map((propertyType) => (
            <NewYearFilterButton key={propertyType} appearance="chip" expanded={values.propertyType === propertyType} aria-pressed={values.propertyType === propertyType} onClick={() => {
              updateValues({ propertyType });
              onPropertyTypeChange?.(propertyType);
              closeEditor();
            }}>{propertyType}</NewYearFilterButton>
          ))}
          {editor === "roominess" && roominessOptions.map((option) => (
            <NewYearFilterButton key={option} appearance="chip" expanded={values.roominess.includes(option)} aria-pressed={values.roominess.includes(option)} onClick={() => updateValues({ roominess: values.roominess.includes(option) ? values.roominess.filter((value) => value !== option) : [...values.roominess, option] })}>{option}</NewYearFilterButton>
          ))}
          {(editor === "area" || editor === "price") && (
            <InputNumberRange aria-label={`Диапазон: ${editorLabels[editor].toLowerCase()}`} appearance="neutral" focusBorder="transparent" focusShadow="soft" hoverAppearance="white" size="lg" unit={isPrice ? "₽" : "м²"}
              startInputProps={{ "aria-label": isPrice ? "Цена от" : "Площадь от", value: rangeStart, placeholder: "от", groupThousands: isPrice, onChange: (event) => changeRange(event.target.value, rangeEnd) }}
              endInputProps={{ "aria-label": isPrice ? "Цена до" : "Площадь до", value: rangeEnd, placeholder: "до", groupThousands: isPrice, onChange: (event) => changeRange(rangeStart, event.target.value) }}
            />
          )}
        </div>
        {editor === "roominess" && values.roominess.length > 0 && <NewYearFilterButton layout="icon" aria-label="Сбросить комнаты" icon={<X aria-hidden="true" />} onClick={() => updateValues({ roominess: [] })} />}
        {(editor === "area" || editor === "price") && (rangeStart || rangeEnd) && <NewYearFilterButton layout="content" compact aria-label="Сбросить диапазон" icon={<X aria-hidden="true" />} onClick={() => changeRange("", "")} />}
        {editor !== "propertyType" && <NewYearFilterButton layout="content" icon={<Check aria-hidden="true" />} onClick={closeEditor}>Готово</NewYearFilterButton>}
      </> : <>
        <NewYearFilterButton aria-label="Фильтры" icon={<Settings2 aria-hidden="true" />} onClick={openFilters}>Фильтры</NewYearFilterButton>
        {visibleEditors.map((key) => (
          <NewYearFilterButton key={key} aria-label={key === "roominess" ? "Количество комнат" : editorLabels[key]} onClick={(event) => openEditor(key, event)}>{summaries[key]}</NewYearFilterButton>
        ))}
        {isFilterModified && <NewYearFilterButton layout="icon" icon={<X aria-hidden="true" />} aria-label="Очистить фильтры" onClick={resetFilters} />}
      </>}
      </div>
    </div>
  );
}

/** Independent experimental presentation; ObjectFilter supplies the shared filter behavior. */
export function NewYearSearchBar(props: ObjectFilterProps) {
  return <ObjectFilter {...props} surface="transparent" showFilterActions={false} showSelectedFilters={false} renderControls={(context) => <NewYearSearchControls {...context} />} />;
}
