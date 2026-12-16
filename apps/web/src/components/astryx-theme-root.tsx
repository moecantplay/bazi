/**
 * Astryx's root Theme owns `data-theme` on <html> and clears it in system
 * mode, so it has to be told the reader's pinned theme. The pre-paint script
 * in layout.tsx has already stamped that theme on <html> (from the store, or
 * the legacy key on a device not yet migrated); the first render captures the
 * stamp before Astryx's layout effect can clear it, and a layout effect hands
 * it over before the first paint. Nothing here reads or writes the store, so
 * a screen right after "Start over" stays empty. Later choices arrive as
 * THEME_CHANGE_EVENT.
 */

"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { THEME_CHANGE_EVENT } from "@/lib/store";
import type { ThemePreference } from "@/lib/store-types";
import { defaultThemeSlug, themes } from "../astryx-themes";

interface Props {
  children: ReactNode;
}

function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

/** The theme the pre-paint script pinned, or system when it pinned none. */
function stampedTheme(): ThemePreference {
  if (typeof document === "undefined") {
    return "system";
  }
  const stamped = document.documentElement.dataset.theme;
  return stamped === "light" || stamped === "dark" ? stamped : "system";
}

export function AstryxThemeRoot({ children }: Props) {
  // Read during render but never rendered, so server and client markup still match.
  const pinnedAtLoad = useRef<ThemePreference | null>(null);
  if (pinnedAtLoad.current === null) {
    pinnedAtLoad.current = stampedTheme();
  }
  const [mode, setMode] = useState<ThemePreference>("system");

  useLayoutEffect(() => {
    setMode(pinnedAtLoad.current ?? "system");
    const follow = (event: Event) => {
      if (event instanceof CustomEvent && isThemePreference(event.detail)) {
        setMode(event.detail);
      }
    };
    window.addEventListener(THEME_CHANGE_EVENT, follow);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, follow);
  }, []);

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      {children}
    </Theme>
  );
}
