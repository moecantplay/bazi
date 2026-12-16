import { describe, expect, it } from "vitest";
import { isNightGround, parseColour, relativeLuminance } from "./colour";

describe("parseColour", () => {
  it("reads comma and space separated rgb() and rgba()", () => {
    expect(parseColour("rgb(4, 18, 12)")).toEqual({ red: 4, green: 18, blue: 12 });
    expect(parseColour("rgba(243, 241, 234, 0.72)")).toEqual({ red: 243, green: 241, blue: 234 });
    expect(parseColour("rgb(241 244 234 / 0.5)")).toEqual({ red: 241, green: 244, blue: 234 });
  });

  it("reads short and long hex", () => {
    expect(parseColour("#1F8A5B")).toEqual({ red: 31, green: 138, blue: 91 });
    expect(parseColour("#fff")).toEqual({ red: 255, green: 255, blue: 255 });
  });

  it("returns null for anything it cannot read", () => {
    expect(parseColour("light-dark(#fff, #000)")).toBeNull();
    expect(parseColour("")).toBeNull();
    expect(parseColour("#12345")).toBeNull();
  });
});

describe("relativeLuminance", () => {
  it("spans black to white", () => {
    expect(relativeLuminance({ red: 0, green: 0, blue: 0 })).toBe(0);
    expect(relativeLuminance({ red: 255, green: 255, blue: 255 })).toBeCloseTo(1, 5);
  });
});

describe("isNightGround", () => {
  it("calls every element's night ground night and day ground day", () => {
    for (const night of ["#04120C", "#150605", "#120C04", "#0A0C10", "#030916"]) {
      expect(isNightGround(night)).toBe(true);
    }
    for (const day of ["#F1F4EA", "#F8EEE7", "#F7F1E2", "#F1F2F4", "#ECF1F8"]) {
      expect(isNightGround(day)).toBe(false);
    }
  });

  it("treats an unreadable ground as day", () => {
    expect(isNightGround("transparent")).toBe(false);
  });
});
