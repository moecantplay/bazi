/**
 * Entry route. Sends the reader to their chart if a profile exists, or to
 * onboarding if not. Renders nothing but a quiet background while it decides.
 * A reader arriving from the retired host carries their data in `#move=`;
 * it is imported first and then cleared from the address bar (M19.8-10).
 */

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { importMove, readMovePayload } from "@/lib/move";
import { loadStore } from "@/lib/store";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const payload = readMovePayload(window.location.hash);
    if (payload !== null) {
      importMove(payload);
      window.history.replaceState(null, "", "/");
    }
    const { profile } = loadStore();
    router.replace(profile ? "/today" : "/onboarding");
  }, [router]);

  return <main className="min-h-screen bg-paper" aria-hidden />;
}
