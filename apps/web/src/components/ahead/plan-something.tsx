/**
 * Ahead's "Plan something" (M24-07): the question Today can't answer, "when
 * should I…?". Each activity opens Find a day already searching for it.
 * It closes the screen on its own hairline, the activities as frosted pills.
 */

import Link from "next/link";
import { ACTIVITY_KEYS } from "@daymaster/bazi-engine";
import { ACTIVITY_LABELS } from "@daymaster/content";
import { ChevronIcon } from "@/components/chevron-icon";

export function PlanSomething() {
  return (
    <section className="flex flex-col gap-5 border-t border-line pt-6" aria-label="Plan something">
      <div className="flex flex-col gap-2">
        <h2 className="text-[1.75rem] font-medium leading-[1.08] tracking-[-0.03em] text-ink">What are you planning?</h2>
        <p className="text-[15px] leading-relaxed text-ink-soft">Pick one and see the best days in the next two months.</p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {ACTIVITY_KEYS.map((activity) => (
          <li key={activity}>
            <Link
              href={`/dates/?activity=${activity}`}
              className="glass inline-flex min-h-11 items-center rounded-full border border-line px-4 text-[14px] font-medium text-ink transition-colors duration-150 hover:border-ink-soft"
            >
              {ACTIVITY_LABELS[activity].label}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/dates/" className="inline-flex min-h-11 items-center gap-1 self-start text-[14px] font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
        Choose your own dates
        <ChevronIcon size={14} />
      </Link>
    </section>
  );
}
