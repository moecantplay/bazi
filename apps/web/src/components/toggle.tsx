/**
 * An accessible on/off switch: Astryx's Switch, its label kept for screen
 * readers only because every row already names the setting beside it.
 */

"use client";

import { Switch } from "@astryxdesign/core/Switch";

interface Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export function Toggle({ checked, onChange, label }: Props) {
  return <Switch label={label} isLabelHidden value={checked} onChange={(next: boolean) => onChange(next)} />;
}
