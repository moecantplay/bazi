/**
 * Draws an ink system (lib/ink) onto a canvas: each step lays the particles'
 * segments down and fades the old trails back toward the ground. Night
 * grounds add light (`lighter`); day grounds lay ink straight over the paper.
 * Browser-only; InkCanvas owns when it starts, pauses and stops.
 */

import {
  advanceInkSystem,
  createInkSystem,
  INK_VARIANTS,
  STILL_FRAME_STEPS,
  WARM_UP_STEPS,
  type InkSystem,
  type InkVariant
} from "@/lib/ink/ink-system";

export interface InkPalette {
  inks: string[];
  ground: string;
  night: boolean;
}

export interface InkPainterOptions {
  canvas: HTMLCanvasElement;
  seed: string;
  variant: InkVariant;
  region: number;
  palette: InkPalette;
  /** Reduced motion: draw one still frame and never animate. */
  still: boolean;
}

export interface InkPainter {
  pause(): void;
  resume(): void;
  stop(): void;
}

/** How much of the old trail fades back to the ground each step. Paper fades
    faster: multiplied ink builds up toward grey, light on a night ground does not. */
const NIGHT_FADE = 0.035;
const DAY_FADE = 0.12;
const LINE_WIDTH = 1.4;

const IDLE_PAINTER: InkPainter = { pause() {}, resume() {}, stop() {} };

function drawStep(context: CanvasRenderingContext2D, system: InkSystem, palette: InkPalette, alpha: number): void {
  advanceInkSystem(system);
  context.globalCompositeOperation = "source-over";
  context.globalAlpha = palette.night ? NIGHT_FADE : DAY_FADE;
  context.fillStyle = palette.ground;
  context.fillRect(0, 0, system.width, system.height);

  context.globalCompositeOperation = palette.night ? "lighter" : "source-over";
  context.globalAlpha = alpha;
  context.lineWidth = LINE_WIDTH;
  const { segments, segmentInks } = system;
  palette.inks.forEach((ink, inkIndex) => {
    context.beginPath();
    for (let index = 0; index < segmentInks.length; index += 1) {
      if (segmentInks[index] !== inkIndex) {
        continue;
      }
      const offset = index * 4;
      context.moveTo(segments[offset] ?? 0, segments[offset + 1] ?? 0);
      context.lineTo(segments[offset + 2] ?? 0, segments[offset + 3] ?? 0);
    }
    context.strokeStyle = ink;
    context.stroke();
  });
  context.globalAlpha = 1;
  context.globalCompositeOperation = "source-over";
}

export function startInkPainter({ canvas, seed, variant, region, palette, still }: InkPainterOptions): InkPainter {
  const context = canvas.getContext("2d");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!context || width === 0 || height === 0 || palette.inks.length === 0) {
    return IDLE_PAINTER;
  }

  const settings = INK_VARIANTS[variant];
  const pixelRatio = Math.min(window.devicePixelRatio || 1, settings.maxPixelRatio);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.fillStyle = palette.ground;
  context.fillRect(0, 0, width, height);

  const system = createInkSystem({ seed, width, height, inkCount: palette.inks.length, variant, region });
  const alpha = palette.night ? settings.nightAlpha : settings.dayAlpha;
  const steps = still ? STILL_FRAME_STEPS : WARM_UP_STEPS;
  for (let step = 0; step < steps; step += 1) {
    drawStep(context, system, palette, alpha);
  }
  if (still) {
    return IDLE_PAINTER;
  }

  let frame = 0;
  let lastStepAt = 0;
  let running = false;
  let stopped = false;

  const loop = (now: number) => {
    if (!running) {
      return;
    }
    if (now - lastStepAt >= settings.frameInterval) {
      lastStepAt = now;
      drawStep(context, system, palette, alpha);
    }
    frame = requestAnimationFrame(loop);
  };

  const painter: InkPainter = {
    pause() {
      running = false;
      cancelAnimationFrame(frame);
    },
    resume() {
      if (running || stopped) {
        return;
      }
      running = true;
      frame = requestAnimationFrame(loop);
    },
    stop() {
      stopped = true;
      painter.pause();
    }
  };
  painter.resume();
  return painter;
}
