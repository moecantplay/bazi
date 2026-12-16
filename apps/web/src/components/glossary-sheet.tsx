/**
 * A frosted sheet, rising from the bottom over a veil of the ground, that
 * explains one entry — a glossary category explainer behind a reading
 * caption, the "how this reading works" overview, or a read-more deep dive (which adds a "Working with it" advice section). Closes
 * on the backdrop, the close button, or Escape. Renders title/body/advice
 * through TokenText (the entry's `*Runs` fields) rather than
 * stripHanCharacters — see M19 decision F. Portalled into <body>: opened from
 * inside the shell's stacking context or a frosted panel (whose
 * backdrop-filter would contain a fixed child), it must still cover the
 * whole screen, nav included.
 */

"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { TokenLine } from "@daymaster/content";
import { TokenText } from "@/components/token-text";
import { plainText, runsOrText } from "@/lib/content-runs";

/** Structurally fits both GlossaryEntry and ReadMoreEntry. */
interface SheetEntry {
  title: string;
  body: readonly string[];
  advice?: readonly string[];
  titleRuns?: TokenLine;
  bodyRuns?: readonly TokenLine[];
  adviceRuns?: readonly TokenLine[];
}

interface Props {
  entry: SheetEntry;
  onClose: () => void;
}

export function GlossarySheet({ entry, onClose }: Props) {
  const titleRuns = runsOrText(entry.titleRuns, entry.title);
  const bodyRuns = entry.body.map((paragraph, index) => runsOrText(entry.bodyRuns?.[index], paragraph));
  const adviceRuns = entry.advice?.map((paragraph, index) => runsOrText(entry.adviceRuns?.[index], paragraph));
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // Focus moves into the sheet on open and back to what opened it on close.
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    return () => opener?.focus();
  }, []);

  // Only ever rendered after a tap, so the document is there.
  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      data-glossary-sheet
      role="dialog"
      aria-modal="true"
      aria-label={plainText(titleRuns)}
      className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-6"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-[color-mix(in_oklab,var(--ground)_55%,transparent)]"
      />
      <div className="sheet-in sheet-surface relative max-h-[82vh] w-full max-w-md overflow-y-auto px-7 pb-9 pt-2 shadow-hero sm:pb-7">
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-line" aria-hidden />
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-[1.625rem] font-medium leading-[1.1] tracking-[-0.025em] text-ink">
            <TokenText line={titleRuns} />
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-3 -mt-2 flex h-11 w-11 flex-none items-center justify-center rounded-full text-ink-soft transition-colors hover:text-ink"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
              <path d="M3.5 3.5 12.5 12.5M12.5 3.5 3.5 12.5" />
            </svg>
          </button>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          {bodyRuns.map((paragraph, index) => (
            <p key={index} className="text-[16px] leading-relaxed text-ink">
              <TokenText line={paragraph} />
            </p>
          ))}
        </div>
        {adviceRuns && (
          <div data-glossary-advice className="mt-6 border-t border-line pt-5">
            <h3 className="text-[13px] font-medium leading-snug tracking-normal text-ink-soft">Working with it</h3>
            <div className="mt-2 flex flex-col gap-3">
              {adviceRuns.map((paragraph, index) => (
                <p key={index} className="text-[16px] leading-relaxed text-ink">
                  <TokenText line={paragraph} />
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
