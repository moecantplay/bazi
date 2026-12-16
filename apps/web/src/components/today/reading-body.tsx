/**
 * Today's body (VOICE.md rule 13): how the day's one idea could show up and
 * how to ease it, with "Read more" into the lead's topic page. It opens
 * the reading sheet, carrying on from the first screen's headline.
 */

import Link from "next/link";
import type { DailyReading } from "@daymaster/content";
import { TokenText } from "@/components/token-text";
import { topicHref } from "@/lib/topic-href";

interface Props {
  reading: DailyReading;
  dateISO: string;
  /** Arrival stagger step. */
  delay: number;
}

export function ReadingBody({ reading, dateISO, delay }: Props) {
  return (
    <div data-reading-body className="arrive-rise flex flex-col gap-2" style={{ ["--d" as string]: delay }}>
      <p className="reading-lead">
        <TokenText line={reading.body.runs} />
      </p>
      <Link href={topicHref(dateISO, reading.leadTopic)} data-read-more className="read-more tap-target self-start">
        Read more
      </Link>
    </div>
  );
}
