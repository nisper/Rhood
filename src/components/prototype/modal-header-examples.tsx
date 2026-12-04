import { ShowcaseSection } from "@/components/ui/showcase-section";
import { ModalHeader } from "@/components/ui/modal-header";
import { Info } from "lucide-react";

export function ModalHeaderExamples() {
  return (
    <section className="grid gap-3">
      <ShowcaseSection
        compositionExample={<code className="font-mono text-sm leading-5 text-[var(--rh-theme-text-neutral-primary)]"><span className="text-[var(--rh-theme-text-neutral-secondary)]">{"<"}</span><span className="text-[var(--rh-palette-purple-700)]">ModalHeader</span>{" "}<span className="text-[var(--rh-theme-text-info)]">title</span><span className="text-[var(--rh-theme-text-neutral-secondary)]">=</span><span className="text-[var(--rh-theme-text-success)]">{"\"Заголовок\""}</span><span className="text-[var(--rh-theme-text-neutral-secondary)]">{" />"}</span></code>}
        description="Базовый состав: заголовок и кнопка закрытия."
        panels={[<div className="flex min-h-[136px] items-center justify-center overflow-hidden rounded-xl px-6 py-4 bg-white p-0">
              <ModalHeader title="Заголовок modal" />
            </div>]}
        title="Состав"
      />
      <ShowcaseSection
        description="Мобильный хедер: заголовок h5, отступ сверху 8 px, снизу 12 px, кнопка закрытия скрыта. Хендл для свайпа добавляет компонент Modal."
        panels={[<div className="flex w-full justify-center"><div className="w-full max-w-[390px]"><ModalHeader isMobile title="Ориентиры для решения" /></div></div>]}
        props={["isMobile: true"]}
        title="Мобильная версия"
      />
      <ShowcaseSection
        description="Опциональная иконка слева от заголовка. Её размер совпадает с высотой строки: 28 px на десктопе и 24 px в мобильном хедере."
        panels={[<ModalHeader icon={<Info />} title="Заголовок с иконкой" />, <ModalHeader icon={<Info />} isMobile title="Мобильный заголовок с иконкой" />]}
        props={["icon: ReactNode", "isMobile: false · true"]}
        title="Иконка"
      />
    </section>
  );
}
