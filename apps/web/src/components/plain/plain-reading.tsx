/**
 * A plain reading in the base design (M24): the lead (kicker, headline, body,
 * one thing to try) and a plain card for every other fact. The shape Today
 * uses (M20-21), for You, Ahead and People. Drawn as Today's reading sheet
 * is: a large headline on the ground, the one thing to try on frosted glass,
 * and every other fact as a hairline row.
 */

import type { PlainCard, PlainLead } from "@daymaster/content";

interface LeadProps {
  kicker: string;
  lead: PlainLead;
  /** Label over the one thing to try, e.g. "One thing this month". */
  actionLabel: string;
}

export function PlainLeadBlock({ kicker, lead, actionLabel }: LeadProps) {
  return (
    <section className="flex flex-col gap-4" aria-label={kicker}>
      <p className="kicker">{kicker}</p>
      <h2 className="text-[2rem] font-medium leading-[1.05] tracking-[-0.03em] text-ink [text-wrap:balance]">{lead.headline}</h2>
      <p className="text-[17px] leading-relaxed text-ink">{lead.body}</p>
      {lead.action && (
        <div className="panel mt-1 flex flex-col gap-1.5 px-5 py-4">
          <p className="text-[12px] font-medium text-ink-soft">{actionLabel}</p>
          <p className="text-[17px] font-medium leading-snug text-ink">{lead.action}</p>
        </div>
      )}
    </section>
  );
}

interface CardsProps {
  cards: PlainCard[];
}

export function PlainCardList({ cards }: CardsProps) {
  if (cards.length === 0) {
    return null;
  }
  return (
    <ul className="flex flex-col border-b border-line">
      {cards.map((card) => (
        <li key={`${card.topic}:${card.title}`} className="flex flex-col gap-1 border-t border-line py-4">
          <p className="text-[19px] font-medium leading-tight tracking-[-0.015em] text-ink">{card.title}</p>
          <p className="text-[14px] leading-relaxed text-ink-soft">{card.line}</p>
        </li>
      ))}
    </ul>
  );
}
