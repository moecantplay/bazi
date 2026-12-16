/**
 * The Chart screen, shallow to deep: seal, the day-master archetype (the
 * anchor a first-time reader needs) in large type, the four pillars as
 * columns of element light with per-stem ten gods (stage/sound/star captions
 * behind a detail toggle), the five elements as glowing orbs, favorable
 * elements, then the structural interactions and stars as collapsed hairline
 * rows. Prose comes from the content package; the UI adds only
 * headings and the data visualizations. Text renders through TokenText
 * (line.runs) — ReadingLine.runs is required as of M19 Phase 11.
 */

"use client";

import { useRef, useState, type ReactNode } from "react";
import { DAY_MASTER_GLOSS, LIFE_STAGE_GLOSS, NAYIN_GLOSS } from "@daymaster/content";
import type { ReadingLine, ReadingSection, ReadingSectionKey } from "@daymaster/content";
import { describeBranch, describeStem, natalReadingFor, chartFor } from "@daymaster/presentation";
import { ElementBalance } from "@/components/element-balance";
import { ElementChips } from "@/components/element-chips";
import { PillarColumns } from "@/components/pillar-columns";
import { ReadingCard } from "@/components/reading-card";
import { Seal } from "@/components/seal";
import { ShareActions } from "@/components/share-actions";
import { TokenText } from "@/components/token-text";
import { plainText } from "@/lib/content-runs";
import type { StoredProfile } from "@/lib/store-types";

/** Section heads: Geist, large and tight. */
function Heading({ children }: { children: string }) {
  return <h2 className="text-[1.75rem] font-medium leading-tight tracking-[-0.03em] text-ink">{children}</h2>;
}

/** A collapsed-by-default section on a hairline row: the heading is the disclosure control. */
function CollapsibleSection({
  title,
  count,
  children
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <details className="group border-y border-line">
      <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
        <h2 className="text-[17px] font-medium tracking-[-0.01em] text-ink">
          {title} <span className="text-ink-soft">&middot; {count}</span>
        </h2>
        <span
          aria-hidden
          className="text-[13px] text-ink-soft transition-transform duration-150 group-open:rotate-90 motion-reduce:transition-none"
        >
          &#9656;
        </span>
      </summary>
      <div className="flex flex-col gap-2 pb-5">{children}</div>
    </details>
  );
}

function Prose({ section }: { section: ReadingSection }) {
  return (
    <div className="flex flex-col gap-3">
      {section.lines.map((line, index) => (
        <p key={index} className="text-[16px] leading-relaxed text-ink">
          <TokenText line={line.runs} />
        </p>
      ))}
    </div>
  );
}

interface Props {
  profile: StoredProfile;
}

export function ChartView({ profile }: Props) {
  const chart = chartFor(profile);
  const reading = natalReadingFor(profile);
  const sectionOf = (key: ReadingSectionKey): ReadingSection | undefined =>
    reading.sections.find((section) => section.key === key);

  const pillars = { year: chart.year, month: chart.month, day: chart.day, hour: chart.hour };

  const dayMaster = sectionOf("day-master");
  const elements = sectionOf("elements");
  const suits = sectionOf("favorable");
  const structure = sectionOf("structure");
  const stars = sectionOf("stars");

  const [archetype, ...dayMasterRest] = dayMaster?.lines ?? [];
  const archetypeRuns = archetype ? archetype.runs : null;
  const taiYuanStem = describeStem(chart.taiYuan.stem);
  const taiYuanBranch = describeBranch(chart.taiYuan.branch);
  const [pillarDetailOpen, setPillarDetailOpen] = useState(false);
  const sealContainerRef = useRef<HTMLDivElement>(null);

  const presentPillars = [chart.year, chart.month, chart.day, chart.hour].filter(
    (pillar): pillar is NonNullable<typeof pillar> => pillar !== null
  );
  const pillarLine = presentPillars
    .map((pillar) => `${describeStem(pillar.stem).gloss} ${describeBranch(pillar.branch).gloss}`)
    .join(" · ");

  return (
    <div className="flex flex-col gap-14">
      <div ref={sealContainerRef} className="flex justify-center">
        <Seal pillars={[chart.year, chart.month, chart.day, chart.hour]} />
      </div>

      {dayMaster && archetype && archetypeRuns && (
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="kicker">Your day-master</h2>
            <p className="text-[13px] text-ink-soft">{DAY_MASTER_GLOSS}</p>
          </div>
          <p className="text-[2rem] font-medium leading-[1.08] tracking-[-0.035em] text-ink [text-wrap:balance]">
            <TokenText line={archetypeRuns} />
          </p>
          {dayMasterRest.map((line: ReadingLine, index: number) => (
            <p key={index} className="text-[16px] leading-relaxed text-ink">
              <TokenText line={line.runs} />
            </p>
          ))}
        </section>
      )}

      <div className="flex flex-col gap-4 border-y border-line py-6">
        <PillarColumns
          pillars={pillars}
          tenGods={chart.tenGods}
          lifeStages={pillarDetailOpen ? chart.lifeStages : undefined}
          naYin={pillarDetailOpen ? chart.naYin : undefined}
          stars={pillarDetailOpen ? chart.shensha : undefined}
        />
        <p className="text-center text-[12px] text-ink-soft">
          element icon solid = yang &middot; outlined = yin
        </p>
        {pillarDetailOpen && (
          <p className="text-center text-[12px] leading-relaxed text-ink-soft">
            stage = {LIFE_STAGE_GLOSS}; sound = {NAYIN_GLOSS}. Named lines below each pillar are
            its stars — motifs your chart keeps returning to.
          </p>
        )}
        <button
          type="button"
          aria-expanded={pillarDetailOpen}
          onClick={() => setPillarDetailOpen((open) => !open)}
          className="btn btn-quiet min-h-[44px] self-center text-[13px]"
        >
          {pillarDetailOpen ? "Hide pillar detail" : "More pillar detail"}
        </button>
      </div>

      <section className="flex flex-col gap-6">
        <Heading>{elements?.title ?? "Your elements"}</Heading>
        <ElementBalance counts={chart.fiveElementCounts} />
        {elements && <Prose section={elements} />}
      </section>

      {chart.favorableElements.length > 0 && (
        <section className="flex flex-col gap-5">
          <Heading>{suits?.title ?? "What tends to suit you"}</Heading>
          <ElementChips elements={chart.favorableElements} />
          {suits && <Prose section={suits} />}
        </section>
      )}

      {structure && structure.lines.length > 0 && (
        <section>
          <CollapsibleSection title={structure.title} count={structure.lines.length}>
            {structure.lines.map((line, index) => (
              <ReadingCard key={index} line={line} />
            ))}
          </CollapsibleSection>
        </section>
      )}

      {stars && stars.lines.length > 0 && (
        <section>
          <CollapsibleSection title={stars.title} count={stars.lines.length}>
            {stars.lines.map((line, index) => (
              <ReadingCard key={index} line={line} />
            ))}
          </CollapsibleSection>
        </section>
      )}

      {archetype && archetypeRuns && (
        <ShareActions
          sealContainerRef={sealContainerRef}
          pillarLine={pillarLine}
          archetype={plainText(archetypeRuns)}
          birth={profile.birth}
        />
      )}

      <p className="border-t border-line pt-5 text-[13px] leading-relaxed text-ink-soft">
        Conception pillar — the classical estimate of the month you were conceived:{" "}
        {taiYuanStem.pinyin} {taiYuanStem.element} &middot; {taiYuanBranch.pinyin}{" "}
        {taiYuanBranch.element}.
      </p>
    </div>
  );
}
