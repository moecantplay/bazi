/**
 * The flowing-ink simulation, free of the DOM: particles follow a slowly
 * turning field and each step leaves one short segment behind. The painter
 * (components/ink) draws those segments with fading trails. Everything is a
 * pure function of the seed and the canvas size, so the same day draws the
 * same picture on every device.
 */

import { createSeededRandom, fnv1a } from "@daymaster/presentation";

export type InkVariant = "full" | "calm";

export interface InkVariantSettings {
  /** Multiplies the area-scaled particle count. */
  particleShare: number;
  /** Stroke alpha on a night ground (strokes add light). */
  nightAlpha: number;
  /** Stroke alpha on a day ground (strokes are laid down over the paper, with short trails). */
  dayAlpha: number;
  /** Highest device pixel ratio the canvas is drawn at. */
  maxPixelRatio: number;
  /** Shortest time between animated steps, in milliseconds. */
  frameInterval: number;
}

export const INK_VARIANTS: Record<InkVariant, InkVariantSettings> = {
  full: { particleShare: 1, nightAlpha: 0.3, dayAlpha: 0.4, maxPixelRatio: 2, frameInterval: 0 },
  calm: { particleShare: 0.45, nightAlpha: 0.18, dayAlpha: 0.22, maxPixelRatio: 1.5, frameInterval: 1000 / 30 }
};

/** 1000 particles on a 390 × 844 phone screen: denser than the mockup, so the art reads at a glance. */
const PARTICLES_PER_PIXEL = 1000 / (390 * 844);
const MIN_PARTICLES = 120;
const MAX_PARTICLES = 1500;
const STEP_LENGTH = 1.3;
const TIME_STEP = 0.016;
/** Particles spawn a little above the roam limit so trails thin out before it. */
const SPAWN_SHARE_OF_REGION = 0.78 / 0.82;
const EDGE_MARGIN = 10;

/** Steps drawn before the first frame shows, and the whole drawing under reduced motion. */
export const WARM_UP_STEPS = 360;
export const STILL_FRAME_STEPS = 420;
export const DEFAULT_REGION = 0.82;

export interface InkField {
  k1: number;
  k2: number;
  p1: number;
  p2: number;
}

export interface InkParticle {
  x: number;
  y: number;
  life: number;
  ink: number;
}

export interface InkSystem {
  width: number;
  height: number;
  region: number;
  inkCount: number;
  field: InkField;
  particles: InkParticle[];
  time: number;
  random: () => number;
  /** The last step's segments: x0, y0, x1, y1 per particle, in particle order. */
  segments: Float32Array;
  /** The ink index each of the last step's segments was drawn with. */
  segmentInks: Uint8Array;
}

export interface InkSystemOptions {
  seed: string;
  width: number;
  height: number;
  inkCount: number;
  variant: InkVariant;
  /** Fraction of the height the particles roam, from the top. */
  region?: number;
}

/** Particle count for a canvas area, scaled from the mockup's density and capped for speed. */
export function particleCount(width: number, height: number, variant: InkVariant): number {
  const share = INK_VARIANTS[variant].particleShare;
  const scaled = width * height * PARTICLES_PER_PIXEL * share;
  return Math.round(Math.min(MAX_PARTICLES * share, Math.max(MIN_PARTICLES, scaled)));
}

/** The flow direction at a point and moment, in radians. */
export function flowAngle(field: InkField, x: number, y: number, time: number): number {
  return (Math.sin(x * field.k1 + field.p1 + time * 0.12) + Math.cos(y * field.k2 + field.p2 - time * 0.09)) * Math.PI;
}

function spawnParticle(system: Pick<InkSystem, "width" | "height" | "region" | "inkCount" | "random">): InkParticle {
  const { random } = system;
  return {
    x: random() * system.width,
    y: random() * system.height * system.region * SPAWN_SHARE_OF_REGION,
    life: 80 + random() * 220,
    ink: Math.floor(random() * system.inkCount)
  };
}

export function createInkSystem({ seed, width, height, inkCount, variant, region = DEFAULT_REGION }: InkSystemOptions): InkSystem {
  const random = createSeededRandom(fnv1a(seed));
  const field: InkField = {
    k1: 0.004 + random() * 0.004,
    k2: 0.004 + random() * 0.004,
    p1: random() * 10,
    p2: random() * 10
  };
  const base = { width, height, region, inkCount: Math.max(1, inkCount), random };
  const count = particleCount(width, height, variant);
  const particles = Array.from({ length: count }, () => spawnParticle(base));
  return { ...base, field, particles, time: 0, segments: new Float32Array(count * 4), segmentInks: new Uint8Array(count) };
}

function isSpent(system: InkSystem, particle: InkParticle): boolean {
  return (
    particle.life < 0 ||
    particle.x < -EDGE_MARGIN ||
    particle.x > system.width + EDGE_MARGIN ||
    particle.y < -EDGE_MARGIN ||
    particle.y > system.height * system.region
  );
}

/** Moves every particle one step, records its segment, and respawns the spent ones. */
export function advanceInkSystem(system: InkSystem): void {
  const { field, particles, segments, segmentInks, time } = system;
  particles.forEach((particle, index) => {
    const angle = flowAngle(field, particle.x, particle.y, time);
    const nextX = particle.x + Math.cos(angle) * STEP_LENGTH;
    const nextY = particle.y + Math.sin(angle) * STEP_LENGTH;
    segments[index * 4] = particle.x;
    segments[index * 4 + 1] = particle.y;
    segments[index * 4 + 2] = nextX;
    segments[index * 4 + 3] = nextY;
    segmentInks[index] = particle.ink;
    particle.x = nextX;
    particle.y = nextY;
    particle.life -= 1;
    if (isSpent(system, particle)) {
      Object.assign(particle, spawnParticle(system));
    }
  });
  system.time = time + TIME_STEP;
}
