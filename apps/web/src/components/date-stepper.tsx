/**
 * ‹ date › with a tap-to-pick date field: Today's day navigation. Tapping the
 * date swaps in a native date input clamped to the reading range.
 */

"use client";

import { formatLong } from "@daymaster/presentation";
import { ChevronIcon } from "@/components/chevron-icon";

interface Props {
  dateISO: string;
  pickerOpen: boolean;
  onOpenPicker: () => void;
  onClosePicker: () => void;
  onJump: (value: string) => void;
  onStep: (delta: number) => void;
  min: string;
  max: string;
  atStart: boolean;
  atEnd: boolean;
}

/** Tue 29 Sep: short enough to share the hero's top row. */
function shortDate(iso: string): string {
  return new Intl.DateTimeFormat(undefined, { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" })
    .format(new Date(`${iso}T00:00:00Z`))
    .replace(/,/g, "");
}

export function DateStepper({
  dateISO,
  pickerOpen,
  onOpenPicker,
  onClosePicker,
  onJump,
  onStep,
  min,
  max,
  atStart,
  atEnd
}: Props) {
  return (
    <div className="flex min-w-0 items-center">
      <button
        type="button"
        aria-label="Previous day"
        onClick={() => onStep(-1)}
        disabled={atStart}
        className="tap-target flex min-w-11 items-center justify-center rounded-full text-ink transition-opacity disabled:opacity-30"
      >
        <ChevronIcon direction="left" size={18} />
      </button>
      {pickerOpen ? (
        <input
          type="date"
          autoFocus
          aria-label="Jump to a date"
          defaultValue={dateISO}
          min={min}
          max={max}
          onChange={(event) => onJump(event.target.value)}
          onBlur={onClosePicker}
          className="field-input min-w-0 flex-1 !py-2 text-[15px]"
        />
      ) : (
        <button
          type="button"
          onClick={onOpenPicker}
          aria-label={`${formatLong(dateISO)} — jump to a date`}
          className="tap-target truncate px-1 text-[15px] font-medium text-ink"
        >
          {shortDate(dateISO)}
        </button>
      )}
      <button
        type="button"
        aria-label="Next day"
        onClick={() => onStep(1)}
        disabled={atEnd}
        className="tap-target flex min-w-11 items-center justify-center rounded-full text-ink transition-opacity disabled:opacity-30"
      >
        <ChevronIcon size={18} />
      </button>
    </div>
  );
}
