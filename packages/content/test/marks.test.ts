/**
 * "What the marks mean" (M24-15): each link's sheet names exactly the marks
 * its look draws, and none of the retired week strip's.
 */

import { describe, expect, it } from "vitest";
import { MARKS_TOPIC, glossaryEntry } from "../src/index.js";

function sheetText(topic: string): string {
  const entry = glossaryEntry(topic);
  expect(entry, topic).toBeDefined();
  return `${entry!.title} ${entry!.body.join(" ")}`;
}

/** The retired strip's marks: no look draws them any more. */
const RETIRED_MARKS = [/filled dot/i, /open ring/i, /short dash/i];

/** System terms Today keeps off its screens (M20-21). */
const SYSTEM_TERMS = [/\bclash/i, /\bcombine/i, /\bsign\b/i, /old calendars/i];

/**
 * The anchor pair is dark on light and light on dark, and the even mark's
 * hairline takes the terrain's tint: no mark is named by either.
 */
const THEME_BOUND = [/\bdark\b/i, /\bblack\b/i, /\bwhite\b/i, /\bgr[ae]y\b/i];

/** Instrument and the route draw rings, arcs and circles: no dots or dashes on them. */

describe("what the marks mean", () => {
  for (const topic of Object.values(MARKS_TOPIC)) {
    it(`${topic}: no retired marks, no system terms, nothing that flips with the theme`, () => {
      const text = sheetText(topic);
      for (const pattern of [...RETIRED_MARKS, ...SYSTEM_TERMS, ...THEME_BOUND]) {
        expect(pattern.test(text), `${topic} matches ${pattern}`).toBe(false);
      }
    });
  }

  it("the week strip names its heights and animals", () => {
    const text = sheetText(MARKS_TOPIC.trailWeek);
    for (const mark of ["high day", "low day", "middle", "animal", "filled disc"]) {
      expect(text).toContain(mark);
    }
  });

  it("the hours sheet names every mark on Today's horizon", () => {
    const text = sheetText(MARKS_TOPIC.trailRoute);
    for (const mark of ["11 pm on the left", "noon", "two-hour stretch", "hollow ring", "green dot", "star marks your best hour", "labelled Now", "lit ring follows the slider"]) {
      expect(text).toContain(mark);
    }
  });

  it("the rough mark comes with what to do with it", () => {
    expect(sheetText(MARKS_TOPIC.trailRoute)).toContain("rough hour, when small things tend to jostle: keep it for routine work");
  });
});
