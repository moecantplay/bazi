import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}", "../../packages/presentation/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ground: "var(--ground)",
        muted: "var(--text-muted)",
        line: "var(--line)",
        glass: "var(--glass)",
        sheet: "var(--sheet)",
        seal: "var(--seal)",
        hour: {
          easy: "var(--hour-easy)",
          best: "var(--hour-best)",
          rough: "var(--hour-rough)"
        },
        glow: {
          wood: "var(--glow-wood)",
          fire: "var(--glow-fire)",
          earth: "var(--glow-earth)",
          metal: "var(--glow-metal)",
          water: "var(--glow-water)"
        },
        paper: "var(--paper)",
        "paper-3": "var(--color-paper-3)",
        accent: "var(--color-accent)",
        "accent-ink": "var(--color-accent-ink)",
        band: "var(--color-band)",
        "band-ink": "var(--color-band-ink)",
        "band-muted": "var(--color-band-muted)",
        ink: "var(--ink)",
        "ink-soft": "var(--ink-soft)",
        cinnabar: "var(--cinnabar)",
        "paper-raised": "var(--paper-raised)",
        surface: "var(--surface)",
        hairline: "var(--hairline)",
        anchor: "var(--anchor)",
        "signal-amber": "var(--signal-amber)",
        "signal-amber-fill": "var(--signal-amber-fill)",
        element: {
          wood: "var(--element-wood)",
          fire: "var(--element-fire)",
          earth: "var(--element-earth)",
          metal: "var(--element-metal)",
          water: "var(--element-water)"
        },
        "element-fill": {
          wood: "var(--element-wood-fill)",
          fire: "var(--element-fire-fill)",
          earth: "var(--element-earth-fill)",
          metal: "var(--element-metal-fill)",
          water: "var(--element-water-fill)"
        }
      },
      boxShadow: {
        hero: "var(--shadow-hero)",
        card: "var(--shadow-card)",
        node: "var(--shadow-node)",
        nav: "var(--shadow-nav)"
      },
      borderRadius: {
        hero: "var(--radius-hero)",
        card: "var(--radius-card)",
        tile: "var(--radius-tile)",
        sheet: "var(--radius-sheet)",
        field: "var(--radius-field)",
        panel: "var(--radius-panel)"
      },
      fontFamily: {
        sans: ["var(--font-geist)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-geist)", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      backdropBlur: {
        glass: "var(--glass-blur)",
        sheet: "var(--sheet-blur)"
      },
      maxWidth: {
        app: "30rem",
        wide: "72rem"
      }
    }
  },
  plugins: []
};

export default config;
