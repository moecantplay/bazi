// layers.css first: it fixes the cascade-layer order before any other stylesheet names a layer.
import "./layers.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { AstryxThemeRoot } from "@/components/astryx-theme-root";
import { MovedNotice } from "@/components/moved-notice";
import { ServiceWorker } from "@/components/service-worker";
import { UsageCounts } from "@/components/usage-counts";

/** Geist sets everything: headlines, reading, labels and controls. */
const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Daymaster",
  description: "Daily readings from your Four Pillars chart.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" }
    ],
    apple: "/apple-touch-icon.png"
  },
  appleWebApp: { capable: true, title: "Daymaster", statusBarStyle: "default" }
};

export const viewport: Viewport = {
  // The default (wood) ground in each scheme (tokens.css --ground).
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F1F4EA" },
    { media: "(prefers-color-scheme: dark)", color: "#04120C" }
  ],
  width: "device-width",
  initialScale: 1
};

/**
 * Runs before first paint so a pinned theme never flashes: reads the v2
 * store's `theme` field, falling back to the legacy `daymaster.theme.v1` key
 * for a device that hasn't opened the app since cutover (the migration itself
 * runs later, the first time something calls `loadStore()`, see
 * lib/store.ts). Mirrors store.ts's applyThemePreference; keep them in sync.
 */
const PREFERENCES_INIT_SCRIPT = `try{var t=null;var raw=localStorage.getItem("daymaster.store.v2");if(raw){try{var parsed=JSON.parse(raw);if(parsed&&(parsed.theme==="light"||parsed.theme==="dark")){t=parsed.theme}}catch(e){}}if(t===null){var legacy=localStorage.getItem("daymaster.theme.v1");if(legacy==="light"||legacy==="dark"){t=legacy}}if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t}}catch(e){}`;

interface Props {
  children: React.ReactNode;
}

export default function RootLayout({ children }: Props) {
  return (
    // suppressHydrationWarning: PREFERENCES_INIT_SCRIPT stamps data-theme on <html>
    // before hydration, so this one element's attributes legitimately differ
    // from the server HTML. Suppression is attribute-only and one level deep.
    <html lang="en" suppressHydrationWarning className={geist.variable}>
      <body className="font-sans">
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES_INIT_SCRIPT }} />
        <AstryxThemeRoot>{children}</AstryxThemeRoot>
        <ServiceWorker />
        <MovedNotice />
        <UsageCounts />
      </body>
    </html>
  );
}
