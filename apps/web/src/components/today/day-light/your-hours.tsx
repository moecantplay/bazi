/**
 * "Your hours" in Today's reading: the day's twelve two-hour blocks along one
 * horizon, and a scrubber that walks them and reads each out. Opens on the
 * hour you are in (or, on another day, the hour that suits you best).
 */

"use client";

import { useMemo, useState } from "react";
import { MARKS_TOPIC } from "@daymaster/content";
import { hourBlocks } from "@daymaster/presentation";
import { MarksLegendLink } from "@/components/marks-legend-link";
import type { TodayScreen } from "@/components/today/use-today-screen";
import { DayLightHorizon } from "./day-light-horizon";
import { defaultBlockIndex, litBlocks } from "./day-light-model";
import { HourScrubber } from "./hour-scrubber";

interface Props {
  screen: TodayScreen;
}

const HEADING_ID = "today-your-hours";

export function YourHours({ screen }: Props) {
  const { model, now } = screen;
  const nowBlockHour = now ? now.getHours() : null;
  const blocks = useMemo(
    () => litBlocks(hourBlocks(model.dayPillar.branch), model.bestHour, nowBlockHour),
    [model.dayPillar.branch, model.bestHour, nowBlockHour]
  );
  // TodayView keys the screen on the date, so another day mounts afresh and opens on its own hour.
  const [selectedIndex, setSelectedIndex] = useState(() => defaultBlockIndex(blocks));

  return (
    <section data-hero aria-labelledby={HEADING_ID} className="today-section your-hours">
      <h2 id={HEADING_ID} className="today-section-title">
        Your hours
      </h2>
      <DayLightHorizon
        blocks={blocks}
        waypoints={model.waypoints}
        bestHour={model.bestHour}
        tone={model.tone}
        selectedIndex={selectedIndex}
        now={now}
      />
      <HourScrubber blocks={blocks} selectedIndex={selectedIndex} onSelect={setSelectedIndex} />
      <MarksLegendLink topic={MARKS_TOPIC.trailRoute} />
    </section>
  );
}
