import type { ReactNode } from "react";
import { NewYearSearchBar } from "@/components/new-year/new-year-search-bar";

import { ApartmentListingsScreen } from "@/screens/apartment-listings-screen";

function renderWinterHeader({ title, filters, navigation }: { title: ReactNode; filters: ReactNode; navigation: ReactNode }) {
  return (
    <>
    <section className="relative isolate flex h-[300px] w-full min-w-0 flex-col pb-[var(--rh-sizing-border-radius-modal)]">
      <img
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover object-center"
        src="/Rhood/assets/new-year-city.png"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-28"
        style={{
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          maskImage: "linear-gradient(to bottom, black 50%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 50%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background: "linear-gradient(180deg, color-mix(in srgb, var(--rh-palette-blue-grey-700) 75%, transparent), color-mix(in srgb, var(--rh-palette-blue-grey-700) 30%, transparent) 20%, transparent 45%), linear-gradient(0deg, color-mix(in srgb, var(--rh-palette-blue-grey-700) 60%, transparent), color-mix(in srgb, var(--rh-palette-blue-grey-700) 15%, transparent) 35%, transparent 65%)",
        }}
      />
      <div className="relative z-10 shrink-0 pt-[var(--rh-sizing-base-module-1-5)]">{navigation}</div>
      <div className="rhood-layout-container flex min-h-0 flex-1 items-center">
        <div className="w-full">
          <div className="relative w-full min-w-0 text-[var(--rh-theme-text-neutral-primary)]">
            {filters}
          </div>
        </div>
      </div>
    </section>
    <div className="relative z-10 -mt-[var(--rh-sizing-border-radius-modal)] rounded-t-[var(--rh-sizing-border-radius-modal)] bg-[var(--rh-theme-surface-bg)] px-[var(--rh-sizing-layout-edge-to-edge-wrapper)] pb-[var(--rh-sizing-base-module-3)] pt-[var(--rh-sizing-base-module-4)] text-[var(--rh-theme-text-neutral-primary)]">
      {title}
    </div>
    </>
  );
}

export function NewYearExperimentScreen() {
  return <ApartmentListingsScreen renderHeader={renderWinterHeader} filterComponent={NewYearSearchBar} />;
}
