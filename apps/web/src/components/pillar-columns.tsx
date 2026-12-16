/**
 * The four-pillar hero grid, laid out left-to-right for LTR readers as
 * Year - Month - Day - Hour (the traditional right-to-left order flipped, and
 * labeled clearly). Each pillar is a column of light in its elements' glow;
 * the Day column carries a stronger edge and an underline: it's you. An
 * unknown birth time renders the Hour column as an empty frame, never fake data.
 *
 * When `tenGods` is supplied (the chart screen), each non-day stem gets a small
 * ten-god caption; the onboarding reveal omits it. `lifeStages`, `naYin`, and
 * `stars` likewise add chart-screen detail captions when provided — every
 * system term carries its plain-meaning gloss inline.
 *
 * Each stem and branch reads as its English gloss anchored by its element or
 * animal icon.
 */

"use client";

import type {
  ChartLifeStages,
  Element,
  ChartNaYin,
  ChartTenGods,
  Pillar,
  PillarLifeStages,
  NaYin,
  ShenshaHit,
  TenGod
} from "@daymaster/bazi-engine";
import { LIFE_STAGE_GLOSSES, STAR_GLOSSES, TEN_GOD_GLOSSES } from "@daymaster/content";
import type { ReactNode } from "react";
import { describeBranch, describeStem, starsForPalace, type ChartPillars } from "@daymaster/presentation";
import { AnimalIcon, ElementIcon } from "@/components/glyph-icon";

interface ColumnSpec {
  label: string;
  palace: string;
  pillar: Pillar | null;
  tenGod?: TenGod | null;
  lifeStages?: PillarLifeStages | null;
  naYin?: NaYin | null;
  stars?: ShenshaHit[];
  isDay?: boolean;
  isHour?: boolean;
}

function Glyph({ gloss, icon, row }: { gloss: string; icon?: ReactNode; row: string }) {
  return (
    <div className={`col-start-1 ${row} relative flex flex-col items-center gap-1.5 px-1 py-3`}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--ground)_62%,transparent)]">
        {icon}
      </span>
      <span className="text-center text-[13px] font-medium leading-tight text-ink">{gloss}</span>
    </div>
  );
}

/** A small named caption ("stage Storage") with a plain-meaning tooltip. */
function DetailCaption({ label, title }: { label: string; title?: string }) {
  return (
    <span className="text-center text-[11px] leading-tight text-ink-soft" title={title}>
      {label}
    </span>
  );
}

/**
 * The pillar's light: a rounded column lit from the top by its stem's
 * element and from the foot by its branch's, fading to clear between them.
 * Decorative; the words on it carry the meaning.
 */
function GlowColumn({ stem, branch, isDay }: { stem: Element; branch: Element; isDay?: boolean }) {
  return (
    <div
      aria-hidden
      className={`col-start-1 row-start-2 row-end-5 w-full self-stretch rounded-[20px] border ${isDay ? "border-[color-mix(in_oklab,var(--text)_45%,transparent)]" : "border-line"}`}
      style={{
        background: `linear-gradient(180deg, color-mix(in oklab, var(--glow-${stem}) 34%, transparent), transparent 46%, transparent 60%, color-mix(in oklab, var(--glow-${branch}) 24%, transparent))`,
        boxShadow: `0 -16px 36px -20px var(--glow-${stem})`
      }}
    />
  );
}

/**
 * Each column is a subgrid spanning the parent's six shared rows (header /
 * stem / ten-god / branch / details / you-marker), so a column missing a
 * ten-god caption (the Day pillar) or wrapping a longer gloss never pushes
 * its branch out of line with its neighbours. Every child names its row and
 * the single column, so the glow can sit under the stem-to-branch rows.
 */
function Column({
  label,
  palace,
  pillar,
  tenGod,
  lifeStages,
  naYin,
  stars,
  isDay,
  isHour
}: ColumnSpec) {
  const stem = pillar ? describeStem(pillar.stem) : null;
  const branch = pillar ? describeBranch(pillar.branch) : null;

  return (
    <div
      data-pillar={label.toLowerCase()}
      className="grid grid-rows-subgrid row-span-6 justify-items-center gap-y-0"
    >
      <div className="col-start-1 row-start-1 flex flex-col items-center pb-3">
        <span className="text-[15px] font-medium tracking-[-0.01em] text-ink">{label}</span>
        <span className="text-[12px] text-ink-soft">{palace}</span>
      </div>

      {pillar && stem && branch ? (
        <>
          <GlowColumn stem={stem.element} branch={branch.element} isDay={isDay} />
          <Glyph
            row="row-start-2"
            gloss={stem.gloss}
            icon={<ElementIcon element={stem.element} polarity={stem.polarity} size={28} />}
          />
          <div className="relative col-start-1 row-start-3 px-1 pb-4 pt-1.5">
            {tenGod && (
              <span className="flex flex-col text-center text-[11px] leading-tight text-ink-soft">
                <span className="text-ink">{tenGod.english}</span>
                {TEN_GOD_GLOSSES[tenGod.english] && (
                  <span>{TEN_GOD_GLOSSES[tenGod.english]}</span>
                )}
              </span>
            )}
          </div>
          <Glyph
            row="row-start-4"
            gloss={branch.gloss}
            icon={<AnimalIcon animal={branch.gloss} element={branch.element} size={28} />}
          />
          <div className="col-start-1 row-start-5 pt-4">
            {(lifeStages || naYin || (stars && stars.length > 0)) && (
              <div className="flex flex-col items-center gap-1">
                {lifeStages && (
                  <DetailCaption
                    label={`stage ${lifeStages.dayMaster.english}`}
                    title={LIFE_STAGE_GLOSSES[lifeStages.dayMaster.english]}
                  />
                )}
                {naYin && <DetailCaption label={`sound ${naYin.english}`} />}
                {stars?.map((star) => (
                  <DetailCaption
                    key={star.key}
                    label={star.english}
                    title={STAR_GLOSSES[star.key]}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="col-start-1 row-start-2 row-end-6 flex min-h-[168px] w-full items-center justify-center self-stretch rounded-[20px] border border-dashed border-line px-2 text-center text-[13px] text-ink-soft">
          {isHour ? "hour unknown" : ""}
        </div>
      )}

      <div className="col-start-1 row-start-6 pt-3">
        {isDay && (
          <div className="flex flex-col items-center">
            <span className="h-px w-8 bg-ink" aria-hidden />
            <span className="mt-1 text-[12px] font-medium text-ink">you</span>
          </div>
        )}
      </div>
    </div>
  );
}

interface Props {
  pillars: ChartPillars;
  className?: string;
  tenGods?: ChartTenGods;
  lifeStages?: ChartLifeStages;
  naYin?: ChartNaYin;
  /** Natal star hits; each is rendered under the pillar it lands on. */
  stars?: ShenshaHit[];
}

export function PillarColumns({ pillars, className, tenGods, lifeStages, naYin, stars }: Props) {
  const starsFor = (palace: string) => starsForPalace(stars, palace);
  const columns: ColumnSpec[] = [
    {
      label: "Year",
      palace: "roots",
      pillar: pillars.year,
      tenGod: tenGods?.year,
      lifeStages: lifeStages?.year,
      naYin: naYin?.year,
      stars: starsFor("year")
    },
    {
      label: "Month",
      palace: "career",
      pillar: pillars.month,
      tenGod: tenGods?.month,
      lifeStages: lifeStages?.month,
      naYin: naYin?.month,
      stars: starsFor("month")
    },
    {
      label: "Day",
      palace: "home",
      pillar: pillars.day,
      isDay: true,
      lifeStages: lifeStages?.day,
      naYin: naYin?.day,
      stars: starsFor("day")
    },
    {
      label: "Hour",
      palace: "horizon",
      pillar: pillars.hour,
      tenGod: tenGods?.hour,
      isHour: true,
      lifeStages: lifeStages?.hour,
      naYin: naYin?.hour,
      stars: starsFor("hour")
    }
  ];

  return (
    <div
      className={`grid w-full grid-cols-4 grid-rows-[repeat(6,auto)] gap-x-2 ${className ?? ""}`.trim()}
    >
      {columns.map((column) => (
        <Column key={column.label} {...column} />
      ))}
    </div>
  );
}
