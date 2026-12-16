"use client";

import { AppShell } from "@/components/app-shell";
import { ProfileGate } from "@/components/profile-gate";
import { YouPortraitInk } from "@/components/you/you-portrait-ink";
import { YouView } from "@/components/you/you-view";

export default function YouPage() {
  return (
    <ProfileGate>
      {(profile) => (
        <>
          {/* Outside the shell, so the fixed art paints under the shell's content layer. */}
          <YouPortraitInk profile={profile} />
          <AppShell title="You" backdrop={false}>
            <YouView profile={profile} />
          </AppShell>
        </>
      )}
    </ProfileGate>
  );
}
