import { describe, expect, it } from "vitest";
import type { BestHourMark, RouteWaypoint } from "@daymaster/presentation";
import { hourPills } from "./hour-pills";

function timed(crossing: boolean, label: string, startHour: number): RouteWaypoint {
  return {
    interaction: crossing ? "six-clash" : "six-combine",
    transitBranch: "子",
    crossing,
    area: "hours",
    timing: { kind: "hours", startHour, endHour: (startHour + 2) % 24, label, progress: 0.5 }
  };
}

const ALL_DAY: RouteWaypoint = { interaction: "six-clash", transitBranch: "午", crossing: true, area: "day", timing: { kind: "all-day" } };
const ROUGH = timed(true, "9–11 am", 9);
const EASY = timed(false, "3–5 am", 3);

function best(isEasyHour: boolean): BestHourMark {
  return { branch: "午", element: "fire", startHour: 11, endHour: 13, label: "11 am–1 pm", progress: 0.5, isEasyHour };
}

describe("hourPills", () => {
  it("names the easy, own and rough hours in that order, and skips day-long marks", () => {
    expect(hourPills([ALL_DAY, ROUGH, EASY], best(false))).toEqual([
      { kind: "easy", label: "Easiest 3–5 am" },
      { kind: "best", label: "Yours 11 am–1 pm" },
      { kind: "rough", label: "Roughest 9–11 am" }
    ]);
  });

  it("says once that the easy hour is yours, with no pill of its own", () => {
    expect(hourPills([EASY, ROUGH], best(true))).toEqual([
      { kind: "easy", label: "Easiest 3–5 am, yours too" },
      { kind: "rough", label: "Roughest 9–11 am" }
    ]);
  });

  it("shows only what the day has", () => {
    expect(hourPills([ROUGH], null)).toEqual([{ kind: "rough", label: "Roughest 9–11 am" }]);
    expect(hourPills([], null)).toEqual([]);
  });
});
