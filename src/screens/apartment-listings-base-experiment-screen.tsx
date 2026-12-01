import * as React from "react";
import { MainHeader } from "@/components/ui/main-header";
import { ObjectFilter, type ObjectFilterValues } from "@/components/ui/object-filter";
import { ExperimentalObjectCard as ObjectCard } from "@/screens/experimental-object-card";
import { Pagination } from "@/components/ui/pagination";
import { Footer } from "@/components/ui/footer";
import flatListings from "@/data/mock/real-estate-flat-listings.json";
import houseListings from "@/data/mock/real-estate-house-listings.json";
import landListings from "@/data/mock/real-estate-land-listings.json";
import "./apartment-listings-base-experiment.css";

const photos = ["object-gallery-2.png", "object-gallery-3.png", "object-gallery-4.png", "obj-livingroom.jpg"];
const pageSize = 20;
const sources: Record<string, string> = { AVITO: "Авито", CIAN: "Циан", DOMCLICK: "Домклик", YANDEX: "Яндекс Недвижимость" };
const datasets = { "Квартиры": flatListings, "Дома": houseListings, "Участки": landListings };
type Listing = (typeof flatListings)[number] | (typeof houseListings)[number] | (typeof landListings)[number];
const rubles = (value: number) => `${value.toLocaleString("ru-RU")} ₽`;

export function ApartmentListingsBaseExperimentScreen() {
  const [propertyType, setPropertyType] = React.useState<keyof typeof datasets>("Квартиры");
  const [filters, setFilters] = React.useState<ObjectFilterValues | null>(null);
  const [currentPage, setCurrentPage] = React.useState(1);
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
  const totalPages = Math.ceil(listings.length / pageSize);
  const visible = listings.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  return (
    <div className="base-experiment">
      <MainHeader contentWidth="full" logoHref="/Rhood/" navItems={[
        { label: "Набор базы", active: true, href: "?view=apartment-listings-base-experiment" },
        { label: "Мои объекты", href: "?view=my-listings" }, { label: "Подборки" }, { label: "Избранное" },
        { label: "Расширение" }, { label: "Архив", href: "?view=archive" },
      ]} />
      <div className="base-experiment-filters">
        <ObjectFilter contentWidth="none" filters={["propertyType", "roominess", "area", "price", "source", "author"]}
          propertyType={propertyType} onPropertyTypeChange={value => { setPropertyType(value as keyof typeof datasets); setCurrentPage(1); }}
          onValuesChange={value => { setFilters(value); setCurrentPage(1); }} />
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
                sourceHref={listing.url ?? undefined} subway={false} notForClient={false} />
            ))}
          </div>
          {listings.length === 0 && <p className="rh-typography-b1">По этим условиям ничего не найдено. Попробуй изменить фильтры.</p>}
          {totalPages > 1 && <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />}
        </section>
      </main>
      <Footer className="mt-8" />
    </div>
  );
}
