import * as React from "react";
import { Footer } from "@/components/ui/footer";
import { MainHeader } from "@/components/ui/main-header";
import { ToggleChip } from "@/components/ui/toggle-chip";
import { Select } from "@/components/ui/select";
import { Menu } from "@/components/ui/menu";
import { MenuItemSingleSelect } from "@/components/ui/menu-item-single-select";
import { Table } from "@/components/ui/table";
import { TableRow } from "@/components/ui/table-row";
import { TableCell } from "@/components/ui/table-cell";
import { Link } from "@/components/ui/link";
import { ObjectInfo } from "@/components/ui/object-info";
import flatListings from "@/data/mock/real-estate-flat-listings.json";

const employees = ["Анна Смирнова", "Иван Петров", "Мария Иванова", "Алексей Соколов", "Екатерина Кузнецова", "Дмитрий Волков", "Ольга Морозова", "Андрей Новиков", "Елена Павлова", "Максим Фёдоров"];
const employeeObjects = employees.map((_, employeeIndex) => Array.from({ length: employeeIndex === 4 ? 30 : employeeIndex % 5 + 1 }, (_, objectIndex) => {
  const listing = flatListings[(employeeIndex * 5 + objectIndex) % flatListings.length];
  const cosmosPrice = Number(listing.price);
  return {
    listing,
    cosmosPrice,
    duplicatePrices: employeeIndex !== 4 && objectIndex % 3 === 0 ? [cosmosPrice] : [cosmosPrice, cosmosPrice + (objectIndex % 2 === 0 ? -300_000 : 300_000)],
  };
})).map((objects) => objects.filter((object) => object.duplicatePrices.some((price) => price !== object.cosmosPrice)));
const sources: Record<string, string> = { AVITO: "Авито", CIAN: "Циан", DOMCLICK: "Домклик", YANDEX: "Яндекс Недвижимость" };
const sourceOrigins: Record<string, string> = { AVITO: "https://www.avito.ru", CIAN: "https://www.cian.ru", DOMCLICK: "https://domclick.ru", YANDEX: "https://realty.yandex.ru" };
const listingHref = (listing: (typeof flatListings)[number]) => listing.url ? new URL(listing.url, sourceOrigins[listing.domain]).href : sourceOrigins[listing.domain];
function getActivity(day: number, employeeIndex: number) {
  const index = Math.max(0, employeeIndex);
  if (day % 4 === 0) return { calls: 0, selections: 0, added: 0, subscriptions: 0 };
  return {
    calls: index === 9 ? 0 : (day * (index + 3) + index) % (8 + index),
    selections: index === 8 || index === 9 ? 0 : (day + index * 3) % (index % 4 + 2),
    subscriptions: index === 4 || index === 9 ? 0 : day % (index + 3) === 0 ? 1 : 0,
    added: index === 2 || index === 6 || index === 9 ? 0 : day % (index + 2) === 0 ? index % 3 + 1 : 0,
  };
}
const today = new Date();
const iso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const startMonth = iso(new Date(today.getFullYear(), today.getMonth(), 1));
const endMonth = iso(new Date(today.getFullYear(), today.getMonth() + 1, 0));

const teamColumns: { key: keyof TeamMember; label: React.ReactNode }[] = [
  { key: "name", label: "Сотрудник" },
  { key: "subscriptions", label: <>Подписки<br />на поиск</> },
  { key: "calls", label: "Звонки" },
  { key: "selections", label: "Подборки" },
  { key: "added", label: <>Сохранили<br />в Космос</> },
  { key: "priceDifferences", label: <>Другая цена<br />на агрегаторе</> },
];

type TeamSort = { key: keyof TeamMember; direction: "asc" | "desc" };
const teamSortOptions: { label: string; value: TeamSort | null }[] = [
  { label: "Без сортировки", value: null },
  { label: "Сотрудник — А–Я", value: { key: "name", direction: "asc" } },
  { label: "Сотрудник — Я–А", value: { key: "name", direction: "desc" } },
  ...([
    ["subscriptions", "Подписки на поиск"],
    ["calls", "Звонки"],
    ["selections", "Подборки"],
    ["added", "Сохранили в Космос"],
    ["priceDifferences", "Другая цена на агрегаторе"],
  ] as const).flatMap(([key, label]) => [
    { label: `${label} — по убыванию`, value: { key, direction: "desc" as const } },
    { label: `${label} — по возрастанию`, value: { key, direction: "asc" as const } },
  ]),
];

const teamTableColumns = [
  { key: "number", alignment: "right", minWidth: 44 },
  { key: "name", alignment: "left", minWidth: 200 },
  { key: "subscriptions", alignment: "right", minWidth: 100 },
  { key: "calls", alignment: "right", minWidth: 80 },
  { key: "selections", alignment: "right", minWidth: 96 },
  { key: "added", alignment: "right", minWidth: 112 },
  { key: "priceDifferences", alignment: "right", minWidth: 128 },
] as const;

function EmployeePriceComparison({ listing, onOpen }: { listing: (typeof flatListings)[number]; onOpen: (listing: (typeof flatListings)[number]) => void }) {
  const basePrice = Number(listing.price);
  const specs = `${listing.roomCount === 0 ? "Студия" : `${listing.roomCount} ком.`}, ${listing.area.toLocaleString("ru-RU")} м², этаж ${listing.floor}/${listing.floorCount}`;
  const rows = ["AVITO", "CIAN", "DOMCLICK"].map((domain, index) => ({
    domain,
    offers: (domain === "CIAN" ? ["АН «СОВА»", "АН «Метрика»", "Частное лицо"] : ["Частное лицо"]).map((sellerType, offerIndex) => ({
      sellerType,
      price: basePrice + (index - 1) * 300_000 + offerIndex * 100_000,
      withdrawn: domain === "DOMCLICK" || (domain === "CIAN" && offerIndex === 1),
    })),
    sourceHref: domain === listing.domain ? listingHref(listing) : sourceOrigins[domain],
  }));

  return <section className="grid min-w-0 w-full gap-[var(--rh-sizing-base-module-1-5)]">
    <div className="grid grid-cols-[minmax(0,1fr)_max-content] items-start gap-[var(--rh-sizing-base-module-3)]">
      <p className="rh-typography-b2"><Link asButton size="b1m" onClick={() => onOpen(listing)}>{specs}</Link><br /><span className="rh-typography-b2 text-[var(--rh-theme-text-neutral-secondary)]">{listing.address}</span></p>
      <p className="rh-typography-b1m text-right tabular-nums" style={{ fontSize: 18, fontWeight: 600 }}>{basePrice.toLocaleString("ru-RU")} ₽</p>
    </div>
    <Table bordered={false} verticalBorders={false} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_max-content]" aria-label={`Предложения: ${listing.address}`}>
      <TableRow className="col-span-full grid grid-cols-subgrid">
        <TableCell role="head" type="text" width="fill" helpIcon={false} paddingX={false} compact>Агрегатор</TableCell>
        <TableCell role="head" type="text" width="fill" helpIcon={false} compact>Продавец</TableCell>
        <TableCell role="head" type="number" width="fill" helpIcon={false} paddingX={false} compact>Цена, ₽</TableCell>
      </TableRow>
      {rows.flatMap(({ domain, sourceHref, offers }) => offers.map(({ sellerType, price, withdrawn }, index) => <TableRow key={`${domain}-${index}`} className="col-span-full grid grid-cols-subgrid">
        <TableCell role="body" type="text" width="fill" paddingX={false} compact>{withdrawn ? `${sources[domain]} (снят с публикации)` : <Link size="b2" href={sourceHref} target="_blank" rel="noreferrer">{sources[domain]}</Link>}</TableCell>
        <TableCell role="body" type="text" width="fill" compact>{sellerType}</TableCell>
        <TableCell role="body" type="number" width="fill" paddingX={false} compact><span className={price > basePrice ? "text-[var(--rh-theme-text-success)]" : price < basePrice ? "text-[var(--rh-theme-text-error)]" : undefined}>{price.toLocaleString("ru-RU")}</span></TableCell>
      </TableRow>))}
    </Table>
  </section>;
}

function EmployeeExpansion({ open, employeeIndex, onOpen, headerRef, tableHeaderRef }: { open: boolean; employeeIndex: number; onOpen: (listing: (typeof flatListings)[number]) => void; headerRef: React.RefObject<HTMLDivElement | null>; tableHeaderRef: React.RefObject<HTMLDivElement | null> }) {
  const [rendered, setRendered] = React.useState(open);
  const rowRef = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    if (open && !rendered) {
      setRendered(true);
      return;
    }
    const row = rowRef.current;
    if (!row || !rendered) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (!open) setRendered(false);
      return;
    }

    const height = row.getBoundingClientRect().height;
    const animation = row.animate(
      open ? [{ height: "0px", opacity: 0 }, { height: `${height}px`, opacity: 1 }]
        : [{ height: `${height}px`, opacity: 1 }, { height: "0px", opacity: 0 }],
      { duration: 180, easing: "ease-out", fill: "both" },
    );
    void animation.finished.then(() => {
      if (open) animation.cancel();
      else setRendered(false);
    }).catch(() => {});
    return () => animation.cancel();
  }, [open, rendered]);

  React.useLayoutEffect(() => {
    const content = rowRef.current;
    const header = headerRef.current;
    if (!open || !rendered || !content || !header) return;
    let frame = 0;
    let offset = 0;
    const update = () => {
      frame = 0;
      const rect = content.getBoundingClientRect();
      const headerRect = header.getBoundingClientRect();
      const originalTop = headerRect.top - offset;
      const tableHeadRect = tableHeaderRef.current?.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(header).getPropertyValue("--rh-sizing-base-module-1"));
      const pinnedTop = tableHeadRect && tableHeadRect.top <= gap + 1 ? tableHeadRect.bottom + 1 : 1;
      // Table's horizontal scroller requires translating the active row to follow page scrolling.
      offset = Math.max(0, Math.min(pinnedTop - originalTop, rect.bottom - headerRect.height - originalTop));
      header.style.transform = `translateY(${offset}px)`;
      const inset = Math.min(rect.height, Math.max(0, originalTop + offset + headerRect.height - rect.top));
      content.style.clipPath = inset > 0 ? `inset(${inset}px 0 0 0)` : "";
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(content);
    observer.observe(header);
    if (tableHeaderRef.current) observer.observe(tableHeaderRef.current);
    update();
    return () => {
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      content.style.removeProperty("clip-path");
      header.style.removeProperty("transform");
    };
  }, [open, rendered, headerRef, tableHeaderRef]);

  if (!rendered) return null;

  return <TableRow ref={rowRef} className="overflow-hidden bg-[var(--rh-theme-surface-bg)]" id={`employee-listings-${employeeIndex}`} aria-label={`Объекты: ${employees[employeeIndex]}`} aria-hidden={!open} inert={!open}>
    <TableCell type="text" role="body" width="fill" custom aria-colspan={7} className="p-[var(--rh-sizing-base-module-3)] pl-[calc(var(--spacing)*13)]">
    <div className="flex min-w-0 w-full flex-col gap-[var(--rh-sizing-base-module-4)]">
      {employeeObjects[employeeIndex].map(({ listing }) => <EmployeePriceComparison key={listing.id} listing={listing} onOpen={onOpen} />)}
      {employeeObjects[employeeIndex].length === 0 && <p className="rh-typography-b2">Объектов с другой ценой на агрегаторе нет</p>}
    </div>
    </TableCell>
  </TableRow>;
}

type TeamMember = {
  name: string;
  subscriptions: number;
  calls: number;
  selections: number;
  added: number;
  priceDifferences: number;
};

function EmployeeTableRows({ member, index, open, onToggle, onOpen, tableHeaderRef }: { member: TeamMember; index: number; open: boolean; onToggle: () => void; onOpen: (listing: (typeof flatListings)[number]) => void; tableHeaderRef: React.RefObject<HTMLDivElement | null> }) {
  const headerRef = React.useRef<HTMLDivElement>(null);
  const employeeIndex = employees.indexOf(member.name);
  return <>
    <TableRow
      ref={headerRef}
      className={open ? "relative z-20 cursor-pointer bg-[var(--rh-theme-surface-bg)]" : undefined}
      hover
      tabIndex={0}
      aria-expanded={open}
      aria-controls={`employee-listings-${employeeIndex}`}
      onClick={onToggle}
      onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onToggle(); } }}
    >
      <TableCell column="number" type="number" role="body" width={44}>{index + 1}</TableCell>
      <TableCell column="name" type="text" role="body" width="fill">{member.name}</TableCell>
      {[member.subscriptions, member.calls, member.selections, member.added, member.priceDifferences].map((value, metricIndex) => <TableCell key={teamTableColumns[metricIndex + 2].key} column={teamTableColumns[metricIndex + 2].key} type="number" role="body" width={teamTableColumns[metricIndex + 2].minWidth}>{value}</TableCell>)}
    </TableRow>
    <EmployeeExpansion open={open} employeeIndex={employeeIndex} onOpen={onOpen} headerRef={headerRef} tableHeaderRef={tableHeaderRef} />
  </>;
}

export function MockCrewScreen() {
  const tableHeaderRef = React.useRef<HTMLDivElement>(null);
  const [teamSort, setTeamSort] = React.useState<TeamSort | null>(null);
  const [sortOpen, setSortOpen] = React.useState(false);
  const selectedSortOption = teamSortOptions.find(({ value }) => value?.key === teamSort?.key && value?.direction === teamSort?.direction);
  const [expandedEmployee, setExpandedEmployee] = React.useState<string | null>(null);
  const [selectedListing, setSelectedListing] = React.useState<(typeof flatListings)[number] | null>(null);
  const [start, setStart] = React.useState(startMonth);
  const [end, setEnd] = React.useState(endMonth);
  const [period, setPeriod] = React.useState("Месяц");
  function choosePeriod(value: string) {
    setPeriod(value);
    if (value === "Месяц") { setStart(startMonth); setEnd(endMonth); }
    else {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - 6);
      setStart(iso(weekStart));
      setEnd(iso(today));
    }
  }
  const days = React.useMemo(() => {
    const result: number[] = [];
    const cursor = new Date(`${start}T12:00:00`);
    const last = new Date(`${end}T12:00:00`);
    while (cursor <= last && result.length < 366) {
      const day = cursor.getDate();
      result.push(day);
      cursor.setDate(day + 1);
    }
    return result;
  }, [start, end]);
  const team = employees.map((name, index) => ({ name, priceDifferences: employeeObjects[index].length, ...days.reduce((sum, day) => {
    const activity = getActivity(day, index);
    return { calls: sum.calls + activity.calls, selections: sum.selections + activity.selections, added: sum.added + activity.added, subscriptions: sum.subscriptions + activity.subscriptions };
  }, { calls: 0, selections: 0, added: 0, subscriptions: 0 }) }));
  const sortedTeam = teamSort ? [...team].sort((first, second) => {
    const comparison = teamSort.key === "name" ? first.name.localeCompare(second.name, "ru") : first[teamSort.key] - second[teamSort.key];
    return teamSort.direction === "asc" ? comparison : -comparison;
  }) : team;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--rh-theme-surface-bg)] text-[var(--parser-text-neutral-primary)]">
      <MainHeader contentWidth="container" logoHref="/Rhood/" navItems={[
        { label: "Набор базы", href: "?view=apartment-listings" }, { label: "Мои объекты", href: "?view=my-listings" },
        { label: "Моя команда", href: "?view=mock-crew", active: true }, { label: "Подборки" }, { label: "Избранное" },
        { label: "Расширение" }, { label: "Архив", href: "?view=archive" },
      ]} />
      <main className="rhood-layout-container flex-1 py-8">
        <h1 className="rh-typography-h2 font-[500]">Моя команда</h1>
        <div className="mt-8 mb-4 flex flex-wrap items-center gap-2" aria-label="Период и сортировка">
            {["Месяц", "Неделя"].map((value) => <ToggleChip key={value} size="md" icon={false} checked={period === value} onCheckedChange={() => choosePeriod(value)}>{value}</ToggleChip>)}
          <Select
            label={false}
            size="sm"
            appearance="ghost"
            role="button"
            tabIndex={0}
            aria-label={`Сортировка: ${selectedSortOption?.label ?? "Без сортировки"}`}
            aria-haspopup="menu"
            aria-expanded={sortOpen}
            expanded={sortOpen}
            onExpandedChange={setSortOpen}
            value={teamSort ? selectedSortOption?.label : "Сортировка"}
            onClick={() => setSortOpen((open) => !open)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSortOpen((open) => !open); }
              if (event.key === "Escape") setSortOpen(false);
            }}
            menu={<Menu role="menu" aria-label="Сортировка сотрудников">
              {teamSortOptions.map((option) => {
                const selectOption = () => { setTeamSort(option.value); setSortOpen(false); };
                return <MenuItemSingleSelect
                  key={option.label}
                  role="menuitemradio"
                  aria-checked={option === selectedSortOption}
                  tabIndex={0}
                  icon={false}
                  startIcon={false}
                  rightSlot={false}
                  secondaryText={false}
                  selected={option === selectedSortOption}
                  onClick={(event) => { event.stopPropagation(); selectOption(); }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); event.stopPropagation(); selectOption(); }
                    if (event.key === "Escape") setSortOpen(false);
                  }}
                >{option.label}</MenuItemSingleSelect>;
              })}
            </Menu>}
          />
        </div>
        <Table bordered verticalBorders stickyHeader stickyHeaderOffset="var(--rh-sizing-base-module-1)" columns={teamTableColumns} aria-label="Сотрудники команды">
          <TableRow ref={tableHeaderRef}>
            <TableCell column="number" type="number" role="head" width={44} helpIcon={false}>№</TableCell>
            {teamColumns.map(({ key, label }, columnIndex) => <TableCell key={key} column={key} type={key === "name" ? "text" : "number"} role="head" width={key === "name" ? "fill" : teamTableColumns[columnIndex + 1].minWidth} helpIcon={false}>{label}</TableCell>)}
          </TableRow>
          {sortedTeam.map((member, index) => <EmployeeTableRows key={member.name} member={member} index={index} open={expandedEmployee === member.name} onToggle={() => setExpandedEmployee((current) => current === member.name ? null : member.name)} onOpen={setSelectedListing} tableHeaderRef={tableHeaderRef} />)}
        </Table>
      </main>
      <Footer />
      {selectedListing && <ObjectInfo key={selectedListing.id} presentation="drawer" address={selectedListing.address} phone={selectedListing.phone} source={sources[selectedListing.domain]} sourceHref={listingHref(selectedListing)} onClose={() => setSelectedListing(null)} />}
    </div>
  );
}
