/**
 * One-time note after a move from the retired host (M19.8-10). A frosted
 * sheet rising above the nav, like the update prompt; "Got it" clears it for good.
 *   moved: the reader's data arrived. A home-screen install still points at
 *          the old address, and on iPhone a new icon doesn't share this
 *          window's storage, so it offers a backup to restore there (Q4).
 *   kept:  a chart was already here, so the incoming one was set aside; it's
 *          offered as a backup file rather than dropped (Q5).
 */

"use client";

import { useEffect, useState } from "react";
import { downloadBackup, downloadBackupFile } from "@/lib/backup";
import { dismissMoveNotice, readMoveNotice, type MoveNotice } from "@/lib/move";

const MESSAGES: Record<MoveNotice["kind"], { text: string; save: string }> = {
  moved: {
    text: "Daymaster lives at this address now. If you had it on your home screen, save a backup, add it again from here, and restore the backup when it opens.",
    save: "Save a backup"
  },
  kept: {
    text: "You already had a chart at this address, so the one from the old address wasn’t brought over. You can keep it as a backup file.",
    save: "Save it as a backup"
  }
};

export function MovedNotice() {
  // Read after mount: localStorage isn't there during the static render.
  const [notice, setNotice] = useState<MoveNotice | null>(null);

  useEffect(() => {
    setNotice(readMoveNotice());
  }, []);

  if (notice === null) {
    return null;
  }

  const { text, save } = MESSAGES[notice.kind];

  function saveBackup() {
    if (notice?.kind === "kept") {
      downloadBackupFile(notice.backup);
      return;
    }
    downloadBackup();
  }

  return (
    <div
      role="status"
      className="sheet-in sheet-surface fixed inset-x-2 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-50 mx-auto flex max-w-md flex-col gap-4 rounded-card px-5 pb-4 pt-5 shadow-hero"
    >
      <p className="text-[15px] leading-relaxed text-ink">{text}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={saveBackup}
          className="min-h-11 rounded-full border border-line px-4 text-[14px] font-medium text-ink transition-colors hover:border-ink-soft"
        >
          {save}
        </button>
        <button
          type="button"
          onClick={() => {
            dismissMoveNotice();
            setNotice(null);
          }}
          className="min-h-11 rounded-full bg-ink px-5 text-[14px] font-medium text-ground transition-opacity hover:opacity-90"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
