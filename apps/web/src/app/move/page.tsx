/**
 * The one page the retired host still serves (M19.8-10). It packs what this
 * origin has stored into the new address's fragment and goes there. When the
 * data is too long for a URL, it offers a backup download first; the new
 * address's onboarding restores it. Anywhere else it just goes home.
 */

"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/button";
import { InkBackdrop } from "@/components/ink/ink-backdrop";
import { downloadBackup } from "@/lib/backup";
import { isRetiredHost, planMove } from "@/lib/move";

export default function MovePage() {
  const [tooLargeUrl, setTooLargeUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isRetiredHost(window.location.hostname)) {
      window.location.replace("/");
      return;
    }
    const plan = planMove();
    if (plan.fitsInUrl) {
      window.location.replace(plan.url);
      return;
    }
    setTooLargeUrl(plan.url);
  }, []);

  if (tooLargeUrl === null) {
    return (
      <MoveFrame>
        <p className="text-[17px] leading-relaxed text-ink-soft">Taking you to Daymaster&rsquo;s new address&hellip;</p>
      </MoveFrame>
    );
  }

  return (
    <MoveFrame>
      <h1 className="screen-title">Daymaster has a new address</h1>
      <p className="mt-4 text-[17px] leading-relaxed text-ink-soft">
        You&rsquo;ve saved too much to bring along on its own. Save a backup here, then choose
        &ldquo;Restore it&rdquo; on the next screen.
      </p>
      <div className="mt-10 flex flex-col gap-3">
        <Button className="w-full" onClick={downloadBackup}>
          Save a backup
        </Button>
        <Button variant="secondary" className="w-full" onClick={() => window.location.replace(tooLargeUrl)}>
          Continue to the new address
        </Button>
      </div>
    </MoveFrame>
  );
}

/** The calm ink behind the page, the wordmark at the top, the words anchored at the foot. */
function MoveFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <InkBackdrop seed="screen:move" variant="calm" region={0.5} />
      <main className="relative z-[1] mx-auto flex min-h-screen w-full max-w-app flex-col px-5 pb-10 pt-16">
        <p className="text-[14px] font-semibold text-ink">Daymaster</p>
        <div className="mt-auto pt-16">{children}</div>
      </main>
    </div>
  );
}
