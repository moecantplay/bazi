/**
 * The three hour pills on Today's first screen, in plain words: the day's
 * easiest hours, the reader's own best hours, and the roughest. Read from the
 * same timed marks the horizon draws (the engine's easy and rough hours, the
 * chart's best hour), so the pills and the horizon always agree. When the best
 * hour is the easy hour, the easy pill says so once and there is no third pill.
 */

import type { BestHourMark, RouteWaypoint } from "@daymaster/presentation";

export type HourPillKind = "easy" | "best" | "rough";

export interface HourPill {
  kind: HourPillKind;
  label: string;
}

const ORDER: readonly HourPillKind[] = ["easy", "best", "rough"];

export function hourPills(waypoints: readonly RouteWaypoint[], bestHour: BestHourMark | null): HourPill[] {
  const pills: HourPill[] = [];
  for (const waypoint of waypoints) {
    if (waypoint.timing.kind !== "hours") {
      continue;
    }
    if (waypoint.crossing) {
      pills.push({ kind: "rough", label: `Roughest ${waypoint.timing.label}` });
      continue;
    }
    const alsoYours = bestHour?.isEasyHour === true;
    pills.push({ kind: "easy", label: `Easiest ${waypoint.timing.label}${alsoYours ? ", yours too" : ""}` });
  }
  if (bestHour && !bestHour.isEasyHour) {
    pills.push({ kind: "best", label: `Yours ${bestHour.label}` });
  }
  return pills.sort((first, second) => ORDER.indexOf(first.kind) - ORDER.indexOf(second.kind));
}
