/**
 * The "What the marks mean" link: opens the sheet for the marks drawn right
 * above it: the week strip and Today's horizon each pass their own topic
 * (M24-15), so a sheet never describes marks the reader can't see.
 */

"use client";

import { useState } from "react";
import { glossaryEntry, type MarksTopic } from "@daymaster/content";
import { GlossarySheet } from "@/components/glossary-sheet";

interface Props {
  topic: MarksTopic;
}

export function MarksLegendLink({ topic }: Props) {
  const [open, setOpen] = useState(false);
  const entry = glossaryEntry(topic);
  if (!entry) {
    return null;
  }
  return (
    <>
      <button
        type="button"
        data-marks-legend={topic}
        onClick={() => setOpen(true)}
        className="tap-target block w-fit text-[13px] font-medium text-ink-soft underline decoration-[color:var(--line)] underline-offset-4 hover:text-ink active:text-ink"
      >
        What the marks mean
      </button>
      {open && <GlossarySheet entry={entry} onClose={() => setOpen(false)} />}
    </>
  );
}
