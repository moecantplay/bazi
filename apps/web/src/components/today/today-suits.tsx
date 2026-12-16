/**
 * What the day suits (VOICE.md rule 12, M20-21 R6): a
 * plain heading for the day type, Favors and Watch chips, one reason for the
 * Watch group, and all ten activities behind a disclosure.
 */

"use client";

import { useState } from "react";
import type { GuidanceChip } from "@daymaster/presentation";
import { ActivityManifest, useActivityTerrain } from "@/components/activity-terrain";
import { TokenText } from "@/components/token-text";
import type { TodayScreen } from "@/components/today/use-today-screen";
import { ChevronIcon } from "@/components/chevron-icon";

interface Props {
  screen: TodayScreen;
}

function ChipRow({ label, chips, tone }: { label: string; chips: GuidanceChip[]; tone: "favors" | "watch" }) {
  if (chips.length === 0) {
    return null;
  }
  return (
    <div className="suits-row">
      <span className={`suits-lean suits-lean-${tone}`}>{label}</span>
      {chips.map((chip) => (
        <span key={chip.activity} className={`suits-chip suits-chip-${tone}`}>
          {chip.label}
        </span>
      ))}
    </div>
  );
}

export function TodaySuits({ screen }: Props) {
  const [allOpen, setAllOpen] = useState(false);
  const { suits, guidance } = screen.model;
  const cells = useActivityTerrain(guidance.quality.assessments);
  const favors = suits.chips.filter((chip) => chip.leaning === "favors");
  const watch = suits.chips.filter((chip) => chip.leaning === "friction");

  return (
    <section data-guidance className="today-section suits">
      <h3 className="suits-heading">What the day suits</h3>
      <p className="suits-lead">
        <TokenText line={suits.heading} />
      </p>
      <ChipRow label="Favors" chips={favors} tone="favors" />
      <ChipRow label="Watch" chips={watch} tone="watch" />
      {suits.watchReason && (
        <p data-watch-reason className="text-[14px] leading-relaxed text-ink-soft">
          <TokenText line={suits.watchReason} />
        </p>
      )}
      <button type="button" aria-expanded={allOpen} onClick={() => setAllOpen((open) => !open)} className="look-disclosure">
        {allOpen ? "Hide the ten activities" : "All ten activities"}
        <ChevronIcon className="look-disclosure-chevron" />
      </button>
      {allOpen && <ActivityManifest cells={cells} />}
    </section>
  );
}
