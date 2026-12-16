/**
 * The single gateway to the reading streak (`daymaster.streak.v1`): how many
 * consecutive civil days the Today screen has been opened. Purely local,
 * never part of the store document — it describes a habit on this device,
 * not the chart (M19 decision C). The wording choice (`streakLine`) is pure
 * and lives in presentation; this file is only the localStorage I/O.
 */

import { addDays } from "@daymaster/presentation";

const STREAK_KEY = "daymaster.streak.v1";

export interface StoredStreak {
  count: number;
  lastOpen: string; // YYYY-MM-DD
}

/** A well-formed streak rebuilt from only its known fields, or null. */
export function parseStreak(value: unknown): StoredStreak | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  const streak = value as Record<string, unknown>;
  if (typeof streak.count !== "number" || typeof streak.lastOpen !== "string") {
    return null;
  }
  return { count: streak.count, lastOpen: streak.lastOpen };
}

/** The stored streak, or null when there is none or it is malformed. */
export function loadStreak(): StoredStreak | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STREAK_KEY);
    return raw === null ? null : parseStreak(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** Replace the stored streak (the move import, M19.8-10). Returns false when storage refuses the write. */
export function writeStreak(streak: StoredStreak): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    window.localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
    return true;
  } catch {
    return false;
  }
}

/** Whether Today has already been opened on `todayIso` on this device. */
export function hasOpenedToday(todayIso: string): boolean {
  return loadStreak()?.lastOpen === todayIso;
}

/**
 * Record that Today was opened on `todayIso` and return the current streak:
 * unchanged for a repeat visit, +1 the day after the last one, else back to 1.
 */
export function recordTodayOpen(todayIso: string): number {
  const existing = loadStreak();
  let count = 1;
  if (existing !== null) {
    if (existing.lastOpen === todayIso) {
      count = existing.count;
    } else if (addDays(existing.lastOpen, 1) === todayIso) {
      count = existing.count + 1;
    }
  }
  // Storage denied: the streak just won't persist.
  writeStreak({ count, lastOpen: todayIso });
  return count;
}

/** Remove the stored streak (part of delete-my-data). */
export function clearStreak(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(STREAK_KEY);
  } catch {
    // Nothing to clean up if storage is unreachable.
  }
}
