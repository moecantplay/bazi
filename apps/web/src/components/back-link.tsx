/**
 * A quiet "back" affordance for leaf screens that sit outside the bottom nav
 * (the date finder is reached by link from Today and Compare, so it has no tab
 * of its own to return through): a leading chevron and the word, muted, on a
 * 44px target. Falls back to Today when there is no history entry to pop
 * (opened cold from a shared or bookmarked URL).
 */

"use client";

import { useRouter } from "next/navigation";
import { ChevronIcon } from "@/components/chevron-icon";

export function BackLink() {
  const router = useRouter();

  function goBack() {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/today/");
  }

  return (
    <button
      type="button"
      onClick={goBack}
      className="-ml-3 flex min-h-11 items-center gap-1 self-start rounded-full px-3 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
    >
      <ChevronIcon direction="left" size={14} />
      Back
    </button>
  );
}
