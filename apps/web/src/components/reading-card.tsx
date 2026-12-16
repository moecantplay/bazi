/**
 * One reading line on a frosted panel (globals.css .card): the fact it came
 * from as a quiet citation caption (when the line cites one), then the line
 * itself; parents stack these with 8px gaps. The caption opens its glossary
 * explainer when the line carries a topic; when that topic also has a
 * read-more deep dive, the card closes with a "Read more" link that opens it.
 * Text renders through TokenText (line.runs) rather than
 * stripHanCharacters(line.text) — see M19 decision F.
 */

"use client";

import { useState } from "react";
import type { ReadingLine } from "@daymaster/content";
import { readMoreEntry } from "@daymaster/content";
import { ChevronIcon } from "@/components/chevron-icon";
import { FactTag } from "@/components/fact-tag";
import { GlossarySheet } from "@/components/glossary-sheet";
import { TokenText } from "@/components/token-text";

interface Props {
  line: ReadingLine;
  /** Render without the tonal container — for lines already inside a card. */
  flat?: boolean;
  /**
   * Where the fact citation sits. Co-Star-style area sections put the prose
   * first and cite beneath it; standalone cards keep the caption on top.
   */
  citation?: "above" | "below";
}

export function ReadingCard({ line, flat = false, citation = "above" }: Props) {
  const [readMoreOpen, setReadMoreOpen] = useState(false);

  const dive = line.topic ? readMoreEntry(line.topic) : undefined;

  return (
    <div className={flat ? "" : "card p-5"}>
      {citation === "above" && <FactTag line={line} />}
      <p
        className={`text-[16px] leading-relaxed text-ink ${
          citation === "above" && line.factTagRuns ? "mt-1.5" : ""
        }`}
      >
        <TokenText line={line.runs} />
      </p>
      {citation === "below" && <FactTag line={line} className="caption mt-1.5" />}
      {dive && (
        <button
          type="button"
          data-read-more
          onClick={() => setReadMoreOpen(true)}
          className="tap-target mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
        >
          Read more
          <ChevronIcon size={12} />
        </button>
      )}
      {readMoreOpen && dive && (
        <GlossarySheet entry={dive} onClose={() => setReadMoreOpen(false)} />
      )}
    </div>
  );
}
