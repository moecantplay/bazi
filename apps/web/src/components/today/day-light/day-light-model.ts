/**
 * Today's hours: the twelve two-hour blocks laid along one
 * horizon, 11 pm at the left edge. Each block keeps the engine's own mark
 * (rough or easy, from hourBlocks) and adds what the reader's chart says
 * (the best hour) and where the clock is. Nothing here is invented: a block
 * the engine leaves unmarked stays plain.
 */

import type { BestHourMark, HourBlock } from "@daymaster/presentation";

export interface LitBlock extends HourBlock {
  index: number;
  isBest: boolean;
  isNow: boolean;
}

const BLOCKS_PER_DAY = 12;
const NOON_BLOCK = 6;

/** The block an hour of the day (0–24, fractional) falls in: 11 pm–1 am is block 0. */
export function blockIndexForHour(hour: number): number {
  return Math.floor(((hour + 1) % 24) / 2);
}

/** Where a block's centre sits along the horizon, 0 at the left edge to 1 at the right. */
export function blockX(index: number): number {
  return (index + 0.5) / BLOCKS_PER_DAY;
}

/** Where a clock hour sits along the horizon (11 pm is the left edge). */
export function hourX(hour: number): number {
  return ((hour + 1) % 24) / 24;
}

/** A four-point star, the best hour's mark (the horizon and the first screen's pill). */
export function starPath(x: number, y: number, radius: number): string {
  const inner = radius * 0.36;
  return `M${x} ${y - radius}L${x + inner} ${y - inner}L${x + radius} ${y}L${x + inner} ${y + inner}L${x} ${y + radius}L${x - inner} ${y + inner}L${x - radius} ${y}L${x - inner} ${y - inner}Z`;
}

/** The engine's blocks with the reader's best hour and the clock laid in. `hour` is null on any day but today. */
export function litBlocks(blocks: readonly HourBlock[], bestHour: BestHourMark | null, hour: number | null): LitBlock[] {
  const bestIndex = bestHour === null ? null : blockIndexForHour(bestHour.startHour + 1);
  const nowIndex = hour === null ? null : blockIndexForHour(hour);
  return blocks.map((block, index) => ({ ...block, index, isBest: index === bestIndex, isNow: index === nowIndex }));
}

/** The block the scrubber opens on: the hour you are in, else your best hour, else the easy hour, else noon. */
export function defaultBlockIndex(blocks: readonly LitBlock[]): number {
  const pick = blocks.find((block) => block.isNow) ?? blocks.find((block) => block.isBest) ?? blocks.find((block) => block.mark === "easy");
  return pick?.index ?? NOON_BLOCK;
}
