/**
 * The lists Ahead's seasons are built from (M24-07): periods with their lead
 * headline, and the look ahead to the next period. Every line is an existing
 * plain headline. Rows sit on hairlines; each period's lean wears Today's
 * hour marks (easy: a filled dot, rough: a ring, even: a faint dot).
 */

import type { Lean, PeriodSummary } from "@daymaster/presentation";
import { ChevronIcon } from "@/components/chevron-icon";

const LEAN_MARK: Record<Lean, string> = {
  good: "bg-hour-easy",
  rough: "border-[1.5px] border-hour-rough",
  even: "bg-line"
};

function LeanMark({ lean }: { lean: Lean }) {
  return <span aria-hidden className={`mt-[7px] h-2 w-2 flex-none rounded-full ${LEAN_MARK[lean]}`} />;
}

interface PeriodListProps {
  label: string;
  periods: PeriodSummary[];
  /** Highlighted row (the period being read now), if any. */
  currentKey?: number;
  onSelect: (key: number) => void;
}

export function PeriodList({ label, periods, currentKey, onSelect }: PeriodListProps) {
  return (
    <section className="flex flex-col gap-2" aria-label={label}>
      <h3 className="text-[22px] font-medium leading-tight tracking-[-0.02em] text-ink">{label}</h3>
      <ul className="flex flex-col border-b border-line">
        {periods.map((period) => {
          const current = period.key === currentKey;
          return (
            <li key={period.key} className="border-t border-line">
              <button
                type="button"
                onClick={() => onSelect(period.key)}
                aria-current={current ? "true" : undefined}
                className="group flex min-h-11 w-full items-start gap-3 py-3.5 text-left text-ink"
              >
                <LeanMark lean={period.lean} />
                <span className="flex flex-1 flex-col gap-0.5">
                  <span className={`text-[13px] font-medium ${current ? "text-ink" : "text-ink-soft"}`}>
                    {current ? `${period.short}, now` : period.short}
                  </span>
                  <span className="text-[16px] leading-snug">{period.headline}</span>
                </span>
                <ChevronIcon className="self-center text-ink-soft transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

interface NextPreviewProps {
  label: string;
  title: string;
  headline: string;
  onOpen: () => void;
}

export function NextPreview({ label, title, headline, onOpen }: NextPreviewProps) {
  return (
    <button type="button" onClick={onOpen} className="panel group flex items-center gap-4 px-5 py-4 text-left text-ink">
      <span className="flex flex-1 flex-col gap-1">
        <span className="text-[12px] font-medium text-ink-soft">{label}</span>
        <span className="text-[19px] font-medium leading-tight tracking-[-0.015em]">{title}</span>
        <span className="text-[14px] leading-relaxed text-ink-soft">{headline}</span>
      </span>
      <ChevronIcon size={18} className="flex-none transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </button>
  );
}
