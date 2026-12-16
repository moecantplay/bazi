/**
 * The single gateway to the persisted app document (`daymaster.store.v2`):
 * profile, saved people, the active comparison person, and the theme and
 * look preferences, all in one versioned JSON blob — the shape M20's sync payload
 * will eventually mirror. Replaces the six separate `daymaster.*.v1` keys
 * apps/web used (profile.ts, people.ts, theme.ts).
 *
 * `loadStore` is the single read path every screen goes through, and it is
 * also where the one-time legacy migration (store-migration.ts) is invoked:
 * the first read of the store IS "app boot" for a client-rendered app with no
 * server round trip, so there is no separate init step to wire up or forget.
 * Once `daymaster.store.v2` exists, migration is skipped on every later call.
 *
 * The reading streak (`daymaster.streak.v1`, see streak.ts once ported) is a
 * deliberate carve-out and never joins this document — see the M19 plan's
 * decision C. `deleteAllData` below still clears it as one user action.
 */

import { startFirstWeek } from "@daymaster/presentation";
import { migrateLegacyStore } from "./store-migration";
import { parseLookPreference, sanitizeFirstWeek, toStoredProfile } from "./store-types";
import type { FirstWeekState, LookPreference, StoredBirth, StoredPerson, StoredProfile, ThemePreference } from "./store-types";

export const STORE_KEY = "daymaster.store.v2";
const STREAK_KEY = "daymaster.streak.v1";
/** The one-time notice after a move (M19.8-10), and any data it holds aside for a backup; device-local, outside the store like the streak. */
export const MOVED_NOTICE_KEY = "daymaster.moved-notice.v1";
/** The onboarding draft (session-scoped). v2 since M24-05 renumbered the steps; v1 is still cleared on delete. */
export const ONBOARDING_DRAFT_KEY = "daymaster.onboarding.v2";
const LEGACY_ONBOARDING_DRAFT_KEY = "daymaster.onboarding.v1";
/** Session-scoped stash for a birth that arrived via a share link — see share-link.ts. */
export const SHARE_INCOMING_KEY = "daymaster.share-incoming.v1";

/** How a day's reading landed, in the reader's own judgement. */
export type JournalMark = "rang-true" | "did-not-fit";

/** One day's journal: the mark and an optional short note. */
export interface JournalEntry {
  mark: JournalMark;
  note: string;
  updatedAt: string; // ISO
}

/** Longest note kept — a line, not a diary page. */
export const JOURNAL_NOTE_MAX = 140;

/**
 * The look for anyone who hasn't chosen one, including every store written
 * before looks existed. Instrument since M19.9-13 (owner, 2026-10-10).
 */
export const DEFAULT_LOOK: LookPreference = "dial";

export interface DaymasterStore {
  app: "daymaster";
  version: 2;
  updatedAt: string; // ISO
  profile: StoredProfile | null;
  people: StoredPerson[];
  activePersonId: string | null;
  theme: ThemePreference;
  /**
   * Per-day marks keyed by ISO date. Added 2026-09-10 as an additive field on
   * the v2 document (older documents simply lack it and read as empty), so no
   * version bump or migration step was needed.
   */
  journal: Record<string, JournalEntry>;
  /** Additive v2 field like `journal` (2026-09-29): older documents read as DEFAULT_LOOK. */
  look: LookPreference;
  /**
   * Whether the reader has been told they can choose a look (M19.9-04): set by
   * onboarding's look step or by answering the one-time note on Today.
   * Additive; older documents read as false, so existing readers see the note once.
   */
  lookPromptSeen: boolean;
  /**
   * Whether this reader allows anonymous usage counts (M19.8-06). Additive
   * like `look`; older documents read as true. Counting also needs a build
   * configured for it and no Global Privacy Control / Do Not Track signal.
   */
  usageCounts: boolean;
  /**
   * The reader's first week on Today (M24-10). Onboarding starts it; null once
   * it's over. Additive like `journal`; older documents read as null, so
   * readers who had a chart before M24-10 never see it.
   */
  firstWeek: FirstWeekState | null;
}

export function emptyStore(): DaymasterStore {
  return {
    app: "daymaster",
    version: 2,
    updatedAt: new Date().toISOString(),
    profile: null,
    people: [],
    activePersonId: null,
    theme: "system",
    journal: {},
    look: DEFAULT_LOOK,
    lookPromptSeen: false,
    usageCounts: true,
    firstWeek: null
  };
}

function isJournalEntry(value: unknown): value is JournalEntry {
  if (!isObject(value)) {
    return false;
  }
  return (
    (value.mark === "rang-true" || value.mark === "did-not-fit") &&
    typeof value.note === "string" &&
    typeof value.updatedAt === "string"
  );
}

/** Keeps only well-formed entries under ISO-date keys; anything else is dropped, never thrown on. */
function sanitizeJournal(value: unknown): Record<string, JournalEntry> {
  if (!isObject(value)) {
    return {};
  }
  const clean: Record<string, JournalEntry> = {};
  for (const [date, entry] of Object.entries(value)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(date) && isJournalEntry(entry)) {
      clean[date] = { mark: entry.mark, note: entry.note.slice(0, JOURNAL_NOTE_MAX), updatedAt: entry.updatedAt };
    }
  }
  return clean;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Structural check for a v2 document read back from storage. */
export function isDaymasterStore(value: unknown): value is DaymasterStore {
  if (!isObject(value)) {
    return false;
  }
  return value.app === "daymaster" && value.version === 2 && typeof value.updatedAt === "string";
}

/**
 * The stored document as it is, or null when there is none — never runs the
 * legacy migration and never writes. For readers that must not create a store
 * as a side effect: usage counts run on every screen, including the one right
 * after "Delete my data" (M19.8-06).
 */
export function peekStore(): DaymasterStore | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw === null) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isDaymasterStore(parsed)) {
      return null;
    }
    // Fields added after v2 shipped are filled in here so every reader
    // sees the complete shape, whatever vintage of document is on disk.
    const fields = parsed as {
      journal?: unknown;
      look?: unknown;
      lookPromptSeen?: unknown;
      usageCounts?: unknown;
      firstWeek?: unknown;
    };
    return {
      ...parsed,
      journal: sanitizeJournal(fields.journal),
      // Every save writes `look`, so only `lookPromptSeen` tells a choice from
      // the default of the day: a look the reader never chose follows the
      // current default (M19.9-13). Mirrored in layout.tsx's pre-paint script.
      look: fields.lookPromptSeen === true ? (parseLookPreference(fields.look) ?? DEFAULT_LOOK) : DEFAULT_LOOK,
      lookPromptSeen: fields.lookPromptSeen === true,
      usageCounts: fields.usageCounts !== false,
      firstWeek: sanitizeFirstWeek(fields.firstWeek)
    };
  } catch {
    // Malformed JSON or storage access denied: nothing readable.
    return null;
  }
}

/** The stored document, migrating legacy keys into it on first read. Never null — an absent store reads as `emptyStore()`. */
export function loadStore(): DaymasterStore {
  if (typeof window === "undefined") {
    return emptyStore();
  }
  return peekStore() ?? migrateLegacyStore();
}

/** Persist the whole document, replacing any existing one. Returns false when storage refuses the write. */
export function saveStore(store: DaymasterStore): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    // Profiles reach here decorated with the transient readingZone (ProfileGate);
    // toStoredProfile rebuilds only the persisted fields so it never lands on disk.
    const profile = store.profile === null ? null : toStoredProfile(store.profile);
    window.localStorage.setItem(
      STORE_KEY,
      JSON.stringify({ ...store, profile, updatedAt: new Date().toISOString() })
    );
    return true;
  } catch {
    return false;
  }
}

/** Writes a profile into the store, leaving people/theme/activePersonId untouched. The onboarding reveal step's save path. */
export function saveProfile(profile: StoredProfile): boolean {
  return saveStore({ ...loadStore(), profile });
}

function newPersonId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `person-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
}

/** The saved comparison people, in the order they were added. */
export function loadPeople(): StoredPerson[] {
  return loadStore().people;
}

/** Adds a new saved person and returns it, or null when storage refuses the write. */
export function addPerson(name: string, birth: StoredBirth): StoredPerson | null {
  const person: StoredPerson = { id: newPersonId(), name, birth };
  const store = loadStore();
  const ok = saveStore({ ...store, people: [...store.people, person] });
  return ok ? person : null;
}

/** Removes a saved person, clearing the active selection if it pointed at them. */
export function removePerson(id: string): void {
  const store = loadStore();
  saveStore({
    ...store,
    people: store.people.filter((person) => person.id !== id),
    activePersonId: store.activePersonId === id ? null : store.activePersonId
  });
}

/** The saved person currently selected for Compare, or null when none is. */
export function loadActivePersonId(): string | null {
  return loadStore().activePersonId;
}

export function setActivePersonId(id: string | null): void {
  saveStore({ ...loadStore(), activePersonId: id });
}

/** The journal entry for one ISO date, or null when the day is unmarked. */
export function loadJournalEntry(dateISO: string): JournalEntry | null {
  return loadStore().journal[dateISO] ?? null;
}

/** Marks a day (replacing any earlier mark), trimming the note to JOURNAL_NOTE_MAX. */
export function saveJournalEntry(dateISO: string, mark: JournalMark, note: string): boolean {
  const store = loadStore();
  const entry: JournalEntry = { mark, note: note.slice(0, JOURNAL_NOTE_MAX), updatedAt: new Date().toISOString() };
  return saveStore({ ...store, journal: { ...store.journal, [dateISO]: entry } });
}

/** Clears a day's mark and note. */
export function removeJournalEntry(dateISO: string): boolean {
  const store = loadStore();
  const journal = { ...store.journal };
  delete journal[dateISO];
  return saveStore({ ...store, journal });
}

/** The user's Appearance choice (Settings). Defaults to "system". */
export function loadThemePreference(): ThemePreference {
  return loadStore().theme;
}

/** Stamp (or clear) data-theme on <html> so the CSS tokens switch immediately. */
export function applyThemePreference(theme: ThemePreference): void {
  if (typeof document === "undefined") {
    return;
  }
  if (theme === "system") {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = theme;
  }
}

/** Persist the preference and apply it immediately, matching the pre-paint init script's read shape. */
export function saveThemePreference(theme: ThemePreference): void {
  saveStore({ ...loadStore(), theme });
  applyThemePreference(theme);
}

/** The user's chosen look. Defaults to DEFAULT_LOOK. */
export function loadLookPreference(): LookPreference {
  return loadStore().look;
}

/** Stamp data-look on <html> so look-keyed CSS and useLook() switch immediately. */
export function applyLookPreference(look: LookPreference): void {
  if (typeof document === "undefined") {
    return;
  }
  document.documentElement.dataset.look = look;
}

/** Persist the look as the reader's choice and apply it immediately, matching the pre-paint init script's read shape. */
export function saveLookPreference(look: LookPreference): void {
  saveStore({ ...loadStore(), look, lookPromptSeen: true });
  applyLookPreference(look);
}

/** Whether this reader allows anonymous usage counts (M19.8-06). */
export function loadUsageCountsPreference(): boolean {
  return loadStore().usageCounts;
}

export function saveUsageCountsPreference(allowed: boolean): void {
  saveStore({ ...loadStore(), usageCounts: allowed });
}

/** Onboarding's save: the new profile, its look, and the start of the reader's first week, together. */
export function saveOnboardingResult(profile: StoredProfile, look: LookPreference): boolean {
  const saved = saveStore({ ...loadStore(), profile, look, lookPromptSeen: true, firstWeek: startFirstWeek() });
  if (saved) {
    applyLookPreference(look);
  }
  return saved;
}

/** The reader's first week, or null when it's over or never started. */
export function loadFirstWeek(): FirstWeekState | null {
  return loadStore().firstWeek;
}

export function setFirstWeek(firstWeek: FirstWeekState | null): void {
  saveStore({ ...loadStore(), firstWeek });
}

/** True for a reader with a profile who has never been told they can choose a look. */
export function shouldShowLookIntro(): boolean {
  const store = loadStore();
  return store.profile !== null && !store.lookPromptSeen;
}

/** The one-time note's answer (keeping the current look counts): save it, apply it, never ask again. */
export function answerLookIntro(look: LookPreference): void {
  saveStore({ ...loadStore(), look, lookPromptSeen: true });
  applyLookPreference(look);
}

/** Clears the store, the streak, the moved notice, and this-device transient onboarding/share-link state. Leaves nothing else behind. */
export function deleteAllData(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(STORE_KEY);
    window.localStorage.removeItem(STREAK_KEY);
    window.localStorage.removeItem(MOVED_NOTICE_KEY);
  } catch {
    // Nothing to clean up if storage is unreachable.
  }
  try {
    window.sessionStorage.removeItem(ONBOARDING_DRAFT_KEY);
    window.sessionStorage.removeItem(LEGACY_ONBOARDING_DRAFT_KEY);
    window.sessionStorage.removeItem(SHARE_INCOMING_KEY);
  } catch {
    // Nothing to clean up if storage is unreachable.
  }
}
