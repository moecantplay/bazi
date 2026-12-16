/**
 * The agency line (VOICE.md): Today's one small thing to do, closing the
 * first screen on a frosted card. Tapping it brings the reading up.
 */

"use client";

import type { TokenLine } from "@daymaster/content";
import { TokenText } from "@/components/token-text";

interface Props {
  line: TokenLine;
  /** The id of the reading sheet the card brings into view. */
  readingId: string;
}

/** The sheet's top comes to rest this far below the top of the screen. */
const SHEET_REST_PX = 8;

function bringUp(readingId: string) {
  const reading = document.getElementById(readingId);
  if (!reading) {
    return;
  }
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = reading.getBoundingClientRect().top + window.scrollY - SHEET_REST_PX;
  window.scrollTo({ top, behavior: still ? "auto" : "smooth" });
  reading.focus({ preventScroll: true });
}

export function AgencyCard({ line, readingId }: Props) {
  return (
    <button type="button" data-agency onClick={() => bringUp(readingId)} className="agency-card">
      <span className="flex flex-1 flex-col gap-1">
        <span className="agency-card-sign">One small thing for today</span>
        <span className="agency-card-line">
          <TokenText line={line} />
        </span>
      </span>
      <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="flex-none">
        <path d="M3.5 10 8 5.5 12.5 10" />
      </svg>
    </button>
  );
}
