/**
 * Last-resort boundary for an error in the root layout itself. It replaces
 * the layout, so it brings its own <html>, <body>, stylesheet and Geist
 * (the layout's font variable is gone with it) (M19.8-01).
 */

"use client";

// layers.css first, as in the root layout: it fixes the cascade-layer order.
import "./layers.css";
import "./globals.css";
import { Geist } from "next/font/google";
import { RecoveryScreen } from "@/components/recovery-screen";

const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist",
  display: "swap"
});

interface Props {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: Props) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="font-sans">
        <RecoveryScreen onRetry={reset} errorName={error.name} />
      </body>
    </html>
  );
}
