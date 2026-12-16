/**
 * The four-tab navigation (Today, Ahead, You, People), safe-area padded and
 * shown on every main screen; Settings opens from the header gear
 * (AppShell). Hidden during onboarding, which owns the whole viewport. Quiet
 * text tabs in a frosted bar: the current tab takes the full text colour and
 * a hairline underneath.
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface Tab {
  href: string;
  label: string;
  /** Route prefixes that light this tab (a tab's leaf screens count as the tab). */
  matches: string[];
}

const TABS: Tab[] = [
  { href: "/today", label: "Today", matches: ["/today"] },
  { href: "/ahead", label: "Ahead", matches: ["/ahead", "/dates"] },
  { href: "/you", label: "You", matches: ["/you", "/chart"] },
  { href: "/people", label: "People", matches: ["/people"] }
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-10">
      <ul className="nav-dock pb-[env(safe-area-inset-bottom)]">
        {TABS.map((tab) => {
          const active = tab.matches.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
          return (
            <li key={tab.href}>
              <Link href={tab.href} aria-current={active ? "page" : undefined} className="nav-dock-tab">
                <span>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
