/**
 * Today's first screen, over the day's full ink: the date and the gear along
 * the top, and anchored at the foot the headline, the day's hours as three
 * plain pills, and the one small thing to do. Everything with words sits on a
 * fade to the ground or on frosted glass, so it reads whatever the art draws.
 */

"use client";

import { SettingsGear } from "@/components/settings-gear";
import { DayTonePhrase, Headline } from "@/components/today/headline";
import { AgencyCard } from "@/components/today/agency-card";
import { starPath } from "@/components/today/day-light/day-light-model";
import { hourPills, type HourPillKind } from "@/components/today/hour-pills";
import { TodayDateNav, TodayDateNotes } from "@/components/today/today-date-nav";
import type { TodayScreen } from "@/components/today/use-today-screen";

interface Props {
  screen: TodayScreen;
  readingId: string;
}

/** The pill's mark, drawn as the horizon draws it: easy round, yours a star, rough a ring. */
function HourPillMark({ kind }: { kind: HourPillKind }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className="flex-none">
      {kind === "easy" && <circle cx="5" cy="5" r="4" className="hour-pill-easy" />}
      {kind === "best" && <path d={starPath(5, 5, 5)} className="hour-pill-best" />}
      {kind === "rough" && <circle cx="5" cy="5" r="3.5" className="hour-pill-rough" />}
    </svg>
  );
}

export function TodayFirstScreen({ screen, readingId }: Props) {
  const { model } = screen;
  const pills = hourPills(model.waypoints, model.bestHour);

  return (
    <section className="today-first" aria-label="The day ahead">
      <div aria-hidden className="today-top-scrim" />
      <div className="today-top arrive-rise">
        {/* The 44px chevron targets centre their icons; pull out so the icons sit on the gutter, like the gear. */}
        <div className="-ml-3 min-w-0">
          <TodayDateNav screen={screen} />
        </div>
        <div className="flex min-w-0 items-center gap-1">
          <DayTonePhrase tone={model.tone} className="caption truncate" />
          <SettingsGear className="-mr-3 flex-none" />
        </div>
      </div>

      <div className="today-stack">
        <div aria-hidden className="ink-scrim today-stack-scrim" />
        <TodayDateNotes screen={screen} />
        <Headline runs={model.headline} className="today-headline arrive-rise" />
        {pills.length > 0 && (
          <ul className="today-pills arrive-rise" aria-label="Today's hours" style={{ ["--d" as string]: 1 }}>
            {pills.map((pill) => (
              <li key={pill.kind} className="today-pill" data-hour-pill={pill.kind}>
                <HourPillMark kind={pill.kind} />
                {pill.label}
              </li>
            ))}
          </ul>
        )}
        <div className="arrive-rise" style={{ ["--d" as string]: 2 }}>
          <AgencyCard line={model.reading.agency.runs} readingId={readingId} />
        </div>
      </div>
    </section>
  );
}
