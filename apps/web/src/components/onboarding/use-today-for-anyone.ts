/**
 * Today, for anyone: the device's date, the day's element and the chart-free
 * sample the Welcome screen shows. Computed after mount, because the static
 * export prerenders onboarding at build time and a date read during render
 * would mismatch on hydration.
 *
 * While onboarding is open it stamps the day's element on <html> as
 * data-terrain, so the ground and the ink take today's palette before anyone
 * has a chart. On leaving it puts back whatever was there (usually nothing);
 * Today and ProfileGate stamp their own.
 */

"use client";

import { useEffect, useState } from "react";
import { dailyPillar, type Element } from "@daymaster/bazi-engine";
import { describeStem, todayLabel, welcomeSample, type WelcomeSample } from "@daymaster/presentation";

export interface TodayForAnyone {
  iso: string;
  element: Element;
  sample: WelcomeSample;
}

function deviceZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function useTodayForAnyone(): TodayForAnyone | null {
  const [today, setToday] = useState<TodayForAnyone | null>(null);

  useEffect(() => {
    const iso = todayLabel();
    const zone = deviceZone();
    const element = describeStem(dailyPillar(iso, zone).stem).element;
    setToday({ iso, element, sample: welcomeSample(iso, zone) });
  }, []);

  const element = today?.element;
  useEffect(() => {
    if (element === undefined) {
      return;
    }
    const root = document.documentElement;
    const previous = root.dataset.terrain;
    root.dataset.terrain = element;
    return () => {
      if (previous === undefined) {
        delete root.dataset.terrain;
        return;
      }
      root.dataset.terrain = previous;
    };
  }, [element]);

  return today;
}
