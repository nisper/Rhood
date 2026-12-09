import type { ReactNode } from "react";

import { ApartmentListingsScreen } from "@/screens/apartment-listings-screen";

function renderWinterHeader({ title, filters, navigation }: { title: ReactNode; filters: ReactNode; navigation: ReactNode }) {
  return (
    <section className="relative isolate w-full min-w-0 pb-4">
      <img
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover object-center"
        src="/Rhood/assets/new-year-city.png"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background: "linear-gradient(180deg, color-mix(in srgb, var(--rh-palette-blue-grey-700) 75%, transparent), color-mix(in srgb, var(--rh-palette-blue-grey-700) 30%, transparent) 20%, transparent 45%), linear-gradient(0deg, color-mix(in srgb, var(--rh-palette-blue-grey-700) 60%, transparent), color-mix(in srgb, var(--rh-palette-blue-grey-700) 15%, transparent) 35%, transparent 65%)",
        }}
      />
      <div className="relative z-10">{navigation}</div>
      <div className="rhood-layout-container">
        <div className="flex min-h-72 flex-col items-center justify-center gap-6 py-6">
          <div className="text-[var(--rh-theme-text-neutral-primary-contrast)]">{title}</div>
          <div className="relative w-full min-w-0 text-[var(--rh-theme-text-neutral-primary)]">
            {filters}
          </div>
        </div>
      </div>
    </section>
  );
}

export function NewYearExperimentScreen() {
  return <ApartmentListingsScreen renderHeader={renderWinterHeader} />;
}
