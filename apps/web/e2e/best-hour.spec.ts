import { expect, test } from "@playwright/test";
import { FIXTURE_A, pinClock, seedStore } from "./helpers";

/**
 * The reader's best hour beside the day's easy and rough hours (M24-13).
 * Fixture A on 2026-07-12: easy 3–5 am, rough 9–11 am, best 11 am–1 pm
 * (Fire). On 2026-07-07 the best hour is the easy hour, 1–3 pm. The hero
 * draws them on the day's horizon; the scrubber reads them out.
 */

const OWN_DAY = "2026-07-12";
const SHARED_DAY = "2026-07-07";

test.use({ viewport: { width: 390, height: 844 } });

test("the hours card keeps Easiest and Roughest and adds the best hour", async ({ page, context }) => {
  await seedStore(context, { profile: FIXTURE_A });
  await pinClock(context, `${OWN_DAY}T02:00:00Z`);
  await page.goto("/today/");

  const card = page.locator('a[data-topic="hours"]');
  await expect(card).toContainText("Easiest 3–5 am");
  await expect(card).toContainText("Roughest 9–11 am.");
  // The note's wording rotates (M24-11); the window it names doesn't.
  await expect(card.locator("[data-card-note]")).toContainText("11 am–1 pm");
});

test("when the best hour is the easy hour, the card says so once", async ({ page, context }) => {
  await seedStore(context, { profile: FIXTURE_A });
  await pinClock(context, `${SHARED_DAY}T02:00:00Z`);
  await page.goto("/today/");

  const note = page.locator('a[data-topic="hours"] [data-card-note]');
  await expect(note).toHaveText("The easy hour suits you best too.");
});

test("the hours page says why the hour suits you", async ({ page, context }) => {
  await seedStore(context, { profile: FIXTURE_A });
  await pinClock(context, `${OWN_DAY}T02:00:00Z`);
  await page.goto("/today/");
  await page.locator('a[data-topic="hours"]').click();

  await expect(page.getByText("11 am–1 pm suits you best: it brings Fire, and your birth chart runs better with more of it.")).toBeVisible();
});

for (const theme of ["light", "dark"] as const) {
  test(`(${theme}) the best hour lies on the horizon with its own star`, async ({ page, context }) => {
    await seedStore(context, { profile: FIXTURE_A, theme });
    await pinClock(context, `${OWN_DAY}T02:00:00Z`);
    await page.goto("/today/");

    const route = page.locator('svg[aria-label^="Today\'s route"]');
    await expect(route).toHaveAttribute("aria-label", /suits you best 11 am–1 pm$/);
    await expect(route.locator('[data-waypoint="hours"]')).toHaveCount(2);
    const mark = route.locator('[data-waypoint="best-hour"]');
    await expect(mark).toHaveCount(1);
    await expect(mark).toContainText("Suits you best, 11 am–1 pm");
    await expect(mark.locator("[data-best-hour-star]")).toHaveCount(1);
  });
}

test("a best hour that is the easy hour has no mark of its own", async ({ page, context }) => {
  await seedStore(context, { profile: FIXTURE_A });
  await pinClock(context, `${SHARED_DAY}T02:00:00Z`);
  await page.goto("/today/");

  const route = page.locator('svg[aria-label^="Today\'s route"]');
  await expect(route.locator('[data-waypoint="best-hour"]')).toHaveCount(0);
  const easy = route.locator('[data-waypoint="hours"]', { hasText: "Easy, and suits you best, 1–3 pm" });
  await expect(easy).toHaveCount(1);
  await expect(easy.locator("[data-best-hour-star]")).toHaveCount(1);
});

test("the scrubber opens on the hour you are in and walks to the best hour", async ({ page, context }) => {
  await seedStore(context, { profile: FIXTURE_A });
  // 09:00 in Jakarta: inside the rough hour.
  await pinClock(context, `${OWN_DAY}T02:00:00Z`);
  await page.goto("/today/");

  const readout = page.locator("[data-hour-scrubber]");
  await expect(readout).toContainText("9–11 am");
  await expect(readout).toContainText("Now");
  await expect(readout).toContainText("The day's roughest stretch.");

  await page.getByRole("slider", { name: "Hours of the day" }).press("ArrowRight");
  await expect(readout).toContainText("11 am–1 pm");
  await expect(readout).toContainText("The hour that suits you best.");
  await expect(readout).not.toContainText("Now");
});
