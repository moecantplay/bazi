/**
 * The You portrait's inks: each element's glow repeated once per time it
 * appears in the chart, so the picture is mostly what you are mostly made
 * of. When earth leads, its pale highlight joins once (the approved Drawn
 * mockup). The seed comes from the birth date and time, so the same chart
 * always draws the same portrait.
 */

import type { Element } from "@daymaster/bazi-engine";
import { ELEMENT_ORDER } from "@daymaster/presentation";

const GLOW: Record<Element, string> = {
  wood: "var(--glow-wood)",
  fire: "var(--glow-fire)",
  earth: "var(--glow-earth)",
  metal: "var(--glow-metal)",
  water: "var(--glow-water)"
};

const EARTH_HIGHLIGHT = "var(--glow-earth-pale)";

export function portraitInks(counts: Record<Element, number>): string[] {
  const inks = ELEMENT_ORDER.flatMap((element) => Array.from({ length: counts[element] }, () => GLOW[element]));
  if (inks.length === 0) {
    return ELEMENT_ORDER.map((element) => GLOW[element]);
  }
  const most = Math.max(...ELEMENT_ORDER.map((element) => counts[element]));
  if (counts.earth === most) {
    inks.push(EARTH_HIGHLIGHT);
  }
  return inks;
}

export function portraitSeed(date: string, time: string | null): string {
  return `birth:${date}T${time ?? "unknown"}`;
}
