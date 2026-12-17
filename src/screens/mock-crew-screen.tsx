import * as React from "react";
import { Footer } from "@/components/ui/footer";
import { MainHeader } from "@/components/ui/main-header";
import { Search } from "@/components/ui/search";
import { ToggleChip } from "@/components/ui/toggle-chip";
import { Modal, ModalContainer } from "@/components/ui/modal";
import { ListItem } from "@/components/ui/list-item";
import { Table } from "@/components/ui/table";
import { TableRow } from "@/components/ui/table-row";
import { TableCell } from "@/components/ui/table-cell";
import { Link } from "@/components/ui/link";
import { Drawer, DrawerContainer } from "@/components/ui/drawer";

const employees = ["Анна Смирнова", "Иван Петров", "Мария Иванова", "Алексей Соколов", "Екатерина Кузнецова", "Дмитрий Волков", "Ольга Морозова", "Андрей Новиков", "Елена Павлова", "Максим Фёдоров"];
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

type TeamSortKey = "name" | "calls" | "selections" | "added" | "subscriptions";
const teamColumns: { key: TeamSortKey; label: React.ReactNode }[] = [
  { key: "name", label: "Сотрудник" },
  { key: "calls", label: "Звонки" },
  { key: "selections", label: "Подборки" },
  { key: "subscriptions", label: <>Подписки<br />на поиск</> },
  { key: "added", label: <>Сохранили<br />в Космос</> },
];

export function MockCrewScreen() {
  const [employee, setEmployee] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [employeePickerOpen, setEmployeePickerOpen] = React.useState(false);
  const [start, setStart] = React.useState(startMonth);
  const [end, setEnd] = React.useState(endMonth);
  const [panel, setPanel] = React.useState("");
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
  const [teamSort, setTeamSort] = React.useState<{ key: TeamSortKey; direction: "asc" | "desc" } | null>(null);
  const sortTeam = (key: TeamSortKey) => setTeamSort((current) => ({ key, direction: current?.key === key && current.direction === "asc" ? "desc" : "asc" }));
  const employeeIndex = employees.indexOf(employee);
  const selected = employeeIndex >= 0;
  const filteredEmployees = employees.filter((name) => name.toLowerCase().includes(search.trim().toLowerCase()));
  const openEmployeePicker = () => { setSearch(""); setEmployeePickerOpen(true); };
  const chooseEmployee = (name: string) => { setEmployee(name); setPanel(""); setEmployeePickerOpen(false); };
  const days = React.useMemo(() => {
    const result: { date: string; calls: number; selections: number; added: number }[] = [];
    const cursor = new Date(`${start}T12:00:00`);
    const last = new Date(`${end}T12:00:00`);
    while (cursor <= last && result.length < 366) {
      const day = cursor.getDate();
      result.push({ date: iso(cursor), ...getActivity(day, employeeIndex) });
      cursor.setDate(day + 1);
    }
    return result.reverse();
  }, [start, end, employeeIndex]);
  const totals = days.reduce((sum, day) => ({ calls: sum.calls + day.calls, selections: sum.selections + day.selections, added: sum.added + day.added }), { calls: 0, selections: 0, added: 0 });
  const columns = ["Дата", "Звонки", "Подборки", "Добавления в CRM"];
  const team = employees.map((name, index) => ({ name, ...days.reduce((sum, day) => {
    const activity = getActivity(Number(day.date.slice(-2)), index);
    return { calls: sum.calls + activity.calls, selections: sum.selections + activity.selections, added: sum.added + activity.added, subscriptions: sum.subscriptions + activity.subscriptions };
  }, { calls: 0, selections: 0, added: 0, subscriptions: 0 }) }));

  const sortedTeam = teamSort ? [...team].sort((a, b) => {
    const comparison = teamSort.key === "name" ? a.name.localeCompare(b.name, "ru") : a[teamSort.key] - b[teamSort.key];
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
        <Search className="mt-8" aria-label="Выбрать сотрудника" aria-haspopup="dialog" aria-expanded={employeePickerOpen} placeholder="Найти сотрудника" value={employee} clearButton onClear={() => { setEmployee(""); setPanel(""); }} readOnly onClick={openEmployeePicker} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openEmployeePicker(); } }} />
        <div className="mt-8 mb-4 flex items-center gap-2" aria-label="Период">
            {["Месяц", "Неделя"].map((value) => <ToggleChip key={value} size="sm" icon={false} checked={period === value} onCheckedChange={() => choosePeriod(value)}>{value}</ToggleChip>)}
        </div>
        {!selected ? <Table className="grid grid-cols-[minmax(0,1fr)_max-content_max-content_max-content_max-content]" bordered verticalBorders>
          <TableRow className="col-span-full grid grid-cols-subgrid">{teamColumns.map(({ key, label }) => <TableCell type="text" key={key} role="head" width={key === "name" ? "fill" : "content"} helpIcon={false} sort sortDirection={teamSort?.key === key ? teamSort.direction : undefined} aria-sort={teamSort?.key === key ? teamSort.direction === "asc" ? "ascending" : "descending" : "none"} tabIndex={0} onClick={() => sortTeam(key)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); sortTeam(key); } }}>{label}</TableCell>)}</TableRow>
          {sortedTeam.map((member) => <TableRow className="col-span-full grid grid-cols-subgrid" key={member.name}>
            <TableCell type="text" role="body" width="fill">{member.name}</TableCell>
            <TableCell type="number" role="body" width="fill">{member.calls}</TableCell>
            <TableCell type="number" role="body" width="fill">{member.selections}</TableCell>
            <TableCell type="number" role="body" width="fill">{member.subscriptions}</TableCell>
            <TableCell type="number" role="body" width="fill">{member.added}</TableCell>
          </TableRow>)}
        </Table> : <>
          <Table bordered verticalBorders>
            <TableRow>{columns.map((label) => <TableCell type="text" key={label} role="head" width="fill" helpIcon={label === "Добавления в CRM"} helpTooltip={label === "Добавления в CRM" ? "Учитываются только активные объекты" : undefined}>{label}</TableCell>)}</TableRow>
            <>
              <TableRow><TableCell type="text" role="body" width="fill">Итого за период</TableCell><TableCell type="number" role="body" width="fill">{totals.calls}</TableCell><TableCell type="number" role="body" width="fill">{totals.selections}</TableCell><TableCell type="text" role="body" width="fill">{totals.added ? <Link asButton onClick={() => setPanel("Объекты за период")}>{totals.added} ↗</Link> : 0}</TableCell></TableRow>
              {days.map((day) => <TableRow key={day.date}><TableCell type="text" role="body" width="fill" style={{ fontVariantNumeric: "tabular-nums" }}>{day.date.split("-").reverse().join(".")}</TableCell><TableCell type="number" role="body" width="fill">{day.calls}</TableCell><TableCell type="number" role="body" width="fill">{day.selections}</TableCell><TableCell type="text" role="body" width="fill">{day.added ? <Link asButton onClick={() => setPanel(`Объекты за ${day.date.split("-").reverse().join(".")}`)}>{day.added} ↗</Link> : 0}</TableCell></TableRow>)}
            </>
          </Table>
        </>}
      </main>
      <Footer />
      {employeePickerOpen && <ModalContainer><Modal title="Выбрать сотрудника" open onOpenChange={setEmployeePickerOpen}>
        <Search aria-label="Поиск сотрудника" placeholder="Найти сотрудника" state="focused" autoFocus value={search} onChange={(event) => setSearch(event.target.value)} />
        <div className="mt-4 flex h-[min(60svh,calc(var(--spacing)*140))] flex-col overflow-y-auto">
          {filteredEmployees.map((name) => <ListItem key={name} role="button" tabIndex={0} startIcon={false} secondaryText={false} iconButton={false} endIcon={false} button={false} selected={employee === name} onClick={() => chooseEmployee(name)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); chooseEmployee(name); } }}>{name}</ListItem>)}
          {filteredEmployees.length === 0 && <p className="rh-typography-b1 py-6 text-center text-[var(--rh-theme-text-neutral-secondary)]">Сотрудники не найдены</p>}
        </div>
      </Modal></ModalContainer>}
      {panel && <DrawerContainer><Drawer title={panel} open onOpenChange={(open) => { if (!open) setPanel(""); }}><div className="flex flex-col gap-4 p-6">{panel.startsWith("Объекты") ? <><p>Амурская, 39 · 2-комн., 57,9 м²</p><p className="rh-typography-b2 text-[var(--rh-theme-text-neutral-secondary)]">Связь с CRM в прототипе не подключена</p></> : <><p>Совпадения RHood</p><p>Амурская, 39 · 7 700 000 ₽ — цена ниже</p><p>Амурская, 39 · 8 000 000 ₽</p></>}</div></Drawer></DrawerContainer>}
    </div>
  );
}
