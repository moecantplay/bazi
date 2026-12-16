/**
 * Carrying a reader's data from the retired host to the current origin
 * (M19.8-10). Storage is per origin, so the old origin's move page packs the
 * backup envelope plus the streak into the new address's fragment — never the
 * path or query, so it never reaches a server log (as share links, M19.8-03).
 * The new origin's entry route imports it once, unless it already has a chart.
 */

import { CURRENT_ORIGIN, RETIRED_HOST } from "../../deploy-hosts.mjs";
import { backupEnvelope, isBackup, type BackupFile } from "./backup";
import { MOVED_NOTICE_KEY, peekStore, saveStore } from "./store";
import { loadStreak, parseStreak, writeStreak, type StoredStreak } from "./streak";

/**
 * Longest move URL we send. Chromium caps URLs at 2 MB; this stays far below
 * that and is exercised in WebKit by e2e/move.spec.ts. A longer payload falls
 * back to a backup download (R6).
 */
export const MAX_MOVE_URL_LENGTH = 250_000;

const FRAGMENT_PREFIX = "#move=";

interface MovePayload {
  app: "daymaster";
  kind: "move";
  backup: BackupFile;
  streak: StoredStreak | null;
}

export interface MovePlan {
  /** Where to send the reader: with the payload when it fits, bare otherwise. */
  url: string;
  /** False when there is data but it is too long for a URL; offer a backup first. */
  fitsInUrl: boolean;
}

export type MoveImportResult = "imported" | "kept-existing" | "invalid" | "storage";

/** Whether this page is running on the retired host. */
export function isRetiredHost(hostname: string): boolean {
  return hostname === RETIRED_HOST;
}

function encodeBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Throws on anything that isn't base64url-encoded UTF-8. */
function decodeBase64Url(encoded: string): string {
  const binary = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

/** On the old origin: the address to send the reader to, carrying everything stored here when it fits. */
export function planMove(): MovePlan {
  const bare = `${CURRENT_ORIGIN}/`;
  const backup = backupEnvelope();
  if (backup === null) {
    return { url: bare, fitsInUrl: true };
  }
  const payload: MovePayload = { app: "daymaster", kind: "move", backup, streak: loadStreak() };
  const url = `${bare}${FRAGMENT_PREFIX}${encodeBase64Url(JSON.stringify(payload))}`;
  if (url.length > MAX_MOVE_URL_LENGTH) {
    return { url: bare, fitsInUrl: false };
  }
  return { url, fitsInUrl: true };
}

/** The encoded payload in a location hash, or null when there is none. */
export function readMovePayload(hash: string): string | null {
  if (!hash.startsWith(FRAGMENT_PREFIX)) {
    return null;
  }
  const payload = hash.slice(FRAGMENT_PREFIX.length);
  return payload.length > 0 ? payload : null;
}

function parsePayload(encoded: string): { backup: BackupFile; streak: StoredStreak | null } | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(decodeBase64Url(encoded));
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null) {
    return null;
  }
  const payload = parsed as Record<string, unknown>;
  if (payload.app !== "daymaster" || payload.kind !== "move" || !isBackup(payload.backup)) {
    return null;
  }
  return { backup: payload.backup, streak: parseStreak(payload.streak) };
}

/** The one-time bar after a move: data arrived, or data was kept aside because a chart was already here. */
export type MoveNotice = { kind: "moved" } | { kind: "kept"; backup: BackupFile };

function writeMoveNotice(notice: MoveNotice): void {
  try {
    window.localStorage.setItem(MOVED_NOTICE_KEY, JSON.stringify(notice));
  } catch {
    // Storage denied: the reader just won't see the notice.
  }
}

/**
 * On the new origin: save the carried store and streak, and flag the one-time
 * notice. A chart already here wins and the move is ignored (R5); the incoming
 * data is held for the notice to offer as a backup file (Q5).
 */
export function importMove(encoded: string): MoveImportResult {
  const payload = parsePayload(encoded);
  if (payload === null) {
    return "invalid";
  }
  if (peekStore()?.profile) {
    writeMoveNotice({ kind: "kept", backup: payload.backup });
    return "kept-existing";
  }
  if (!saveStore(payload.backup.store)) {
    return "storage";
  }
  if (payload.streak !== null) {
    writeStreak(payload.streak);
  }
  writeMoveNotice({ kind: "moved" });
  return "imported";
}

/** The pending one-time notice, or null when there is none or the flag is damaged. */
export function readMoveNotice(): MoveNotice | null {
  if (typeof window === "undefined") {
    return null;
  }
  let parsed: unknown;
  try {
    const raw = window.localStorage.getItem(MOVED_NOTICE_KEY);
    if (raw === null) {
      return null;
    }
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null) {
    return null;
  }
  const notice = parsed as Record<string, unknown>;
  if (notice.kind === "moved") {
    return { kind: "moved" };
  }
  if (notice.kind === "kept" && isBackup(notice.backup)) {
    return { kind: "kept", backup: notice.backup };
  }
  return null;
}

/** The reader closed the notice; it never shows again on this origin, and any data held for it goes too. */
export function dismissMoveNotice(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(MOVED_NOTICE_KEY);
  } catch {
    // Unreachable storage holds no flag to clear.
  }
}
