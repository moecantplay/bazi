/**
 * A row of element chips: a glowing point in the element's light with its
 * name beside it in the text colour. Used for the chart's favorable elements;
 * the glowing point is shared with You's element rows. Renders nothing when
 * the list is empty.
 */

import type { Element } from "@daymaster/bazi-engine";
import { ELEMENT_LABEL } from "@daymaster/presentation";

const GLOW_DOT: Record<Element, string> = {
  wood: "bg-glow-wood shadow-[0_0_10px_var(--glow-wood)]",
  fire: "bg-glow-fire shadow-[0_0_10px_var(--glow-fire)]",
  earth: "bg-glow-earth shadow-[0_0_10px_var(--glow-earth)]",
  metal: "bg-glow-metal shadow-[0_0_10px_var(--glow-metal)]",
  water: "bg-glow-water shadow-[0_0_10px_var(--glow-water)]"
};

/** The element as a small glowing point; decorative, its name is always beside it. */
export function ElementGlowDot({ element }: { element: Element }) {
  return <span aria-hidden className={`h-2.5 w-2.5 flex-none rounded-full ${GLOW_DOT[element]}`} />;
}

interface Props {
  elements: Element[];
}

export function ElementChips({ elements }: Props) {
  if (elements.length === 0) {
    return null;
  }
  return (
    <ul className="flex flex-wrap gap-2">
      {elements.map((element) => (
        <li key={element} className="chip items-center px-4 py-2 text-[15px] font-medium text-ink">
          <ElementGlowDot element={element} />
          {ELEMENT_LABEL[element]}
        </li>
      ))}
    </ul>
  );
}
