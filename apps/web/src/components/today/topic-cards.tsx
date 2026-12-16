/**
 * The plain cards below Today's first screen (M20-21 R4), one per fact the
 * reading didn't lead with, each opening its topic page: a list of rows on
 * hairlines, each name a step up in size.
 */

import Link from "next/link";
import type { TopicCard } from "@daymaster/content";
import { TokenText } from "@/components/token-text";
import { topicHref } from "@/lib/topic-href";

const SECTION_TITLE = "More about today";

interface Props {
  cards: TopicCard[];
  dateISO: string;
}

function CardText({ card }: { card: TopicCard }) {
  return (
    <>
      <span className="topic-card-kicker">{card.kicker}</span>
      {card.titles.map((title, index) => (
        <span key={index} className={card.line ? "topic-card-title" : "topic-card-item"}>
          <TokenText line={title} />
        </span>
      ))}
      {card.line && (
        <span className="topic-card-line">
          <TokenText line={card.line} />
        </span>
      )}
      {card.note && (
        <span className="topic-card-line" data-card-note>
          <TokenText line={card.note} />
        </span>
      )}
      <span className="topic-card-more">Read more</span>
    </>
  );
}

export function TopicCards({ cards, dateISO }: Props) {
  if (cards.length === 0) {
    return null;
  }
  return (
    <section data-topic-cards aria-label={SECTION_TITLE} className="today-section">
      <h2 className="today-section-title">{SECTION_TITLE}</h2>
      <ul className="topic-cards">
        {cards.map((card) => (
          <li key={card.topic}>
            <Link href={topicHref(dateISO, card.topic)} data-topic={card.topic} className="topic-card">
              <span className="topic-card-body">
                <CardText card={card} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
