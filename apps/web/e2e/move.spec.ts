/**
 * M19.8-10: moving from the retired host to the current origin. Both real
 * hostnames are routed to the local static export, so the browser keeps them
 * as two origins with separate storage, the way production does. The edge
 * redirect itself is Vercel's and is checked live; here the reader starts on
 * the old origin's move page.
 */

import { readFile } from "node:fs/promises";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { FIXTURE_A, FIXTURE_LATE_ZI, STORE_KEY, pinClock } from "./helpers";
import { CURRENT_ORIGIN, RETIRED_HOST } from "../deploy-hosts.mjs";

const OLD_ORIGIN = `https://${RETIRED_HOST}`;
const STREAK_KEY = "daymaster.streak.v1";
const JOURNAL_NOTE_MAX = 140;

// The service worker is the live check's business; here it would only cache.
test.use({ serviceWorkers: "block" });

/** Serve both production origins from the local export, keeping every URL each one asked for. */
async function routeBothOrigins(context: BrowserContext, baseURL: string): Promise<string[]> {
  const requested: string[] = [];
  for (const origin of [OLD_ORIGIN, CURRENT_ORIGIN]) {
    await context.route(`${origin}/**`, async (route) => {
      const url = new URL(route.request().url());
      requested.push(url.href);
      try {
        const response = await route.fetch({ url: `${baseURL}${url.pathname}${url.search}` });
        await route.fulfill({ response });
      } catch (error) {
        // The move page navigates away by design; an asset still in flight
        // then has no page waiting for it. Anything else is a real failure.
        if (error instanceof Error && /disposed|closed/i.test(error.message)) {
          return;
        }
        throw error;
      }
    });
  }
  return requested;
}

/** Write a store (and optionally a streak) on one origin only, before its first script runs. */
async function seedOrigin(
  context: BrowserContext,
  hostname: string,
  store: Record<string, unknown>,
  streak: Record<string, unknown> | null = null
): Promise<void> {
  await context.addInitScript(
    ([host, storeKey, storeJson, streakKey, streakJson]) => {
      if (window.location.hostname !== host || window.localStorage.getItem(storeKey) !== null) {
        return;
      }
      window.localStorage.setItem(storeKey, storeJson);
      if (streakJson !== "null") {
        window.localStorage.setItem(streakKey, streakJson);
      }
    },
    [hostname, STORE_KEY, JSON.stringify(store), STREAK_KEY, JSON.stringify(streak)] as const
  );
}

function storeWith(profile: unknown, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    app: "daymaster",
    version: 2,
    updatedAt: "2026-12-15T10:00:00.000Z",
    profile,
    people: [],
    activePersonId: null,
    theme: "system",
    look: process.env.E2E_LOOK ?? "trail",
    lookPromptSeen: true,
    ...extra
  };
}

/** `count` days of journal, each note at full length. */
function longJournal(count: number): Record<string, unknown> {
  const journal: Record<string, unknown> = {};
  for (let day = 0; day < count; day += 1) {
    const date = new Date(Date.UTC(2020, 0, 1 + day)).toISOString().slice(0, 10);
    journal[date] = { mark: "rang-true", note: "x".repeat(JOURNAL_NOTE_MAX), updatedAt: `${date}T10:00:00.000Z` };
  }
  return journal;
}

async function readNewOrigin(page: Page): Promise<{ store: Record<string, unknown> | null; streak: unknown }> {
  return page.evaluate(
    ([storeKey, streakKey]) => ({
      store: JSON.parse(window.localStorage.getItem(storeKey) ?? "null"),
      streak: JSON.parse(window.localStorage.getItem(streakKey) ?? "null")
    }),
    [STORE_KEY, STREAK_KEY] as const
  );
}

interface DownloadedBackup {
  store: { profile: unknown; people: unknown[] };
}

/** Run `action`, which starts a download, and parse the backup file it saves. */
async function downloadedJson(page: Page, action: () => Promise<void>): Promise<DownloadedBackup> {
  const downloadPromise = page.waitForEvent("download");
  await action();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("daymaster-backup.json");
  const path = await download.path();
  return JSON.parse(await readFile(path, "utf8")) as DownloadedBackup;
}

const PERSON = { id: "p1", name: "Rén Ō'Neill", birth: FIXTURE_LATE_ZI.birth };
const ENTRY = { mark: "rang-true", note: "Said the hard thing, kindly.", updatedAt: "2026-12-15T10:00:00.000Z" };

test("the chart, people, journal and streak arrive at the new address, never via the server", async ({
  page,
  context,
  baseURL
}) => {
  const requested = await routeBothOrigins(context, baseURL ?? "");
  await pinClock(context, "2026-12-16T03:00:00.000Z");
  await seedOrigin(
    context,
    RETIRED_HOST,
    storeWith(FIXTURE_A, { people: [PERSON], journal: { "2026-12-15": ENTRY } }),
    { count: 6, lastOpen: "2026-12-15" }
  );

  await page.goto(`${OLD_ORIGIN}/move/`);

  await expect(page).toHaveURL(`${CURRENT_ORIGIN}/today/`);
  expect(await page.evaluate(() => window.location.hash)).toBe("");
  const { store, streak } = await readNewOrigin(page);
  expect(store?.profile).toMatchObject({ birth: FIXTURE_A.birth });
  expect(store?.people).toEqual([PERSON]);
  expect(store?.journal).toEqual({ "2026-12-15": ENTRY });
  // Yesterday's streak of 6 carried over, so opening Today continues it.
  expect(streak).toEqual({ count: 7, lastOpen: "2026-12-16" });
  expect(requested.some((url) => url.includes("move="))).toBe(false);

  // The one-time note (R7): shown after the import with a backup to restore
  // in a new home-screen icon (Q4), gone for good once closed.
  const notice = page.getByText("Daymaster lives at this address now.", { exact: false });
  await expect(notice).toBeVisible();
  const backup = await downloadedJson(page, () => page.getByRole("button", { name: "Save a backup" }).click());
  expect(backup.store.people).toEqual([PERSON]);
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(notice).toBeHidden();
  await page.reload();
  await expect(page.getByRole("button", { name: "Got it" })).toHaveCount(0);
});

test("a chart already at the new address is kept, and the incoming one offered as a backup", async ({
  page,
  context,
  baseURL
}) => {
  await routeBothOrigins(context, baseURL ?? "");
  await seedOrigin(context, RETIRED_HOST, storeWith(FIXTURE_A, { people: [PERSON] }));
  await seedOrigin(context, new URL(CURRENT_ORIGIN).hostname, storeWith(FIXTURE_LATE_ZI));

  await page.goto(`${OLD_ORIGIN}/move/`);

  await expect(page).toHaveURL(`${CURRENT_ORIGIN}/today/`);
  expect(await page.evaluate(() => window.location.hash)).toBe("");
  const { store } = await readNewOrigin(page);
  expect(store?.profile).toMatchObject({ birth: FIXTURE_LATE_ZI.birth });
  expect(store?.people).toEqual([]);

  // The incoming data isn't dropped silently (Q5): it's offered as a file.
  await expect(page.getByText("wasn’t brought over", { exact: false })).toBeVisible();
  const backup = await downloadedJson(page, () => page.getByRole("button", { name: "Save it as a backup" }).click());
  expect(backup.store.people).toEqual([PERSON]);
  expect(backup.store.profile).toMatchObject({ birth: FIXTURE_A.birth });
  await page.getByRole("button", { name: "Got it" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Got it" })).toHaveCount(0);
  expect((await readNewOrigin(page)).store?.profile).toMatchObject({ birth: FIXTURE_LATE_ZI.birth });
});

test("a damaged payload stores nothing and lands on onboarding with a clean address bar", async ({
  page,
  context,
  baseURL
}) => {
  await routeBothOrigins(context, baseURL ?? "");

  await page.goto(`${CURRENT_ORIGIN}/#move=not-a-real-payload`);

  await expect(page).toHaveURL(/\/onboarding\/?$/);
  expect(await page.evaluate(() => window.location.hash)).toBe("");
  const { store } = await readNewOrigin(page);
  expect(store?.profile ?? null).toBeNull();
});

test("a payload near the size limit still arrives, in every browser", async ({ page, context, baseURL }) => {
  await routeBothOrigins(context, baseURL ?? "");
  await seedOrigin(context, RETIRED_HOST, storeWith(FIXTURE_A, { journal: longJournal(780) }));

  await page.goto(`${OLD_ORIGIN}/move/`);

  await expect(page).toHaveURL(`${CURRENT_ORIGIN}/today/`);
  const { store } = await readNewOrigin(page);
  expect(Object.keys((store?.journal ?? {}) as object)).toHaveLength(780);
});

test("too much to carry: offer a backup, then continue to restore it", async ({ page, context, baseURL }) => {
  await routeBothOrigins(context, baseURL ?? "");
  await seedOrigin(context, RETIRED_HOST, storeWith(FIXTURE_A, { journal: longJournal(1300) }));

  await page.goto(`${OLD_ORIGIN}/move/`);

  await expect(page.getByRole("heading", { name: "Daymaster has a new address" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save a backup" }).click();
  expect((await downloadPromise).suggestedFilename()).toBe("daymaster-backup.json");

  await page.getByRole("button", { name: "Continue to the new address" }).click();
  await expect(page).toHaveURL(`${CURRENT_ORIGIN}/onboarding/`);
  await expect(page.getByText("Have a backup file? Restore it")).toBeVisible();
});
