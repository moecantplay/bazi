/**
 * Generative ink art: particles drift along a seeded flow field and leave
 * fading trails in the day's inks. Colours come from tokens.css (the five
 * `--art-ink-*` and `--ground`), resolved through a hidden probe so
 * light-dark() lands on the current scheme; it repaints when the pinned
 * theme, the day's element or the OS scheme changes. Pauses off screen and
 * in hidden tabs; under reduced motion it draws one still frame. Decorative
 * only: aria-hidden, never carries content.
 */

"use client";

import { useEffect, useRef } from "react";
import { isNightGround } from "@/lib/ink/colour";
import { DEFAULT_REGION, type InkVariant } from "@/lib/ink/ink-system";
import { startInkPainter, type InkPainter, type InkPalette } from "./ink-painter";

interface Props {
  /** Same seed, same picture (e.g. `${dateISO}:${stem}${branch}`). */
  seed: string;
  /** "full" for Today's art; "calm" (fewer, fainter strokes) behind other screens. */
  variant?: InkVariant;
  /** Replaces the day's inks: any CSS colours, ideally tokens such as "var(--glow-earth)". */
  inks?: readonly string[];
  /** Fraction of the height, from the top, the strokes roam (default 0.82). */
  region?: number;
  className?: string;
}

const DAY_INKS = ["var(--art-ink-1)", "var(--art-ink-2)", "var(--art-ink-3)", "var(--art-ink-4)", "var(--art-ink-5)"];
const INK_SEPARATOR = "|";
/** Theme and resize changes arrive in bursts; repaint once they settle. */
const REPAINT_DELAY_MS = 120;

function resolvePalette(probe: HTMLElement, inks: readonly string[]): InkPalette {
  const resolve = (value: string) => {
    probe.style.color = value;
    return getComputedStyle(probe).color;
  };
  const ground = resolve("var(--ground)");
  return { inks: inks.map(resolve), ground, night: isNightGround(ground) };
}

function samePalette(first: InkPalette, second: InkPalette): boolean {
  return first.ground === second.ground && first.inks.join(INK_SEPARATOR) === second.inks.join(INK_SEPARATOR);
}

export function InkCanvas({ seed, variant = "full", inks, region = DEFAULT_REGION, className = "" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  // A string key, so a fresh array with the same colours doesn't restart the art.
  const inksKey = (inks ?? DAY_INKS).join(INK_SEPARATOR);

  useEffect(() => {
    const canvas = canvasRef.current;
    const probe = probeRef.current;
    if (!canvas || !probe) {
      return;
    }
    const inkValues = inksKey.split(INK_SEPARATOR);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const darkScheme = window.matchMedia("(prefers-color-scheme: dark)");
    let painter: InkPainter | null = null;
    let palette: InkPalette | null = null;
    let onScreen = true;
    let lastSize = "";
    let repaintTimer = 0;

    const shouldRun = () => onScreen && document.visibilityState === "visible";
    const syncRunning = () => (shouldRun() ? painter?.resume() : painter?.pause());

    const paint = () => {
      painter?.stop();
      palette = resolvePalette(probe, inkValues);
      painter = startInkPainter({ canvas, seed, variant, region, palette, still: reducedMotion.matches });
      syncRunning();
    };
    const repaintIfPaletteChanged = () => {
      if (palette && samePalette(palette, resolvePalette(probe, inkValues))) {
        return;
      }
      paint();
    };
    const schedule = (task: () => void) => {
      window.clearTimeout(repaintTimer);
      repaintTimer = window.setTimeout(task, REPAINT_DELAY_MS);
    };
    const onPaletteSignal = () => schedule(repaintIfPaletteChanged);

    const resizeObserver = new ResizeObserver(() => {
      const size = `${canvas.clientWidth}x${canvas.clientHeight}`;
      if (size === lastSize) {
        return;
      }
      const isFirst = lastSize === "";
      lastSize = size;
      if (isFirst) {
        paint();
        return;
      }
      schedule(paint);
    });
    const visibilityObserver = new IntersectionObserver((entries) => {
      onScreen = entries.some((entry) => entry.isIntersecting);
      syncRunning();
    });
    const rootObserver = new MutationObserver(onPaletteSignal);

    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    rootObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-terrain"] });
    darkScheme.addEventListener("change", onPaletteSignal);
    reducedMotion.addEventListener("change", paint);
    document.addEventListener("visibilitychange", syncRunning);

    return () => {
      window.clearTimeout(repaintTimer);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      rootObserver.disconnect();
      darkScheme.removeEventListener("change", onPaletteSignal);
      reducedMotion.removeEventListener("change", paint);
      document.removeEventListener("visibilitychange", syncRunning);
      painter?.stop();
    };
  }, [seed, variant, region, inksKey]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden data-ink-variant={variant} className={`ink-canvas ${className}`} />
      <span ref={probeRef} aria-hidden hidden />
    </>
  );
}
