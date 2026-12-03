import { CornerBanner } from "@/components/ui/corner-banner";
import { ShowcaseSection } from "@/components/ui/showcase-section";

function CornerBannerExamples() {
  return (
    <div className="grid min-w-0">
      <ShowcaseSection
        description="Баннер закрепляется в углу страницы. Вариант base использует огонёк для «Набора базы», а вариант archive сохраняет исходное оформление архива. Кнопка закрывает баннер."
        props={["variant: archive · base"]}
        panels={[
          <div className="flex min-h-[420px] flex-wrap items-center justify-center gap-4 overflow-hidden" key="variants">
            <CornerBanner variant="archive" />
            <CornerBanner variant="base" />
          </div>,
        ]}
        title="Состав"
      />
    </div>
  );
}

export { CornerBannerExamples };
