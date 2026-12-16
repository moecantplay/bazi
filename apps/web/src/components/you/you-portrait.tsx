/**
 * You's first screen, over the portrait ink: the seal, who you are in large
 * type, and the four pillars as a row of glowing points, each lit in its
 * element's colour, so the colours of the portrait can be read back.
 */

import type { Pillar } from "@daymaster/bazi-engine";
import type { PlainLead } from "@daymaster/content";
import { describeBranch, describeStem, ELEMENT_LABEL, type ChartPillars } from "@daymaster/presentation";
import { ElementGlowDot } from "@/components/element-chips";
import { Seal } from "@/components/seal";

function PillarPoint({ name, pillar }: { name: string; pillar: Pillar | null }) {
  if (!pillar) {
    return (
      <li className="flex flex-col items-center gap-1 text-center">
        <span aria-hidden className="h-2.5 w-2.5 rounded-full border border-line" />
        <span className="text-[16px] font-medium text-ink">{name}</span>
        <span className="text-[12px] leading-snug text-ink-soft">unknown</span>
      </li>
    );
  }
  const element = describeStem(pillar.stem).element;
  const animal = describeBranch(pillar.branch).gloss;
  return (
    <li className="flex flex-col items-center gap-1 text-center">
      <ElementGlowDot element={element} />
      <span className="text-[16px] font-medium text-ink">{name}</span>
      <span className="text-[12px] leading-snug text-ink-soft">
        {ELEMENT_LABEL[element]}
        <br />
        <span className="capitalize">{animal}</span>
      </span>
    </li>
  );
}

interface Props {
  lead: PlainLead;
  pillars: ChartPillars;
}

export function YouPortrait({ lead, pillars }: Props) {
  return (
    <div className="flex flex-col pb-8">
      {/* A window onto the portrait: the art owns the top of the first screen. */}
      <div aria-hidden className="h-[34svh] lg:h-[30svh]" />
      <div className="relative flex flex-col gap-6">
        {/* The words' own scrim: the portrait fades to the ground just above them. */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-5 -top-16 bottom-[-2rem] -z-10 lg:-inset-x-40 lg:[mask-image:linear-gradient(90deg,transparent,var(--ground)_25%,var(--ground)_75%,transparent)]"
          style={{ background: "linear-gradient(180deg, transparent, var(--ground) 5rem)" }}
        />
        <Seal pillars={[pillars.year, pillars.month, pillars.day, pillars.hour]} size={48} />
        <section className="flex flex-col gap-4" aria-label="Who you are">
          <h2 className="text-[2.5rem] font-medium leading-[1.02] tracking-[-0.035em] text-ink [text-wrap:balance] lg:text-[3rem]">
            {lead.headline}
          </h2>
          <p className="max-w-[36ch] text-[17px] leading-relaxed text-ink-soft">{lead.body}</p>
        </section>
        <ul className="grid grid-cols-4 gap-2 border-t border-line pt-5" aria-label="Your four pillars">
          <PillarPoint name="Year" pillar={pillars.year} />
          <PillarPoint name="Month" pillar={pillars.month} />
          <PillarPoint name="Day" pillar={pillars.day} />
          <PillarPoint name="Hour" pillar={pillars.hour} />
        </ul>
      </div>
    </div>
  );
}
