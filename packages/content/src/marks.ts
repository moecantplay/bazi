/**
 * "What the marks mean" (M24-15): one sheet per link, each naming exactly the
 * marks drawn above it. Today's plain words apply: no system terms, and the
 * rough hour always comes with what to do with it. No mark is named by how
 * dark it is (the light flips between themes) or as grey.
 */

import type { GlossaryEntry } from "./glossary.js";

export const MARKS_TOPIC = {
  /** The seven-day strip at the foot of Today. */
  trailWeek: "marks:trail-week",
  /** Today's hero: the day's hours on one horizon, and the slider that walks them. */
  trailRoute: "marks:trail-route",
} as const;

export type MarksTopic = (typeof MARKS_TOPIC)[keyof typeof MARKS_TOPIC];

const BEST_HOUR_IS_YOURS =
  "Unlike the rough and easy hours, which everyone shares, that one is yours alone.";

export const MARKS_ENTRIES: Record<string, GlossaryEntry> = {
  [MARKS_TOPIC.trailWeek]: {
    title: "The week ahead",
    body: [
      "A high day leans your way, a low day is one to take slower, and the middle is even. Each point carries that day's animal.",
      "Today is the filled disc, and a ringed day is the one on screen. Tap any day to open it.",
    ],
  },
  [MARKS_TOPIC.trailRoute]: {
    title: "Today's hours",
    body: [
      "The line is the whole day, from 11 pm on the left, through noon, round to 11 pm again on the right. Each point on it is a two-hour stretch.",
      "The hollow ring is the day's rough hour, when small things tend to jostle: keep it for routine work. The green dot is the easy hour, when plans tend to settle without a fuss: put the conversation that matters there.",
      `The star marks your best hour: the two hours whose element your birth chart runs better with. ${BEST_HOUR_IS_YOURS}`,
      "The pill labelled Now stands over the hour you're in. The lit ring follows the slider below: move it to read any hour, and the light moves with it.",
    ],
  },
};
