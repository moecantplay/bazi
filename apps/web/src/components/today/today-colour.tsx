/**
 * Today's colour (M24-06): one swatch, its name, and why, on a hairline row.
 * Sits after What the day suits.
 */

import { COLOUR_SWATCH } from "@daymaster/presentation";
import type { TodayScreen } from "@/components/today/use-today-screen";

interface Props {
  screen: TodayScreen;
}

export function TodayColour({ screen }: Props) {
  const pick = screen.model.colour;
  if (!pick) {
    return null;
  }
  return (
    <section className="today-section day-colour" aria-label="Today's colour">
      <div className="flex items-center gap-3">
        <span className="day-colour-swatch" style={{ backgroundColor: COLOUR_SWATCH[pick.colour] }} aria-hidden />
        <h3 className="day-colour-heading">{`Today’s colour is ${pick.colour}`}</h3>
      </div>
      <p className="text-[15px] leading-relaxed text-ink-soft">{pick.line}</p>
    </section>
  );
}
