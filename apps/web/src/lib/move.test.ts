import { beforeEach, describe, expect, it } from "vitest";
import {
  MAX_MOVE_URL_LENGTH,
  dismissMoveNotice,
  importMove,
  planMove,
  readMoveNotice,
  readMovePayload
} from "./move";
import { JOURNAL_NOTE_MAX, STORE_KEY, emptyStore, type DaymasterStore } from "./store";
import { FakeStorage } from "./testing/fake-storage";

const STREAK_KEY = "daymaster.streak.v1";

let localStorage: FakeStorage;

function freshOrigin(): void {
  localStorage = new FakeStorage();
  Object.assign(globalThis, { window: { localStorage, sessionStorage: new FakeStorage() } });
}

function fullStore(note = "Said the hard thing — kindly."): DaymasterStore {
  return {
    ...emptyStore(),
    profile: {
      birth: {
        date: "1990-05-17",
        time: "08:30",
        sex: "female",
        city: { name: "Manila", country: "Philippines", lat: 14.5995, lng: 120.9842, tz: "Asia/Manila" }
      },
      config: { lateZiHour: "midnight", trueSolarTime: false },
      createdAt: "2026-10-01T00:00:00.000Z"
    },
    people: [
      {
        id: "p1",
        name: "Rén Ō'Neill",
        birth: {
          date: "1992-02-02",
          time: null,
          sex: "female",
          city: { name: "Cebu", country: "Philippines", lat: 10.3157, lng: 123.8854, tz: "Asia/Manila" }
        }
      }
    ],
    journal: { "2026-12-15": { mark: "rang-true", note, updatedAt: "2026-12-15T10:00:00.000Z" } },
    look: "almanac",
    lookPromptSeen: true,
    theme: "dark"
  };
}

/** Writes on the old origin, plans the move, then switches to a fresh new origin. */
function moveAcross(store: DaymasterStore | null, streak: string | null): ReturnType<typeof planMove> {
  freshOrigin();
  if (store !== null) {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  }
  if (streak !== null) {
    localStorage.setItem(STREAK_KEY, streak);
  }
  const plan = planMove();
  freshOrigin();
  return plan;
}

beforeEach(freshOrigin);

describe("planning the move on the old origin", () => {
  it("carries the whole store and the streak in the fragment, never the path or query", () => {
    const plan = moveAcross(fullStore(), JSON.stringify({ count: 6, lastOpen: "2026-12-15" }));
    const url = new URL(plan.url);
    expect(plan.fitsInUrl).toBe(true);
    expect(url.origin).toBe("https://dailybazi.vercel.app");
    expect(url.pathname).toBe("/");
    expect(url.search).toBe("");
    expect(url.hash.startsWith("#move=")).toBe(true);
  });

  it("goes to the new address bare when nothing is stored", () => {
    const plan = moveAcross(null, null);
    expect(plan).toEqual({ url: "https://dailybazi.vercel.app/", fitsInUrl: true });
  });

  it("goes bare and says so when the payload is too long for a URL", () => {
    const entries = Math.ceil(MAX_MOVE_URL_LENGTH / JOURNAL_NOTE_MAX) + 1;
    const journal: DaymasterStore["journal"] = {};
    for (let day = 0; day < entries; day += 1) {
      const date = new Date(Date.UTC(2020, 0, 1 + day)).toISOString().slice(0, 10);
      journal[date] = { mark: "rang-true", note: "x".repeat(JOURNAL_NOTE_MAX), updatedAt: `${date}T10:00:00.000Z` };
    }
    const plan = moveAcross({ ...fullStore(), journal }, null);
    expect(plan).toEqual({ url: "https://dailybazi.vercel.app/", fitsInUrl: false });
  });
});

describe("importing on the new origin", () => {
  it("round-trips the profile, people, journal, preferences and streak", () => {
    const sent = fullStore();
    const plan = moveAcross(sent, JSON.stringify({ count: 6, lastOpen: "2026-12-15" }));
    const payload = readMovePayload(new URL(plan.url).hash);
    expect(payload).not.toBeNull();

    expect(importMove(payload ?? "")).toBe("imported");

    const stored = JSON.parse(localStorage.getItem(STORE_KEY) ?? "null") as DaymasterStore;
    expect(stored.profile).toEqual(sent.profile);
    expect(stored.people).toEqual(sent.people);
    expect(stored.journal).toEqual(sent.journal);
    expect(stored.look).toBe("almanac");
    expect(stored.theme).toBe("dark");
    expect(JSON.parse(localStorage.getItem(STREAK_KEY) ?? "null")).toEqual({ count: 6, lastOpen: "2026-12-15" });
    expect(readMoveNotice()).toEqual({ kind: "moved" });
  });

  it("imports a store without a streak and leaves the streak absent", () => {
    const plan = moveAcross(fullStore(), null);
    expect(importMove(readMovePayload(new URL(plan.url).hash) ?? "")).toBe("imported");
    expect(localStorage.getItem(STREAK_KEY)).toBeNull();
  });

  it("keeps a profile already on the new origin and ignores the incoming move (R5)", () => {
    const plan = moveAcross(fullStore(), JSON.stringify({ count: 6, lastOpen: "2026-12-15" }));
    const existing = JSON.stringify({ ...fullStore(), people: [] });
    localStorage.setItem(STORE_KEY, existing);
    localStorage.setItem(STREAK_KEY, JSON.stringify({ count: 2, lastOpen: "2026-12-16" }));

    expect(importMove(readMovePayload(new URL(plan.url).hash) ?? "")).toBe("kept-existing");

    expect(localStorage.getItem(STORE_KEY)).toBe(existing);
    expect(localStorage.getItem(STREAK_KEY)).toBe(JSON.stringify({ count: 2, lastOpen: "2026-12-16" }));
  });

  it("holds the ignored data for a one-time backup offer (Q5)", () => {
    const plan = moveAcross(fullStore(), null);
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...fullStore(), people: [] }));

    importMove(readMovePayload(new URL(plan.url).hash) ?? "");

    const notice = readMoveNotice();
    expect(notice?.kind).toBe("kept");
    expect(notice?.kind === "kept" ? notice.backup.store.people.map((person) => person.name) : []).toEqual([
      "Rén Ō'Neill"
    ]);
  });

  it.each([
    ["not base64", "%%%"],
    ["not JSON", btoa("hello")],
    ["the wrong shape", btoa(JSON.stringify({ app: "daymaster", kind: "move", backup: { app: "other" } }))]
  ])("changes nothing for a payload that is %s", (_label, payload) => {
    expect(importMove(payload)).toBe("invalid");
    expect(localStorage.getItem(STORE_KEY)).toBeNull();
    expect(localStorage.getItem(STREAK_KEY)).toBeNull();
    expect(readMoveNotice()).toBeNull();
  });

  it("ignores a malformed streak but still imports the store", () => {
    const plan = moveAcross(fullStore(), JSON.stringify({ count: "six" }));
    expect(importMove(readMovePayload(new URL(plan.url).hash) ?? "")).toBe("imported");
    expect(localStorage.getItem(STREAK_KEY)).toBeNull();
  });
});

describe("reading the fragment", () => {
  it("finds the payload and nothing else", () => {
    expect(readMovePayload("#move=abc")).toBe("abc");
    expect(readMovePayload("#share=abc")).toBeNull();
    expect(readMovePayload("")).toBeNull();
    expect(readMovePayload("#move=")).toBeNull();
  });
});

describe("the one-time notice", () => {
  it("is there only after a move and stays dismissed", () => {
    expect(readMoveNotice()).toBeNull();
    const plan = moveAcross(fullStore(), null);
    importMove(readMovePayload(new URL(plan.url).hash) ?? "");
    expect(readMoveNotice()).toEqual({ kind: "moved" });
    dismissMoveNotice();
    expect(readMoveNotice()).toBeNull();
  });

  it("reads a damaged flag as no notice", () => {
    localStorage.setItem("daymaster.moved-notice.v1", "{oops");
    expect(readMoveNotice()).toBeNull();
    localStorage.setItem("daymaster.moved-notice.v1", JSON.stringify({ kind: "kept", backup: { app: "other" } }));
    expect(readMoveNotice()).toBeNull();
  });
});
