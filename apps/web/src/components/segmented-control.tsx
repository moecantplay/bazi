/**
 * A two-to-three-way choice: Astryx's SegmentedControl (a real radiogroup,
 * arrow keys move the selection) behind the props every screen already
 * passes. `value` may be null before the reader has chosen.
 */

"use client";

import { SegmentedControl as AstryxSegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  options: readonly Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export function SegmentedControl<T extends string>({ options, value, onChange, ariaLabel }: Props<T>) {
  function choose(next: string) {
    const option = options.find((candidate) => candidate.value === next);
    if (option) {
      onChange(option.value);
    }
  }

  return (
    <AstryxSegmentedControl value={value ?? ""} onChange={choose} label={ariaLabel} layout="fill" size="lg">
      {options.map((option) => (
        <SegmentedControlItem key={option.value} value={option.value} label={option.label} />
      ))}
    </AstryxSegmentedControl>
  );
}
