/**
 * One-time note after a move from the retired host (M19.8-10). Same quiet bar
 * as the update prompt; "Got it" clears it for good.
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
      className="fixed inset-x-0 bottom-20 z-50 mx-auto flex w-fit max-w-[92vw] flex-col gap-3 rounded-2xl bg-surface px-5 py-4 shadow-lg"
    >
      <p className="text-[13px] leading-snug text-ink">{text}</p>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={saveBackup}
          className="rounded-full px-4 py-1.5 text-[13px] font-medium text-ink underline-offset-2 hover:underline"
        >
          {save}
        </button>
        <button
          type="button"
          onClick={() => {
            dismissMoveNotice();
            setNotice(null);
          }}
          className="rounded-full bg-ink px-4 py-1.5 text-[13px] font-medium text-paper"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
