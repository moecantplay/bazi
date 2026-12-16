import { expect, test } from "@playwright/test";
import { FIXTURE_A, pinClock, seedStore } from "./helpers";

/**
 * NOW on Today's horizon: a pill naming the clock, standing over the hour it
 * is in and kept inside the hero at either end of the day. Fixture A on
 * 2026-10-13 (Jakarta), at the morning, mid-morning and evening moments the
 * old fixed pill was checked at (M24-14).
 */

test.use({ viewport: { width: 390, height: 844 } });

/** The horizon runs from 11 pm at the left edge, so a morning pill sits left of centre and an evening one right. */
const MOMENTS = [
  { utc: "2026-10-12T23:30:00Z", clock: "Now 6:30", side: "left" },
  { utc: "2026-10-13T03:00:00Z", clock: "Now 10:00", side: "left" },
  { utc: "2026-10-13T11:00:00Z", clock: "Now 18:00", side: "right" }
] as const;

for (const { utc, clock, side } of MOMENTS) {
  test(`at ${clock} the pill names the clock, ${side} of centre, inside the hero`, async ({ page, context }) => {
    await seedStore(context, { profile: FIXTURE_A });
    await pinClock(context, utc);
    await page.goto("/today/");

    const pill = page.locator("[data-now-pill]");
    await expect(pill).toHaveText(clock);
    const hero = (await page.locator("[data-hero]").boundingBox())!;
    const box = (await pill.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(hero.x);
    expect(box.x + box.width).toBeLessThanOrEqual(hero.x + hero.width);
    const centre = box.x + box.width / 2;
    const middle = hero.x + hero.width / 2;
    if (side === "left") {
      expect(centre).toBeLessThan(middle);
    } else {
      expect(centre).toBeGreaterThan(middle);
    }
  });
}
