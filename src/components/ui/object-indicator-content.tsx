import { Flame } from "lucide-react";

export function ObjectIndicatorContent({ traits }: { traits: readonly string[] }) {
  return (
          <div className="grid gap-[var(--rh-sizing-base-module-1-5)]">
            <div className="flex items-start gap-[var(--rh-sizing-base-module-1)] rh-typography-b1m">
              <Flame aria-hidden="true" className="size-[1lh] shrink-0 text-[#C09D7A]" fill="currentColor" />
              <span>Ориентиры для решения</span>
            </div>
            <ul className="grid list-disc gap-[var(--rh-sizing-base-module-0-5)] pl-[var(--rh-sizing-base-module-4)] rh-typography-b1">
              {traits.map((trait) => (
                <li key={trait}>{trait}</li>
              ))}
            </ul>
          </div>
  );
}
