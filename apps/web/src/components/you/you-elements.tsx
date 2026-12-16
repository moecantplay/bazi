/**
 * Your elements (M24-08): the ones that help you and the ones that wear you
 * down, each a glowing chip with a plain line beside it on a hairline row,
 * closed by one way to ease it. Element names appear only as chip labels
 * (VOICE.md rule 11).
 */

import type { ElementLine, YouElements } from "@daymaster/content";
import { ELEMENT_LABEL } from "@daymaster/presentation";
import { ElementGlowDot } from "@/components/element-chips";

interface GroupProps {
  title: string;
  entries: ElementLine[];
}

function ElementGroup({ title, entries }: GroupProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="caption">{title}</p>
      <ul className="stack">
        {entries.map(({ element, line }) => (
          <li key={element} className="grid grid-cols-[5.5rem_1fr] items-center gap-3 py-3">
            <span className="chip items-center justify-self-start py-1.5 text-[13px] text-ink">
              <ElementGlowDot element={element} />
              {ELEMENT_LABEL[element]}
            </span>
            <span className="text-[15px] leading-snug text-ink-soft">{line}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface Props {
  elements: YouElements;
}

export function YouElementsSection({ elements }: Props) {
  return (
    <section className="flex flex-col gap-5" aria-label="Your elements">
      <h2 className="text-[1.75rem] font-medium leading-tight tracking-[-0.03em] text-ink">Your elements</h2>
      <div className="flex flex-col gap-6">
        <ElementGroup title="What helps you" entries={elements.helps} />
        {elements.wears.length > 0 && <ElementGroup title="What wears you down" entries={elements.wears} />}
        <div className="flex flex-col gap-1">
          <p className="caption">Ease it</p>
          <p className="text-[19px] font-medium leading-snug tracking-[-0.015em] text-ink">{elements.ease}</p>
        </div>
      </div>
    </section>
  );
}
