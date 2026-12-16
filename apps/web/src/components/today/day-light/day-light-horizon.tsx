/**
 * Today's horizon in "Your hours": the twelve two-hour blocks as points on
 * one line, 11 pm at the left edge. The day's easy and rough hours carry the
 * engine's marks, the reader's best hour a star, NOW a pill over the hour it
 * is in, and the hour the scrubber holds a lit index line. Sized to its own
 * width so marks stay round at every screen size.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { mapHeroSummary, type BestHourMark, type RouteWaypoint } from "@daymaster/presentation";
import { blockIndexForHour, blockX, hourX, starPath, type LitBlock } from "./day-light-model";

interface Props {
  blocks: readonly LitBlock[];
  waypoints: readonly RouteWaypoint[];
  bestHour: BestHourMark | null;
  tone: Parameters<typeof mapHeroSummary>[1];
  selectedIndex: number;
  now: Date | null;
  /** Replaces the route summary as the drawing's label (the welcome screen has no chart to summarise). */
  label?: string;
}

const HEIGHT = 92;
const LINE_Y = 50;
const PILL = { width: 104, height: 24, y: 4 };
const CLOCK_TICKS: { hour: number; label: string }[] = [
  { hour: 0, label: "Midnight" },
  { hour: 6, label: "6 am" },
  { hour: 12, label: "Noon" },
  { hour: 18, label: "6 pm" }
];

type TimedWaypoint = RouteWaypoint & { timing: Extract<RouteWaypoint["timing"], { kind: "hours" }> };

function isTimed(waypoint: RouteWaypoint): waypoint is TimedWaypoint {
  return waypoint.timing.kind === "hours";
}

function clockLabel(date: Date): string {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(date);
}

function useWidth<T extends Element>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export function DayLightHorizon({ blocks, waypoints, bestHour, tone, selectedIndex, now, label }: Props) {
  const [wrapperRef, width] = useWidth<HTMLDivElement>();
  const ariaLabel = label ?? mapHeroSummary(waypoints, tone, bestHour).ariaLabel;
  const timedByBlock = new Map(waypoints.filter(isTimed).map((waypoint) => [blockIndexForHour(waypoint.timing.startHour + 1), waypoint]));
  const ownBest = bestHour && !bestHour.isEasyHour ? bestHour : null;
  const hour = now ? now.getHours() + now.getMinutes() / 60 : null;
  const nowX = hour === null ? null : hourX(hour) * width;
  const pillX = nowX === null ? 0 : Math.min(Math.max(nowX - PILL.width / 2, 0), width - PILL.width);
  const selectedX = blockX(selectedIndex) * width;

  return (
    <div ref={wrapperRef} className="day-light-horizon">
      {width > 0 && (
        <svg width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} role="img" aria-label={ariaLabel}>
          <line x1={0} x2={width} y1={LINE_Y} y2={LINE_Y} className="dl-line" />
          {CLOCK_TICKS.map((tick) => (
            <text key={tick.hour} x={hourX(tick.hour) * width} y={LINE_Y + 34} textAnchor={tick.hour === 0 ? "start" : "middle"} dx={tick.hour === 0 ? -6 : 0} className="dl-label">
              {tick.label}
            </text>
          ))}

          <g className="dl-index" style={{ transform: `translateX(${selectedX}px)` }} aria-hidden>
            <line x1={0} x2={0} y1={LINE_Y - 44} y2={LINE_Y} />
            <circle cx={0} cy={LINE_Y} r={11} />
          </g>

          {blocks.map((block) => {
            const x = blockX(block.index) * width;
            const timed = timedByBlock.get(block.index);
            const suitsYou = block.isBest && bestHour?.isEasyHour === true;
            if (timed) {
              const rough = timed.crossing;
              const title = `${rough ? "Rough" : suitsYou ? "Easy, and suits you best" : "Easy"}, ${timed.timing.label}`;
              return (
                <g key={block.index} data-waypoint="hours" data-tone={rough ? "rough" : "easy"}>
                  <title>{title}</title>
                  {rough ? (
                    <circle cx={x} cy={LINE_Y} r={5.5} className="dl-rough" />
                  ) : (
                    <circle cx={x} cy={LINE_Y} r={6} className="dl-easy" />
                  )}
                  {suitsYou && <path data-best-hour-star d={starPath(x, LINE_Y - 16, 6)} className="dl-star" />}
                </g>
              );
            }
            if (ownBest && block.isBest) {
              return (
                <g key={block.index} data-waypoint="best-hour">
                  <title>{`Suits you best, ${ownBest.label}`}</title>
                  <path data-best-hour-star d={starPath(x, LINE_Y, 8)} className="dl-star" />
                </g>
              );
            }
            if (block.mark) {
              return (
                <g key={block.index} data-hour-mark={block.mark}>
                  <title>{`${block.mark === "rough" ? "Rough" : "Easy"}, ${block.label}`}</title>
                  <circle cx={x} cy={LINE_Y} r={block.mark === "rough" ? 5.5 : 6} className={block.mark === "rough" ? "dl-rough" : "dl-easy"} />
                </g>
              );
            }
            return <circle key={block.index} cx={x} cy={LINE_Y} r={2} className="dl-point" />;
          })}

          {nowX !== null && now && (
            <g data-now-mark>
              <line x1={nowX} x2={nowX} y1={PILL.y + PILL.height} y2={LINE_Y - 3} className="dl-now-line" />
              <g data-now-pill>
                <rect x={pillX} y={PILL.y} width={PILL.width} height={PILL.height} rx={PILL.height / 2} className="dl-now-pill" />
                <text x={pillX + PILL.width / 2} y={PILL.y + 16} textAnchor="middle" className="dl-now-text">
                  {`Now ${clockLabel(now)}`}
                </text>
              </g>
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
