/**
 * Backup and restore of the whole app document. Version 2 of the envelope
 * mirrors `daymaster.store.v2` directly (`BackupFile.store` is that same
 * shape), so `serializeBackup`/`importBackup` are thin load/save wrappers —
 * the local-only substitute for an account, still a JSON file the user owns.
 */

import { track } from "./analytics";
import { isDaymasterStore, loadStore, saveStore, type DaymasterStore } from "./store";

export interface BackupFile {
  app: "daymaster";
  version: 2;
  exportedAt: string; // ISO
  store: DaymasterStore;
}

export const BACKUP_FILENAME = "daymaster-backup.json";

/** Everything currently stored, as a backup envelope — null when there is no profile to back up. Also the move payload's core (M19.8-10). */
export function backupEnvelope(): BackupFile | null {
  const store = loadStore();
  if (store.profile === null) {
    return null;
  }
  return {
    app: "daymaster",
    version: 2,
    exportedAt: new Date().toISOString(),
    store
  };
}

/** Everything currently stored, as pretty-printed JSON — null when there is no profile to back up. */
export function serializeBackup(): string | null {
  const backup = backupEnvelope();
  return backup === null ? null : JSON.stringify(backup, null, 2);
}

export type ImportResult = "ok" | "invalid" | "storage";

/** Structural check shared by file restore and the move import (M19.8-10). */
export function isBackup(value: unknown): value is BackupFile {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const backup = value as Record<string, unknown>;
  return backup.app === "daymaster" && backup.version === 2 && isDaymasterStore(backup.store);
}

/** Validate a backup file's text and, when sound, restore the whole document. */
export function importBackup(raw: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return "invalid";
  }
  if (!isBackup(parsed)) {
    return "invalid";
  }
  return saveStore(parsed.store) ? "ok" : "storage";
}

/**
 * Save the backup file through the browser's download flow. Returns false
 * when there is nothing to back up. Shared by Settings, the recovery screen,
 * the move page and the moved notice.
 */
export function downloadBackup(): boolean {
  const backup = backupEnvelope();
  if (backup === null) {
    return false;
  }
  downloadBackupFile(backup);
  return true;
}

/** Save a given envelope as the backup file — the moved notice's copy of data it kept aside (M19.8-10). */
export function downloadBackupFile(backup: BackupFile): void {
  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = BACKUP_FILENAME;
  anchor.click();
  URL.revokeObjectURL(url);
  track({ name: "backup-downloaded" });
}
