/**
 * The header control that opens Settings from every tab screen (Settings has
 * no tab of its own): two quiet rings in the text colour, a 44px target.
 */

import Link from "next/link";

interface Props {
  className?: string;
}

export function SettingsGear({ className = "" }: Props) {
  return (
    <Link href="/settings/" aria-label="Settings" className={`flex h-11 w-11 flex-none items-center justify-center rounded-full text-ink ${className}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="3" />
        <circle cx="12" cy="12" r="8.5" />
      </svg>
    </Link>
  );
}
