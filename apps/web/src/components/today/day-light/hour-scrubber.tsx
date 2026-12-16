/**
 * The hour scrubber under Today's horizon: an Astryx Slider across the twelve
 * two-hour blocks, and a readout of the one it holds (its clock window and
 * what the reading says about it, in everyday words). Moving it moves the
 * horizon's index.
 */

"use client";

import { Slider } from "@astryxdesign/core/Slider";
import type { LitBlock } from "./day-light-model";

interface Props {
  blocks: readonly LitBlock[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

/** What the reading says about one block, in a sentence; nothing for a block it leaves unmarked. */
export function blockStatus(block: LitBlock): string {
  if (block.isBest && block.mark === "easy") {
    return "The day's easiest stretch, and the one that suits you best.";
  }
  if (block.isBest) {
    return "The hour that suits you best.";
  }
  if (block.mark === "easy") {
    return "The day's easiest stretch.";
  }
  if (block.mark === "rough") {
    return "The day's roughest stretch.";
  }
  return "Nothing marked in these hours.";
}

export function HourScrubber({ blocks, selectedIndex, onSelect }: Props) {
  const held = blocks[selectedIndex];
  if (!held) {
    return null;
  }
  const status = blockStatus(held);
  const tone = held.isBest ? "best" : (held.mark ?? "plain");

  return (
    <div className="hour-scrubber" data-hour-scrubber>
      <div className="hour-readout" data-tone={tone}>
        <p className="hour-readout-window">
          <span>{held.label}</span>
          {held.isNow && <span className="hour-readout-now">Now</span>}
        </p>
        <p className="hour-readout-line">{status}</p>
      </div>
      <Slider
        label="Hours of the day"
        isLabelHidden
        min={0}
        max={blocks.length - 1}
        step={1}
        value={selectedIndex}
        onChange={(value: number) => onSelect(value)}
        valueDisplay="none"
        formatValue={(value: number) => {
          const block = blocks[value];
          return block ? `${block.label}. ${blockStatus(block)}` : "";
        }}
        marks={blocks.map((block) => ({ value: block.index }))}
        width="100%"
        containerClassName="hour-slider"
      />
    </div>
  );
}
