import * as React from "react";
import { Map, Minus, Plus, X } from "lucide-react";
import { MainHeader } from "@/components/ui/main-header";
import { ObjectFilter, type ObjectFilterValues } from "@/components/ui/object-filter";
import { ObjectCard } from "@/components/ui/object-card";
import { MapPriceTag } from "@/components/ui/map-price-tag";
import { IconButton } from "@/components/ui/icon-button";
import { Button } from "@/components/ui/button";
import { ObjectInfo } from "@/components/ui/object-info";
import flatListings from "@/data/mock/real-estate-flat-listings.json";
import houseListings from "@/data/mock/real-estate-house-listings.json";
import landListings from "@/data/mock/real-estate-land-listings.json";
import "./apartment-listings-base-experiment.css";

const photos = ["object-gallery-2.png", "object-gallery-3.png", "object-gallery-4.png", "obj-livingroom.jpg"];
const sources: Record<string, string> = { AVITO: "Авито", CIAN: "Циан", DOMCLICK: "Домклик", YANDEX: "Яндекс Недвижимость" };
const datasets = { "Квартиры": flatListings, "Дома": houseListings, "Участки": landListings };
type Listing = (typeof flatListings)[number] | (typeof houseListings)[number] | (typeof landListings)[number];
const rubles = (value: number) => value >= 1_000_000 ? `${Number((value / 1_000_000).toFixed(2)).toLocaleString("ru-RU")} млн ₽` : `${value.toLocaleString("ru-RU")} ₽`;

export function ApartmentListingsBaseExperimentScreen() {
  const [propertyType, setPropertyType] = React.useState<keyof typeof datasets>("Квартиры");
  const [filters, setFilters] = React.useState<ObjectFilterValues | null>(null);
  const [selected, setSelected] = React.useState<Listing | null>(null);
  const [hovered, setHovered] = React.useState<string | null>(null);
  const [mapOpen, setMapOpen] = React.useState(false);
  const [zoom, setZoom] = React.useState(1);
  const [limit, setLimit] = React.useState(18);
  const listings = datasets[propertyType].filter((listing) => {
    if (!filters) return true;
    if (filters.roominess.length && !filters.roominess.some((room) => room === "Студия" ? listing.roomCount === 0 : room === "4+" ? (listing.roomCount ?? 0) >= 4 : listing.roomCount === Number(room))) return false;
    if (filters.areaStart && listing.area < Number(filters.areaStart)) return false;
    if (filters.areaEnd && listing.area > Number(filters.areaEnd)) return false;
    if (filters.priceStart && Number(listing.price) < Number(filters.priceStart)) return false;
    if (filters.priceEnd && Number(listing.price) > Number(filters.priceEnd)) return false;
    if (filters.source.length && !filters.source.includes(sources[listing.domain])) return false;
    if (filters.author.length && !filters.author.includes(listing.author === "OWNER" ? "Частное лицо" : "Агентство")) return false;
    if (filters.city.length && !filters.city.some(city => listing.address.toLowerCase().includes(city.toLowerCase()))) return false;
    return true;
  });
  const visible = listings.slice(0, limit);
  return (
    <div className="base-experiment">
      <MainHeader contentWidth="full" logoHref="/Rhood/" navItems={[
        { label: "Набор базы", active: true, href: "?view=apartment-listings-base-experiment" },
        { label: "Мои объекты", href: "?view=my-listings" }, { label: "Моя команда", href: "?view=mock-crew" }, { label: "Подборки" }, { label: "Избранное" },
        { label: "Расширение" }, { label: "Архив", href: "?view=archive" },
      ]} />
      <div className="base-experiment-filters">
        <ObjectFilter contentWidth="none" filters={["propertyType", "roominess", "area", "price", "source", "author"]}
          propertyType={propertyType} onPropertyTypeChange={value => { setPropertyType(value as keyof typeof datasets); setLimit(18); }}
          onValuesChange={value => { setFilters(value); setLimit(18); }} />
      </div>
      <main className="base-experiment-results">
        <section className="base-experiment-list" aria-label="Объекты недвижимости">
          <h1 className="rh-typography-h4-sans">{listings.length} объектов в Тюмени</h1>
          <div className="base-experiment-cards">
            {visible.map((listing, index) => (
              <ObjectCard key={listing.id} image={`/Rhood/assets/${photos[index % photos.length]}`} imageAlt={listing.address}
                address={listing.address} details={listing.type === "LAND" ? `Участок, ${listing.area} сот.` : `${listing.roomCount === 0 ? "Ст." : `${listing.roomCount ?? ""} ком.`}, ${listing.area} м², этаж ${listing.floor}/${listing.floorCount}`}
                price={rubles(Number(listing.price))} pricePerM2={`${Math.round(Number(listing.price) / listing.area).toLocaleString("ru-RU")} ₽/${listing.type === "LAND" ? "сот." : "м²"}`}
                source={sources[listing.domain]} author={listing.clientName ?? "Частное лицо"}
                publishedAt={new Date(listing.publishedAt).toLocaleDateString("ru-RU")}
                sourceHref={listing.url ?? undefined} subway={false} notForClient={false}
                onMouseEnter={() => setHovered(listing.id)} onMouseLeave={() => setHovered(null)}
                onDetailsClick={() => setSelected(listing)} onCommentsClick={() => setSelected(listing)} />
            ))}
          </div>
          {listings.length === 0 && <p className="rh-typography-b1">По этим условиям ничего не найдено. Попробуй изменить фильтры.</p>}
          {limit < listings.length && <Button onClick={() => setLimit(value => value + 18)} startIcon={false} endIcon={false}>Показать ещё</Button>}
        </section>
        <aside className={`base-experiment-map${mapOpen ? " is-open" : ""}`} aria-label="Карта объектов">
          <div className="base-experiment-map-image" style={{ transform: `scale(${zoom})` }} />
          {visible.map((listing, index) => <div key={listing.id} className="base-experiment-marker" style={{ left: `${12 + ((index * 29) % 76)}%`, top: `${12 + ((index * 19) % 72)}%` }}>
            <MapPriceTag price={Number(listing.price)} selected={hovered === listing.id || selected?.id === listing.id} onClick={() => setSelected(listing)} />
          </div>)}
          <div className="base-experiment-map-tools">
            <IconButton aria-label="Увеличить карту" icon={<Plus />} appearance="contrast" onClick={() => setZoom(value => Math.min(2, value + .25))} disabled={zoom >= 2} />
            <IconButton aria-label="Уменьшить карту" icon={<Minus />} appearance="contrast" onClick={() => setZoom(value => Math.max(1, value - .25))} disabled={zoom <= 1} />
          </div>
          <div className="base-experiment-map-close"><IconButton aria-label="Закрыть карту" icon={<X />} onClick={() => setMapOpen(false)} appearance="contrast" /></div>
        </aside>
      </main>
      <div className="base-experiment-map-toggle"><Button startIcon={<Map />} endIcon={false} onClick={() => setMapOpen(value => !value)}>На карте</Button></div>
      {selected && <ObjectInfo key={selected.id} presentation="drawer" phone={selected.phone} source={sources[selected.domain]} sourceHref={selected.url ?? undefined} onClose={() => setSelected(null)} />}
    </div>
  );
}
