import { describe, expect, it } from "vitest";
import { advanceInkSystem, createInkSystem, flowAngle, particleCount, type InkSystemOptions } from "./ink-system";

const PHONE: InkSystemOptions = { seed: "2026-12-16:wood-rat", width: 390, height: 844, inkCount: 5, variant: "full" };

describe("particleCount", () => {
  it("draws 1000 on a phone screen", () => {
    expect(particleCount(390, 844, "full")).toBe(1000);
  });

  it("draws fewer particles for the calm variant", () => {
    expect(particleCount(390, 844, "calm")).toBeLessThan(particleCount(390, 844, "full"));
  });

  it("caps large screens and floors tiny ones", () => {
    expect(particleCount(2560, 1440, "full")).toBe(1500);
    expect(particleCount(10, 10, "full")).toBe(120);
    expect(particleCount(2560, 1440, "calm")).toBe(Math.round(1500 * 0.45));
  });
});

describe("flowAngle", () => {
  it("stays within plus or minus two turns of pi", () => {
    const field = { k1: 0.006, k2: 0.005, p1: 3, p2: 7 };
    for (const [x, y, time] of [[0, 0, 0], [200, 400, 1.5], [390, 844, 20]] as const) {
      const angle = flowAngle(field, x, y, time);
      expect(Math.abs(angle)).toBeLessThanOrEqual(2 * Math.PI);
    }
  });
});

describe("createInkSystem", () => {
  it("is deterministic for a seed", () => {
    const first = createInkSystem(PHONE);
    const second = createInkSystem(PHONE);
    expect(second.field).toEqual(first.field);
    expect(second.particles).toEqual(first.particles);
  });

  it("draws a different picture for a different seed", () => {
    const first = createInkSystem(PHONE);
    const other = createInkSystem({ ...PHONE, seed: "2026-12-17:wood-ox" });
    expect(other.field).not.toEqual(first.field);
  });

  it("spawns every particle inside its roaming region with a valid ink", () => {
    const system = createInkSystem({ ...PHONE, region: 0.5 });
    for (const particle of system.particles) {
      expect(particle.x).toBeGreaterThanOrEqual(0);
      expect(particle.x).toBeLessThanOrEqual(390);
      expect(particle.y).toBeGreaterThanOrEqual(0);
      expect(particle.y).toBeLessThanOrEqual(844 * 0.5);
      expect(particle.ink).toBeGreaterThanOrEqual(0);
      expect(particle.ink).toBeLessThan(5);
    }
  });
});

describe("advanceInkSystem", () => {
  it("records one short segment per particle and moves time on", () => {
    const system = createInkSystem(PHONE);
    const before = system.particles.map((particle) => ({ ...particle }));
    advanceInkSystem(system);
    expect(system.time).toBeGreaterThan(0);
    before.forEach((particle, index) => {
      const [x0, y0, x1, y1] = system.segments.slice(index * 4, index * 4 + 4);
      expect(x0).toBeCloseTo(particle.x, 3);
      expect(y0).toBeCloseTo(particle.y, 3);
      expect(Math.hypot((x1 ?? 0) - (x0 ?? 0), (y1 ?? 0) - (y0 ?? 0))).toBeCloseTo(1.3, 3);
      expect(system.segmentInks[index]).toBe(particle.ink);
    });
  });

  it("keeps particles inside the region over many steps", () => {
    const system = createInkSystem({ ...PHONE, region: 0.6 });
    for (let step = 0; step < 400; step += 1) {
      advanceInkSystem(system);
    }
    for (const particle of system.particles) {
      expect(particle.y).toBeLessThanOrEqual(844 * 0.6);
      expect(particle.x).toBeGreaterThanOrEqual(-10);
      expect(particle.x).toBeLessThanOrEqual(400);
    }
  });

  it("replays identically from the same seed", () => {
    const first = createInkSystem(PHONE);
    const second = createInkSystem(PHONE);
    for (let step = 0; step < 50; step += 1) {
      advanceInkSystem(first);
      advanceInkSystem(second);
    }
    expect(Array.from(second.segments)).toEqual(Array.from(first.segments));
  });
});
