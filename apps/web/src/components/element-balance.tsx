/**
 * Five-element balance as glowing orbs, one per element, each sized by its
 * count; an element the chart lacks is an empty ring. The light is the fill;
 * the name and count sit under it in the text colour (element colours are
 * fills, never normal-size text). Counts come straight from the chart.
 */

import type { Element } from "@daymaster/bazi-engine";
import { ELEMENT_LABEL, ELEMENT_ORDER } from "@daymaster/presentation";

const ORB: Record<Element, string> = {
  wood: "bg-glow-wood shadow-[0_0_28px_var(--glow-wood)]",
  fire: "bg-glow-fire shadow-[0_0_28px_var(--glow-fire)]",
  earth: "bg-glow-earth shadow-[0_0_28px_var(--glow-earth)]",
  metal: "bg-glow-metal shadow-[0_0_28px_var(--glow-metal)]",
  water: "bg-glow-water shadow-[0_0_28px_var(--glow-water)]"
};

/** Orb diameter in px: a small base that grows with the count, capped so one element can't crowd the row. */
const ORB_BASE = 14;
const ORB_STEP = 11;
const ORB_MAX_COUNT = 5;

function orbSize(count: number): number {
  return ORB_BASE + Math.min(count, ORB_MAX_COUNT) * ORB_STEP;
}

interface Props {
  counts: Record<Element, number>;
}

export function ElementBalance({ counts }: Props) {
  return (
    <ul className="flex items-end justify-between gap-2 px-1">
      {ELEMENT_ORDER.map((element) => {
        const count = counts[element];
        const size = `${orbSize(count)}px`;
        return (
          <li key={element} className="flex flex-col items-center gap-3">
            <span
              aria-hidden
              className={`rounded-full border border-line ${count > 0 ? ORB[element] : ""}`}
              style={{ width: size, height: size }}
            />
            <span className="text-[13px] font-medium text-ink">
              {ELEMENT_LABEL[element]} <span className="tabular-nums text-ink-soft">{count}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
