/**
 * One choice in a row of pills (a month, a year, a ten-year stretch, who a
 * search is for). The chosen one is the solid text-colour pill; the rest are
 * frosted hairline pills, as on Today. A toggle button, so it reports
 * aria-pressed.
 */

import type { ButtonHTMLAttributes } from "react";

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "aria-pressed"> {
  selected: boolean;
}

export function ChoicePill({ selected, className = "", ...rest }: Props) {
  const look = selected ? "border-ink bg-ink text-ground" : "glass border-line text-ink hover:border-ink-soft";
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border px-4 text-[14px] font-medium transition-colors duration-150 ${look} ${className}`}
      {...rest}
    />
  );
}
