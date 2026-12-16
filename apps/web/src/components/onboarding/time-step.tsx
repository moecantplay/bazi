/**
 * Onboarding step 2: birth time, or an explicit "I don't know my birth time".
 * An unknown time yields a three-pillar chart with no hour claims anywhere.
 */

import { PickerField } from "../picker-field";
import { StepFrame } from "./step-frame";

interface Props {
  time: string;
  unknown: boolean;
  onTimeChange: (time: string) => void;
  onUnknownChange: (unknown: boolean) => void;
  onNext: () => void;
}

export function TimeStep({ time, unknown, onTimeChange, onUnknownChange, onNext }: Props) {
  const canAdvance = unknown || time.length > 0;

  return (
    <StepFrame
      title="What time?"
      subtitle="The hour sets the fourth pillar. If you're not sure, that's fine — the chart works with three."
      primaryLabel="Next"
      onPrimary={onNext}
      primaryDisabled={!canAdvance}
    >
      <label className="flex flex-col gap-2">
        <span className="caption">Birth time</span>
        <PickerField
          type="time"
          hint="Tap to pick a time"
          value={time}
          disabled={unknown}
          onChange={(event) => onTimeChange(event.target.value)}
          className="field-input min-h-[64px] text-[1.75rem] font-medium tracking-[-0.02em] disabled:opacity-40"
        />
      </label>

      <label className="mt-4 flex min-h-[44px] items-center gap-3 text-[15px] text-ink">
        <input
          type="checkbox"
          checked={unknown}
          onChange={(event) => onUnknownChange(event.target.checked)}
          className="h-5 w-5 accent-ink"
        />
        I don&rsquo;t know my birth time
      </label>
    </StepFrame>
  );
}
