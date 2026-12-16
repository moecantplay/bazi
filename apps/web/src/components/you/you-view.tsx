/**
 * You (M24-08): who you are in plain words. The portrait leads over your own
 * ink (the page draws it), then the reading on a frosted sheet: the one thing
 * worth remembering, your elements, your colours and plain cards. The pillar
 * grid with its old names waits behind "Your chart in full" (the Chart
 * screen).
 */

"use client";

import Link from "next/link";
import { useMemo } from "react";
import { chartFor, youColoursFor, youElementsFor, youScreenFor, type StoredProfile } from "@daymaster/presentation";
import { PlainCardList } from "@/components/plain/plain-reading";
import { AboutReadingLink } from "@/components/today/today-footer";
import { YouColoursCard } from "@/components/you/you-colours";
import { YouElementsSection } from "@/components/you/you-elements";
import { YouPortrait } from "@/components/you/you-portrait";

interface Props {
  profile: StoredProfile;
}

export function YouView({ profile }: Props) {
  const chart = useMemo(() => chartFor(profile), [profile]);
  const reading = useMemo(() => youScreenFor(profile), [profile]);
  const elements = useMemo(() => youElementsFor(profile), [profile]);
  const colours = useMemo(() => youColoursFor(profile), [profile]);
  if (!reading) {
    return null;
  }

  return (
    <div className="flex flex-col">
      <YouPortrait lead={reading.lead} pillars={{ year: chart.year, month: chart.month, day: chart.day, hour: chart.hour }} />

      <div className="sheet-surface -mx-2 flex flex-col gap-12 px-5 pb-8 pt-7">
        {reading.lead.action && (
          <div className="flex flex-col gap-2">
            <p className="caption">Worth remembering</p>
            <p className="text-[1.5rem] font-medium leading-[1.15] tracking-[-0.025em] text-ink">{reading.lead.action}</p>
          </div>
        )}

        {elements && <YouElementsSection elements={elements} />}
        {colours && <YouColoursCard colours={colours} />}

        <section className="flex flex-col gap-4" aria-label="What shapes you">
          <h2 className="text-[1.75rem] font-medium leading-tight tracking-[-0.03em] text-ink">What shapes you</h2>
          <PlainCardList cards={reading.cards} />
        </section>

        <Link
          href="/chart/"
          className="flex flex-col gap-1 rounded-[22px] border border-line p-5 text-ink transition-colors duration-150 hover:border-ink motion-reduce:transition-none"
        >
          <span className="caption">Your chart in full</span>
          <span className="text-[20px] font-medium leading-tight tracking-[-0.02em]">The four pillars and their old names</span>
          <span className="text-[14px] leading-relaxed text-ink-soft">
            The patterns and small signs you were born with, explained, and ways to share your chart.
          </span>
        </Link>

        <AboutReadingLink />
      </div>
    </div>
  );
}
