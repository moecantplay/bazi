/**
 * The Today screen: the day drawn in ink behind everything, the first screen
 * over it, then the reading on a frosted sheet that scrolls up over the art
 * (from 64rem, a column beside the first screen). One state hook and one
 * screen model; keyed on the displayed date, so the arrival replays and the
 * scrubber reopens on a new day, but not on every tab return.
 */

"use client";

import { ElevationProfile } from "@/components/elevation-profile";
import { InkBackdrop } from "@/components/ink/ink-backdrop";
import { YourHours } from "@/components/today/day-light/your-hours";
import { FirstDayBanner } from "@/components/today/first-day-banner";
import { FirstWeekNote } from "@/components/today/first-week-note";
import { ReadingBody } from "@/components/today/reading-body";
import { TodayColour } from "@/components/today/today-colour";
import { TodayFirstScreen } from "@/components/today/today-first-screen";
import { TodayFooter } from "@/components/today/today-footer";
import { TodaySuits } from "@/components/today/today-suits";
import { TopicCards } from "@/components/today/topic-cards";
import { useTodayScreen } from "@/components/today/use-today-screen";
import type { StoredProfile } from "@/lib/store-types";

interface Props {
  profile: StoredProfile;
}

const READING_ID = "today-reading";

export function TodayView({ profile }: Props) {
  const screen = useTodayScreen(profile);
  const { model } = screen;

  return (
    <>
      <InkBackdrop variant="full" seed={`${screen.dateISO}:${model.dayPillar.stem}${model.dayPillar.branch}`} />
      <div key={screen.dateISO} className="arrive today-layout">
        <TodayFirstScreen screen={screen} readingId={READING_ID} />
        <section id={READING_ID} tabIndex={-1} aria-label="Today's reading" className="today-sheet">
          {/* The frost sits on its own layer: a backdrop filter on the section would trap the fixed glossary sheets inside it. */}
          <div aria-hidden className="sheet-surface today-sheet-frost" />
          <ReadingBody reading={model.reading} dateISO={screen.dateISO} delay={3} />
          <YourHours screen={screen} />
          <FirstDayBanner screen={screen} />
          <FirstWeekNote screen={screen} />
          <TopicCards cards={model.reading.cards} dateISO={screen.dateISO} />
          <TodaySuits screen={screen} />
          <TodayColour screen={screen} />
          <TodayFooter screen={screen} />
          <ElevationProfile profile={screen.profile} today={screen.today} selectedISO={screen.dateISO} onSelect={screen.jumpTo} />
        </section>
      </div>
    </>
  );
}
