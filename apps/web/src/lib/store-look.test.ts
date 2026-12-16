import { beforeEach, describe, expect, it } from "vitest";
import { importBackup } from "./backup";
import { DEFAULT_LOOK, STORE_KEY, emptyStore, loadStore, saveOnboardingResult } from "./store";
import type { StoredProfile } from "./store-types";
import { parseLookPreference } from "./store-types";
import { FakeStorage } from "./testing/fake-storage";

let localStorage: FakeStorage;

beforeEach(() => {
  localStorage = new FakeStorage();
  Object.assign(globalThis, { window: { localStorage, sessionStorage: new FakeStorage() } });
});

/**
 * The app draws one design now, but the stored `look` field stays part of the
 * v2 document (and so of backups and the future sync payload): it must keep
 * reading safely from every document a device may hold.
 */
describe("the stored look field in the v2 store", () => {
  it("defaults to the dial look (M19.9-13)", () => {
    expect(DEFAULT_LOOK).toBe("dial");
    expect(emptyStore().look).toBe("dial");
    expect(loadStore().look).toBe("dial");
  });

  it("a v2 document written before looks existed reads with the default look", () => {
    const older: Record<string, unknown> = { ...emptyStore() };
    delete older.look;
    localStorage.setItem(STORE_KEY, JSON.stringify(older));

    expect(loadStore().look).toBe("dial");
  });

  it("a look the reader never chose reads as the default, whatever is stored (M19.9-13 R3)", () => {
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...emptyStore(), profile: PROFILE, look: "trail", lookPromptSeen: false }));

    expect(loadStore().look).toBe("dial");
  });

  it("a look the reader chose survives the new default (M19.9-13 R2)", () => {
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...emptyStore(), profile: PROFILE, look: "trail", lookPromptSeen: true }));

    expect(loadStore().look).toBe("trail");
  });

  it("an unknown stored look falls back to the default instead of throwing", () => {
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...emptyStore(), look: "neon", lookPromptSeen: true }));

    expect(loadStore().look).toBe("dial");
  });

  it("a backup made before looks existed restores with the default look", () => {
    const store: Record<string, unknown> = { ...emptyStore() };
    delete store.look;
    const backup = { app: "daymaster", version: 2, exportedAt: new Date().toISOString(), store };

    expect(importBackup(JSON.stringify(backup))).toBe("ok");
    expect(loadStore().look).toBe("dial");
  });
});

describe("parseLookPreference", () => {
  it("accepts the three looks and rejects anything else", () => {
    expect(parseLookPreference("trail")).toBe("trail");
    expect(parseLookPreference("almanac")).toBe("almanac");
    expect(parseLookPreference("dial")).toBe("dial");
    expect(parseLookPreference("a")).toBeNull();
    expect(parseLookPreference(undefined)).toBeNull();
  });
});

const PROFILE: StoredProfile = {
  birth: {
    date: "1994-12-08",
    time: "16:30",
    city: { name: "Jakarta", country: "Indonesia", lat: -6.2146, lng: 106.8451, tz: "Asia/Jakarta" },
    sex: "male"
  },
  config: { lateZiHour: "midnight", trueSolarTime: false },
  createdAt: "2026-01-01T00:00:00.000Z"
};

describe("onboarding's save", () => {
  it("saves the profile and the look together", () => {
    expect(saveOnboardingResult(PROFILE, "almanac")).toBe(true);

    const stored = loadStore();
    expect(stored.profile?.birth.date).toBe("1994-12-08");
    expect(stored.look).toBe("almanac");
    expect(stored.lookPromptSeen).toBe(true);
  });
});
