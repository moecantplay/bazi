/**
 * The frame every main screen renders inside: calm ink art fixed behind the
 * whole screen, a centered mobile-first column (max 30rem) over it, and the
 * bottom tab nav. Tab screens carry the gear that opens Settings (bleed
 * screens place it themselves); leaf screens (`back`) carry Back instead.
 * Onboarding does not use this shell; it owns the whole viewport until a
 * chart is saved.
 */

import type { ReactNode } from "react";
import { BackLink } from "@/components/back-link";
import { BottomNav } from "@/components/bottom-nav";
import { InkBackdrop } from "@/components/ink/ink-backdrop";
import { SettingsGear } from "@/components/settings-gear";

interface Props {
  title: string;
  children: ReactNode;
  /** Show a "back" link above the title, for screens outside the bottom nav. */
  back?: boolean;
  /**
   * The screen draws its own full-bleed first screen from the very top
   * (Today): the title stays as a visually hidden heading and the content
   * starts flush, free to run edge to edge with negative margins.
   */
  bleed?: boolean;
  /** From 64rem the screen spreads to two columns (Today: the art beside the reading). */
  wide?: boolean;
  /**
   * Draw the shell's calm ink behind the screen (default). A screen that
   * draws its own art (Today's full ink) turns it off so only one canvas runs.
   */
  backdrop?: boolean;
}

export function AppShell({ title, children, back = false, bleed = false, wide = false, backdrop = true }: Props) {
  return (
    <div className="relative min-h-screen">
      {backdrop && <InkBackdrop seed={`screen:${title}`} variant="calm" region={0.6} />}
      <div
        className={`relative z-[1] mx-auto flex min-h-screen w-full max-w-app flex-col px-5 pb-32 ${bleed ? "overflow-x-clip" : "pt-12"} ${wide ? "lg:max-w-wide lg:px-8" : ""}`}
      >
        {back && <BackLink />}
        {bleed ? (
          // A bleed screen (Today) places the gear in its own top row.
          <h1 className="sr-only">{title}</h1>
        ) : (
          <div className={`flex items-start justify-between gap-3 ${back ? "mt-4" : ""}`}>
            <h1 className="screen-title">{title}</h1>
            {!back && <SettingsGear className="-mr-3 -mt-1" />}
          </div>
        )}
        <main className={`flex-1 ${bleed ? "" : "mt-10"}`}>{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
