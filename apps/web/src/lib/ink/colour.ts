/**
 * Colour helpers for the ink art: the browser hands back resolved colours as
 * `rgb()`/`rgba()` strings (a probe element's computed colour), and the art
 * needs to know whether its ground is night or day to pick how strokes blend.
 */

export interface Rgb {
  red: number;
  green: number;
  blue: number;
}

const RGB_FUNCTION = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i;
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Parses `rgb(…)`, `rgba(…)` (comma or space separated) or `#rgb`/`#rrggbb`; null for anything else. */
export function parseColour(value: string): Rgb | null {
  const trimmed = value.trim();
  const rgbMatch = RGB_FUNCTION.exec(trimmed);
  if (rgbMatch) {
    return { red: Number(rgbMatch[1]), green: Number(rgbMatch[2]), blue: Number(rgbMatch[3]) };
  }
  const hexMatch = HEX.exec(trimmed);
  if (!hexMatch) {
    return null;
  }
  const digits = hexMatch[1] ?? "";
  const full = digits.length === 3 ? [...digits].map((digit) => digit + digit).join("") : digits;
  return {
    red: parseInt(full.slice(0, 2), 16),
    green: parseInt(full.slice(2, 4), 16),
    blue: parseInt(full.slice(4, 6), 16)
  };
}

function linearChannel(channel: number): number {
  const scaled = channel / 255;
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function relativeLuminance({ red, green, blue }: Rgb): number {
  return 0.2126 * linearChannel(red) + 0.7152 * linearChannel(green) + 0.0722 * linearChannel(blue);
}

/** A ground darker than mid-grey is night: strokes add light instead of laying down ink. */
export function isNightGround(ground: string): boolean {
  const parsed = parseColour(ground);
  if (!parsed) {
    return false;
  }
  return relativeLuminance(parsed) < 0.18;
}
