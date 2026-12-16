import { describe, expect, it } from "vitest";
import { portraitInks, portraitSeed } from "./portrait-inks";

describe("portraitInks", () => {
  it("weights each element's glow by its count, with earth's highlight when earth leads (fixture A)", () => {
    expect(portraitInks({ wood: 1, fire: 1, earth: 3, metal: 2, water: 1 })).toEqual([
      "var(--glow-wood)",
      "var(--glow-fire)",
      "var(--glow-earth)",
      "var(--glow-earth)",
      "var(--glow-earth)",
      "var(--glow-metal)",
      "var(--glow-metal)",
      "var(--glow-water)",
      "var(--glow-earth-pale)"
    ]);
  });

  it("leaves out absent elements and the highlight when earth doesn't lead", () => {
    expect(portraitInks({ wood: 0, fire: 2, earth: 1, metal: 0, water: 3 })).toEqual([
      "var(--glow-fire)",
      "var(--glow-fire)",
      "var(--glow-earth)",
      "var(--glow-water)",
      "var(--glow-water)",
      "var(--glow-water)"
    ]);
  });

  it("falls back to every glow once for an empty count", () => {
    expect(portraitInks({ wood: 0, fire: 0, earth: 0, metal: 0, water: 0 })).toHaveLength(5);
  });
});

describe("portraitSeed", () => {
  it("is the birth date and time, or marks the time unknown", () => {
    expect(portraitSeed("1994-12-08", "16:30")).toBe("birth:1994-12-08T16:30");
    expect(portraitSeed("1994-12-08", null)).toBe("birth:1994-12-08Tunknown");
  });
});
