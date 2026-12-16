/**
 * The art behind You: your chart drawn as ink, its colours weighted by the
 * elements you were born with and seeded by your birth date and time. A soft
 * fade from the ground at the top keeps the screen title readable, and the
 * scrim at the foot carries the portrait's words. Fixed behind the screen,
 * decorative only.
 */

"use client";

import { useMemo } from "react";
import { chartFor, type StoredProfile } from "@daymaster/presentation";
import { InkBackdrop } from "@/components/ink/ink-backdrop";
import { portraitInks, portraitSeed } from "./portrait-inks";

interface Props {
  profile: StoredProfile;
}

export function YouPortraitInk({ profile }: Props) {
  const counts = useMemo(() => chartFor(profile).fiveElementCounts, [profile]);
  const inks = useMemo(() => portraitInks(counts), [counts]);

  return (
    <>
      <InkBackdrop variant="full" inks={inks} seed={portraitSeed(profile.birth.date, profile.birth.time)} />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-32 bg-gradient-to-b from-ground from-20% to-transparent"
      />
      <div aria-hidden className="ink-scrim fixed inset-x-0 bottom-0 z-0 h-[46lvh]" />
    </>
  );
}
