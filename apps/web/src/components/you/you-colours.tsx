/**
 * Your colours (M24-08): colours that suit you and colours to go easy on, each
 * a small swatch with its name, then where they apply and one honest fix
 * (DESIGN.md §Colour swatches, VOICE.md rule 12).
 */

import type { Colour, YouColours } from "@daymaster/content";
import { COLOUR_SWATCH } from "@daymaster/presentation";

interface GroupProps {
  title: string;
  colours: Colour[];
}

function ColourGroup({ title, colours }: GroupProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="caption">{title}</p>
      <ul className="flex flex-wrap gap-2">
        {colours.map((colour) => (
          <li key={colour} className="chip items-center py-1.5 text-[13px] capitalize text-ink">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: COLOUR_SWATCH[colour], boxShadow: "inset 0 0 0 1px var(--swatch-ring)" }}
              aria-hidden
            />
            {colour}
          </li>
        ))}
      </ul>
    </div>
  );
}

interface Props {
  colours: YouColours;
}

export function YouColoursCard({ colours }: Props) {
  return (
    <section className="flex flex-col gap-5" aria-label="Your colours">
      <h2 className="text-[1.75rem] font-medium leading-tight tracking-[-0.03em] text-ink">Your colours</h2>
      <div className="flex flex-col gap-6">
        <ColourGroup title="Colours that suit you" colours={colours.suit} />
        {colours.easyOn.length > 0 && <ColourGroup title="Go easy on" colours={colours.easyOn} />}
        <div className="flex flex-col gap-1 border-t border-line pt-4">
          <p className="text-[15px] leading-snug text-ink-soft">{colours.where}</p>
          {colours.fix && <p className="text-[19px] font-medium leading-snug tracking-[-0.015em] text-ink">{colours.fix}</p>}
        </div>
      </div>
    </section>
  );
}
