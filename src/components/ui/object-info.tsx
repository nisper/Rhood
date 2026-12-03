import * as React from "react";
import {
  BookmarkPlus,
  ChevronUp,
  Flame,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ButtonFavorite } from "@/components/ui/button-favorite";
import { Chip } from "@/components/ui/chip";
import { Comments } from "@/components/ui/comments";
import { Drawer, DrawerContainer } from "@/components/ui/drawer";
import { ExpandableContent } from "@/components/ui/expandable-content";
import { IconButton } from "@/components/ui/icon-button";
import { ObjectBuyersV2 } from "@/components/ui/object-buyers";
import { ToggleChip } from "@/components/ui/toggle-chip";
import { cn } from "@/lib/utils";

type ObjectInfoProps = React.ComponentProps<"article"> & {
  address?: string;
  indicatorTraits?: string[];
  onClose?: () => void;
  phone?: string | null;
  presentation?: "inline" | "drawer";
  source?: string;
  sourceHref?: string;
};

function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const nationalNumber = digits.length === 11 && (digits[0] === "7" || digits[0] === "8")
    ? digits.slice(1)
    : digits.length === 10 ? digits : null;

  if (!nationalNumber) return phone;
  return `+7 ${nationalNumber.slice(0, 3)} ${nationalNumber.slice(3, 6)} ${nationalNumber.slice(6, 8)} ${nationalNumber.slice(8)}`;
}

const galleryImage = "/Rhood/assets/object-gallery-5.png";
const objectDescription = `✨ Квартира-мечта с дизайнерским ремонтом в ЖК закрытого типа! ✨
Продается роскошная квартира в Тюмени по адресу: ул. Невская, 109. Это идеальное сочетание стиля, комфорта и продуманной до мелочей эргономики.
🏙 О КВАРТИРЕ: Общая концепция интерьера выполнена в современном стиле с использованием премиальных материалов. Площадь квартиры 80 кв.м. + 9 кв.м. балкон
Кухня-гостиная (30 кв.м): Сердце дома с кухонным островом, отдельной обеденной зоной и трехметровым диваном. Установлен встроенный шкаф и парящая мебель.
Мастер-спальня: Просторная зона отдыха с кроватью 2х2 (подъемный механизм) и вместительным шкафом.
Две детские комнаты: Полностью укомплектованы встроенными шкафами-купе и оборудованными рабочими местами для учебы и компьютеров.
Утепленный балкон (9 кв.м): Полноценная комната, зонированная под кабинет и место для отдыха.
Удобства: Два санузла в керамограните, отдельная постирочная со стиральной и сушильной машинами Bosch.
🛠 ТЕХНИЧЕСКОЕ ОСНАЩЕНИЕ И ОТДЕЛКА:
Техника: Полный комплект встроенной техники Bosch (посудомоечная машина, холодильник, варочная панель, микроволновка, духовой шкаф), робот пылесос.
Стены, пол и двери: Стены — высококачественная покраска и декоративная штукатурка. На полу — износостойкий кварцвинил единым контуром. Двери скрытого монтажа на алюминиевом профиле премиум уровня.
Климат: Теплые полы (прихожая, санузлы, балкон). Установлен кондиционер в гостиной, во всех комнатах подготовлены трассы под сплит-системы.
Мебель: Все позиции изготовлены на заказ.
📍 ИНФРАСТРУКТУРА И ЛОКАЦИЯ: Квартира расположена в закрытом жилом комплексе с безопасной территорией.
Для детей: Детский сад всего в 100 метрах, школа — в 500 метрах.
Шопинг: Магазины прямо в доме, в шаговой доступности ТРЦ «Колумб».
Транспорт: Удобная развязка, быстрый выезд на окружную дорогу и всего 10 минут до центра города.
🎁 БОНУС: Вся мебель и техника (кроме телевизоров) остаются новым владельцам.`;

/**
 * Составная информация об объекте. В presentation="drawer" самостоятельно открывается в боковой панели.
 * Figma: https://www.figma.com/design/a0woN7V2kVcvxLLABs6sSs/%25D0%2592%25D1%258B%25D0%25B4%25D0%25B0%25D1%2587%25D0%25B0?node-id=24335-23012
 */
function ObjectInfo({ address = "Тюмень, улица Василия Малкова, 21", className, indicatorTraits = [], onClose, phone, presentation = "inline", source = "Домклик", sourceHref = "https://domclick.ru", ...props }: ObjectInfoProps) {
  const [callStatus, setCallStatus] = React.useState("Не выбрано");
  const [drawerOpen, setDrawerOpen] = React.useState(true);

  if (presentation === "drawer") {
    return (
      <DrawerContainer>
        <Drawer
          closeButton={false}
          header={false}
          maxWidth={884}
          onOpenChange={setDrawerOpen}
          onTransitionEnd={() => {
            if (!drawerOpen) onClose?.();
          }}
          open={drawerOpen}
          title="Информация об объекте"
        >
          <ObjectInfo
            {...props}
            address={address}
            className={cn("min-h-full w-full rounded-none", className)}
            indicatorTraits={indicatorTraits}
            onClose={() => setDrawerOpen(false)}
            phone={phone}
            source={source}
            sourceHref={sourceHref}
          />
        </Drawer>
      </DrawerContainer>
    );
  }

  return (
    <article
      className={cn(
        "w-[884px] overflow-hidden rounded-[var(--rh-sizing-border-radius-modal)] bg-[var(--rh-theme-fill-contrast-static)]",
        className,
      )}
      {...props}
    >
      <ObjectInfoHeader onClose={onClose} />

      <div className="overflow-hidden rounded-t-[28px] bg-[var(--rh-theme-fill-contrast-static)]">
        {indicatorTraits.length > 0 && (
          <div
            aria-label="Признаки объявления"
            className="flex flex-nowrap items-center gap-4 px-4 pt-3 pb-[40px] rh-typography-b2 text-[var(--rh-theme-text-neutral-primary)]"
            role="group"
            style={{
              backgroundColor: "#EBD7C3",
            }}
          >
            <p className="flex items-center gap-1 whitespace-nowrap">
              <Flame aria-hidden="true" className="size-5 shrink-0 text-[#C09D7A]" fill="currentColor" />
              <span>{indicatorTraits.join(" ∙ ")}</span>
            </p>
          </div>
        )}

        <div className={cn("grid grid-cols-[minmax(0,564px)_320px] items-start rounded-[27px] bg-[var(--rh-theme-fill-contrast-static)] pt-4", indicatorTraits.length > 0 && "-mt-7")}>
          <main className="grid min-w-0 gap-8 px-4 pb-6">
            <ObjectGallery />
            <ObjectBuyersV2 />
            <section className="grid gap-4" aria-labelledby="object-description">
              <h2 className="rh-typography-h4" id="object-description">Описание</h2>
              <ExpandableContent collapsedHeight={100}>
                <p className="rh-typography-b1 whitespace-pre-wrap text-[var(--rh-theme-text-neutral-primary)]">
                  {objectDescription}
                </p>
              </ExpandableContent>
            </section>
            <Comments />
          </main>

          <ObjectInfoSidebar
            address={address}
            callStatus={callStatus}
            onCallStatusChange={setCallStatus}
            phone={phone}
            source={source}
            sourceHref={sourceHref}
          />
        </div>
      </div>
    </article>
  );
}

function ObjectInfoHeader({ onClose }: { onClose?: () => void }) {
  return (
    <header className="flex items-center gap-2 bg-[var(--rh-theme-fill-contrast-static)] px-4 pt-2">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <ButtonFavorite appearance="ghost" iconOnly={false} size="sm" />
        <Button appearance="ghost" endIcon={false} size="sm" startIcon={<img alt="" className="size-5 max-w-none shrink-0" src="/Rhood/assets/object-info-header-layers.svg" />}>
          В подборку
        </Button>
        <Button appearance="ghost" endIcon={false} size="sm" startIcon={<img alt="" className="size-5 max-w-none shrink-0" src="/Rhood/assets/object-info-header-duplicate.svg" />}>
          Это дубль
        </Button>
        <Button appearance="ghost" endIcon={false} size="sm" startIcon={<img alt="" className="size-5 max-w-none shrink-0" src="/Rhood/assets/object-info-header-external-link.svg" />}>
          В отдельном окне
        </Button>
      </div>
      <IconButton aria-label="Закрыть информацию об объекте" appearance="ghost" icon={<img alt="" src="/Rhood/assets/object-info-header-close.svg" />} onClick={onClose} />
    </header>
  );
}

function ObjectGallery() {
  return (
    <section className="grid gap-2" aria-label="Галерея объекта">
      <div className="aspect-video overflow-hidden rounded-[var(--rh-sizing-border-radius-lg)] bg-[var(--rh-theme-fill-neutral)]">
        <img alt="Фотография объекта" className="size-full object-cover" src={galleryImage} />
      </div>
    </section>
  );
}

function ObjectLocation({ address }: { address: string }) {
  return (
    <section aria-label="Расположение объекта" className="grid w-full min-w-0 gap-2">
      <a
        aria-label="Открыть расположение объекта на карте"
        className="block cursor-pointer overflow-hidden rounded-[var(--rh-sizing-border-radius-lg)]"
        href={`https://yandex.ru/maps/?text=${encodeURIComponent(address)}`}
        rel="noreferrer"
        target="_blank"
      >
        <img
          alt="Карта расположения объекта"
          className="h-[100px] w-full scale-[1.2] object-cover"
          src="/Rhood/assets/object-location-map.png"
        />
      </a>
    </section>
  );
}

function ObjectInfoSidebar({ address, callStatus, onCallStatusChange, phone, source, sourceHref }: { address: string; callStatus: string; onCallStatusChange: (status: string) => void; phone?: string | null; source: string; sourceHref: string }) {
  const statuses = ["Не выбрано", "Не отвечает", "Думает", "Отказ", "Другое АН"];

  return (
    <aside className="sticky top-0 grid min-w-0 gap-5 px-3 pb-5" aria-label="Сводка объекта">
      <div className="flex flex-wrap gap-2">
        <Chip appearance="muted" color="success" icon={false} remove={false} size="sm">Уникальный</Chip>
        <Chip appearance="muted" color="neutral" icon={false} remove={false} size="sm">Предчистовая отделка</Chip>
      </div>

      <section className="grid gap-2" aria-labelledby="object-summary">
        <div className="flex flex-wrap items-start gap-2">
          <div>
            <p className="text-[24px] font-semibold leading-8 tracking-[-0.24px] text-[var(--rh-theme-text-neutral-primary)]">5 700 000 ₽</p>
            <p className="rh-typography-b1 text-[var(--rh-theme-text-neutral-secondary)]">136 038 ₽/м²</p>
          </div>
          <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-[var(--rh-sizing-border-radius-md)] bg-[var(--rh-theme-fill-error-light)] text-[var(--rh-theme-text-error)]" title="Цена выросла">
            <ChevronUp aria-hidden="true" className="size-5" strokeWidth={2} />
          </span>
        </div>
        <h2 className="rh-typography-b1" id="object-summary">41,9 м², 1к квартира, этаж 15/16, 2015&nbsp;год</h2>
      </section>

      <section className="-mt-2 grid gap-3" aria-label="Контакт продавца">
        <p className="rh-typography-b1 text-[var(--rh-theme-text-neutral-primary)]">{address}</p>
        <ObjectLocation address={address} />
        <div className="grid gap-0.5">
          <p className="rh-typography-b1"><a className="cursor-pointer text-[var(--rh-theme-text-brand)] underline" href={sourceHref} rel="noreferrer" target="_blank">{source}</a>, Частное лицо</p>
          <p className="rh-typography-b2 text-[var(--rh-theme-text-neutral-secondary)]">Последний звонок 15 ч 20 мин назад</p>
        </div>
        <Button
          className="w-full"
          endIcon={false}
          onClick={!phone ? () => window.open(sourceHref, "_blank", "noopener,noreferrer") : undefined}
          startIcon={false}
        >
          {phone ? formatPhone(phone) : "Посмотреть на агрегаторе"}
        </Button>
      </section>

      <section className="grid gap-2" aria-labelledby="call-status">
        <p className="rh-typography-b2 text-[var(--rh-theme-text-neutral-secondary)]" id="call-status">Статус последнего звонка</p>
        <div className="flex flex-wrap gap-2">
          {statuses.map((status) => (
            <ToggleChip checked={callStatus === status} icon={false} key={status} onClick={() => onCallStatusChange(status)} size="md">{status}</ToggleChip>
          ))}
        </div>
      </section>

      <div className="grid gap-1 rounded-[var(--rh-sizing-border-radius-xlg)] bg-[var(--rh-theme-surface-under-islands)] p-1">
        <Button appearance="contrast" className="w-full" endIcon={false} startIcon={<BookmarkPlus aria-hidden="true" strokeWidth={2} />}>Сохранить в космос</Button>
        <p className="text-center rh-typography-b2 text-[var(--rh-theme-text-neutral-secondary)]">Мы сразу создадим заявку и объект</p>
      </div>
    </aside>
  );
}

export { ObjectInfo };
export type { ObjectInfoProps };
