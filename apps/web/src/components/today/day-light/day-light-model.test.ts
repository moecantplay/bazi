import { describe, expect, it } from "vitest";
import type { BestHourMark, HourBlock } from "@daymaster/presentation";
import { blockIndexForHour, blockX, defaultBlockIndex, hourX, litBlocks } from "./day-light-model";

function block(index: number, mark: HourBlock["mark"] = null): HourBlock {
  return { branch: "子", animal: "rat", label: `block ${index}`, startHour: (index * 2 + 23) % 24, mark };
}

const TWELVE = Array.from({ length: 12 }, (_, index) => block(index, index === 1 ? "easy" : index === 6 ? "rough" : null));

const BEST: BestHourMark = { branch: "卯", element: "fire", startHour: 5, endHour: 7, label: "5–7 am", progress: 0.2, isEasyHour: false };

describe("blockIndexForHour", () => {
  it("puts 11 pm and midnight in the first block and 1 am in the second", () => {
    expect(blockIndexForHour(23)).toBe(0);
    expect(blockIndexForHour(0.5)).toBe(0);
    expect(blockIndexForHour(1)).toBe(1);
    expect(blockIndexForHour(12)).toBe(6);
    expect(blockIndexForHour(22.99)).toBe(11);
  });
});

describe("positions", () => {
  it("centres each block in its twelfth of the horizon", () => {
    expect(blockX(0)).toBeCloseTo(1 / 24);
    expect(blockX(11)).toBeCloseTo(23 / 24);
  });
  it("runs the clock from 11 pm at the left edge", () => {
    expect(hourX(23)).toBe(0);
    expect(hourX(0)).toBeCloseTo(1 / 24);
    expect(hourX(12)).toBeCloseTo(13 / 24);
  });
});

describe("litBlocks", () => {
  it("keeps the engine's marks and adds the best hour and now", () => {
    const lit = litBlocks(TWELVE, BEST, 12.5);
    expect(lit[1]?.mark).toBe("easy");
    expect(lit[6]?.mark).toBe("rough");
    expect(lit[3]?.isBest).toBe(true);
    expect(lit.filter((entry) => entry.isBest)).toHaveLength(1);
    expect(lit[6]?.isNow).toBe(true);
    expect(lit.filter((entry) => entry.isNow)).toHaveLength(1);
  });
  it("marks no block as now when the day shown is not today", () => {
    expect(litBlocks(TWELVE, null, null).some((entry) => entry.isNow)).toBe(false);
  });
});

describe("defaultBlockIndex", () => {
  it("opens on the hour you are in", () => {
    expect(defaultBlockIndex(litBlocks(TWELVE, BEST, 9))).toBe(5);
  });
  it("opens on the best hour on another day, then the easy hour, then noon", () => {
    expect(defaultBlockIndex(litBlocks(TWELVE, BEST, null))).toBe(3);
    expect(defaultBlockIndex(litBlocks(TWELVE, null, null))).toBe(1);
    const plain = TWELVE.map((entry) => ({ ...entry, mark: null }));
    expect(defaultBlockIndex(litBlocks(plain, null, null))).toBe(6);
  });
});
