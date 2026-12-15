import * as React from "react";
import "./new-year-search-bar.css";
import { ArrowLeft, Check, Search, Settings2, X } from "lucide-react";

import { NewYearFilterButton } from "./new-year-filter-button";
import { InputNumberRange } from "@/components/ui/input-number-range";
import { ObjectFilter, type ObjectFilterControlsContext, type ObjectFilterProps } from "@/components/ui/object-filter";
import { formatPriceValue, formatRoominessValue } from "@/lib/object-filter-format";
import { cn } from "@/lib/utils";

const roominessOptions = ["Студия", "1", "2", "3", "4+"];
const propertyTypeOptions = ["Квартиры", "Дома", "Участки"];
const editorLabels = { overview: "Быстрые фильтры", propertyType: "Тип недвижимости", roominess: "Комнаты", area: "Площадь", price: "Цена" };
type Editor = keyof typeof editorLabels;
const mobileQuery = "(max-width: 767px)";
function subscribeMobile(onChange: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function NewYearSearchControls({ values, updateValues, onPropertyTypeChange, openFilters, resetFilters, isFilterModified, saveSearch, canSaveSearch, hasSearchParameters }: ObjectFilterControlsContext) {
  const isMobile = React.useSyncExternalStore(subscribeMobile, () => window.matchMedia(mobileQuery).matches, () => false);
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
  const visibleEditors: Exclude<Editor, "overview">[] = values.propertyType === "Квартиры" ? ["propertyType", "roominess", "area", "price"] : ["propertyType", "area", "price"];
  const summaries = { propertyType: values.propertyType, roominess: formatRoominessValue(values.roominess), area: areaValue, price: formatPriceValue(values.priceStart, values.priceEnd) };

  const summary = [values.propertyType, values.roominess.length ? formatRoominessValue(values.roominess) : null, values.priceStart || values.priceEnd ? formatPriceValue(values.priceStart, values.priceEnd) : null].filter(Boolean).join(" · ");

  return (
    <div
      ref={barRef}
      data-editor={editor || undefined}
      role={editor ? "group" : undefined}
      aria-labelledby={editor ? editorTitleId : undefined}
      onKeyDown={(event) => {
        if (editor && event.key === "Escape") {
          event.stopPropagation();
          closeEditor();
        }
      }}
      className="new-year-search-bar relative isolate mx-auto w-full max-w-4xl rounded-full p-[var(--rh-sizing-base-module-1)]"
    >
      <div
        key={editor ?? "overview"}
        data-direction={editor ? "forward" : "back"}
        data-dividers={!editor && !isMobile || undefined}
        data-clear={!editor && isFilterModified || undefined}
        style={!editor ? { "--new-year-quick-count": visibleEditors.length } as React.CSSProperties : undefined}
        className={cn(
          "new-year-search-content w-full min-w-0 gap-0",
          isMobile && (editor ? "new-year-search-editor" : "new-year-search-compact"),
          editor ? "flex items-center" : "grid grid-flow-col auto-cols-fr items-start",
        )}
      >
      {editor ? <>
        <NewYearFilterButton className="new-year-search-back" layout="icon" aria-label="Назад к фильтрам" icon={<ArrowLeft aria-hidden="true" />} onClick={closeEditor} />
        <span id={editorTitleId} className="new-year-search-title rh-typography-button shrink-0 px-[var(--rh-sizing-base-module-1)] text-[var(--rh-theme-text-neutral-primary)]">{editorLabels[editor]}</span>
        <div className={cn(
          "new-year-search-options flex min-w-0 flex-1 items-center justify-center gap-[var(--rh-sizing-base-module-0-5)] pl-[var(--rh-sizing-base-module-1)]",
          editor !== "propertyType" && "pr-[var(--rh-sizing-base-module-1)]",
        )}>
          {editor === "overview" && visibleEditors.map((key) => (
            <NewYearFilterButton key={key} appearance="chip" onClick={() => openEditor(key)}>{editorLabels[key]}</NewYearFilterButton>
          ))}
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
            <InputNumberRange aria-label={`Диапазон: ${editorLabels[editor].toLowerCase()}`} orientation={isMobile ? "stacked" : "inline"} appearance="neutral" focusBorder="transparent" focusShadow="soft" hoverAppearance="white" size="lg" unit={isPrice ? "₽" : "м²"}
              startInputProps={{ "aria-label": isPrice ? "Цена от" : "Площадь от", value: rangeStart, placeholder: "от", groupThousands: isPrice, onChange: (event) => changeRange(event.target.value, rangeEnd) }}
              endInputProps={{ "aria-label": isPrice ? "Цена до" : "Площадь до", value: rangeEnd, placeholder: "до", groupThousands: isPrice, onChange: (event) => changeRange(rangeStart, event.target.value) }}
            />
          )}
        </div>
        {editor === "roominess" && values.roominess.length > 0 && <NewYearFilterButton className="new-year-search-reset" layout="icon" aria-label="Сбросить комнаты" icon={<X aria-hidden="true" />} onClick={() => updateValues({ roominess: [] })} />}
        {(editor === "area" || editor === "price") && (rangeStart || rangeEnd) && <NewYearFilterButton className="new-year-search-reset" layout="icon" aria-label="Сбросить диапазон" icon={<X aria-hidden="true" />} onClick={() => changeRange("", "")} />}
        {editor !== "propertyType" && <NewYearFilterButton className="new-year-search-done" layout="content" icon={<Check aria-hidden="true" />} onClick={closeEditor}>Готово</NewYearFilterButton>}
      </> : <>
        <NewYearFilterButton className="new-year-search-filters-button" aria-label="Фильтры" icon={<Settings2 aria-hidden="true" />} onClick={openFilters}>
          <span className="new-year-search-filters-label">Фильтры</span>
        </NewYearFilterButton>
        {isMobile ? <NewYearFilterButton className="new-year-search-summary" aria-label="Настроить быстрые фильтры" onClick={(event) => openEditor("overview", event)}>{summary}</NewYearFilterButton> : visibleEditors.map((key) => (
          <NewYearFilterButton key={key} aria-label={key === "roominess" ? "Количество комнат" : editorLabels[key]} onClick={(event) => openEditor(key, event)}>{summaries[key]}</NewYearFilterButton>
        ))}
        {isFilterModified && <NewYearFilterButton layout="icon" icon={<X aria-hidden="true" />} aria-label="Очистить фильтры" onClick={resetFilters} />}
      </>}
      </div>
    {(!isMobile || !editor) && (
      <div
        data-visible={hasSearchParameters || undefined}
        className="new-year-search-save absolute isolate left-1/2 top-[calc(100%+var(--rh-sizing-base-module-0-5))] mt-[var(--rh-sizing-base-module-0-5)] -translate-x-1/2 rounded-full p-[var(--rh-sizing-base-module-0-25)]"
      >
        <NewYearFilterButton layout="content" icon={<Search aria-hidden="true" />} disabled={!canSaveSearch} inert={!hasSearchParameters} onClick={saveSearch}>
          Сохранить поиск
        </NewYearFilterButton>
      </div>
    )}
    </div>
  );
}

/** Independent experimental presentation; ObjectFilter supplies the shared filter behavior. */
export function NewYearSearchBar(props: ObjectFilterProps) {
  return <ObjectFilter {...props} surface="transparent" showFilterActions={false} showSelectedFilters={false} renderControls={(context) => <NewYearSearchControls {...context} />} />;
}
