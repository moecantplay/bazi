/**
 * Ribbon for Astryx, rebuilt on the v2 "Drawn" system in src/app/tokens.css
 * so Astryx parts (Slider, SegmentedControl, Switch) and the app's own markup
 * read as one system. Tuples are [day, night]. Grounds carry the default
 * (wood) values; Astryx parts draw on the text colour, hairlines and tracks,
 * which are the same for every day element. Values here must match
 * tokens.css; the three names both define (--color-accent, --color-error,
 * --color-success) carry identical values.
 */
import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

const TEXT: [string, string] = ["#16140F", "#F3F1EA"];
const TEXT_MUTED: [string, string] = ["rgba(22, 20, 15, 0.68)", "rgba(243, 241, 234, 0.72)"];
const GROUND: [string, string] = ["#F1F4EA", "#04120C"];
/** The ground with 5% and 9% of the text colour mixed in (tokens.css --ground-raised / --ground-sunk). */
const GROUND_RAISED: [string, string] = ["#E6E9DF", "#101D17"];
const GROUND_SUNK: [string, string] = ["#DDE0D6", "#192620"];

export const ribbonTheme = defineTheme({
  name: "ribbon",
  extends: neutralTheme,
  typography: {
    body: { family: "var(--font-geist)", fallbacks: "ui-sans-serif, system-ui, sans-serif" },
    heading: { family: "var(--font-geist)", fallbacks: "ui-sans-serif, system-ui, sans-serif" }
  },
  radius: { base: 6, multiplier: 1 },
  tokens: {
    "--text-heading-1-weight": "500",
    "--text-heading-2-weight": "500",
    "--text-heading-3-weight": "500",
    "--text-heading-4-weight": "500",
    "--text-heading-5-weight": "500",
    "--text-heading-6-weight": "500",
    "--radius-inner": "9999px",
    "--radius-element": "9999px",
    "--color-accent": TEXT,
    "--color-on-accent": GROUND,
    "--color-text-accent": TEXT,
    "--color-icon-accent": TEXT,
    "--color-background-body": GROUND,
    "--color-background-surface": GROUND_RAISED,
    "--color-background-card": GROUND_RAISED,
    "--color-background-popover": GROUND,
    "--color-background-muted": GROUND_SUNK,
    "--color-text-primary": TEXT,
    "--color-text-secondary": TEXT_MUTED,
    "--color-icon-primary": TEXT,
    "--color-icon-secondary": TEXT_MUTED,
    "--color-border": ["rgba(0, 0, 0, 0.14)", "rgba(255, 255, 255, 0.2)"],
    "--color-border-control": ["rgba(22, 20, 15, 0.48)", "rgba(243, 241, 234, 0.5)"],
    "--color-track": ["rgba(22, 20, 15, 0.16)", "rgba(243, 241, 234, 0.2)"],
    "--color-error": ["#B3261E", "#F2A59C"],
    "--color-success": ["#2E6B3F", "#93C794"]
  }
});
