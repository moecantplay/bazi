/**
 * Onboarding's first screen: what Daymaster is, set over today's ink for
 * anyone (the page draws it), and a sample of today built from chart-free
 * facts only, before anything is asked. The words sit at the foot of the
 * screen over the scrim; no pillar, animal or element words appear here.
 */

"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/button";
import type { TodayForAnyone } from "./use-today-for-anyone";

interface Props {
  today: TodayForAnyone | null;
  onNext: () => void;
}

function shortDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${iso}T00:00:00Z`));
}

function TodaySample({ today }: { today: TodayForAnyone }) {
  const { sample } = today;
  return (
    <section
      className="flex flex-col gap-2 border-t border-line pt-4"
      aria-label="Today, for anyone"
    >
      <p className="caption">{`Today, for anyone, ${shortDate(today.iso)}`}</p>
      <p className="text-[18px] font-medium leading-snug tracking-[-0.015em] text-ink">
        {sample.headline}
      </p>
      {sample.easiest && sample.roughest && (
        <p className="text-[14px] leading-relaxed text-ink">
          {`The easiest stretch is ${sample.easiest}; the bumpiest is ${sample.roughest}.`}
        </p>
      )}
      {sample.favors.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="caption">Favors</span>
          {sample.favors.map((label) => (
            <span key={label} className="chip py-0.5 text-[12px] text-ink">
              {label}
            </span>
          ))}
        </div>
      )}
      <p className="text-[13px] leading-relaxed text-ink-soft">
        Your own reading adds what today means for you.
      </p>
    </section>
  );
}

export function WelcomeStep({ today, onNext }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  // The first screen is the promise and the button over the art; today's
  // sample sits just below the fold, so a phone shows the art, not a page of words.
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex min-h-[calc(100svh-9.5rem)] flex-col justify-end">
        <div className="sheet-in relative flex flex-col gap-7">
          {/* The stack's own scrim: the art fades to the ground just above the
            words, however tall the stack grows on a small screen. */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-6 -bottom-[5.5rem] -top-32 -z-10 lg:-left-[8vw] lg:-right-48 lg:[mask-image:linear-gradient(90deg,var(--ground)_55%,transparent)]"
            style={{
              background:
                "linear-gradient(180deg, transparent, var(--ground) 8rem)",
            }}
          />
          <div className="flex flex-col gap-4">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-[length:var(--text-hero)] font-medium leading-[1.02] tracking-[-0.035em] text-ink outline-none [text-wrap:balance]"
            >
              How today is likely to go, and one thing to do about it.
            </h1>
            <p className="max-w-[34ch] text-[16px] leading-relaxed text-ink-soft lg:text-[17px]">
              Daymaster reads your day from an old Chinese calendar system, in
              plain words.
            </p>
          </div>

          <Button className="min-h-[56px] w-full text-[16px]" onClick={onNext}>
            Get my reading
          </Button>
        </div>
      </div>

      {today && (
        <div className="pt-12">
          <TodaySample today={today} />
        </div>
      )}
    </div>
  );
}
