/** The day's headline: Geist at 500; an emphasised run stays upright and takes the emphasis colour. The caller sets the size. */

import { dayTonePhrase } from "@daymaster/content";
import type { DayTone, HeadlineRun } from "@daymaster/presentation";

interface Props {
  runs: HeadlineRun[];
  className?: string;
}

export function Headline({ runs, className = "" }: Props) {
  return (
    <h2 data-headline className={`font-display text-ink [text-wrap:balance] ${className}`}>
      {runs.map((run, index) =>
        run.emphasized ? (
          <span key={index} className="headline-emphasis">
            {run.text}
          </span>
        ) : (
          run.text
        )
      )}
    </h2>
  );
}

interface DayToneProps {
  tone: DayTone;
  className?: string;
}

/** The day's tone in plain words, for Today's top bar, where the day-pillar label was (M20-24). */
export function DayTonePhrase({ tone, className = "caption" }: DayToneProps) {
  return (
    <span data-day-tone={tone} className={className}>
      {dayTonePhrase(tone)}
    </span>
  );
}
