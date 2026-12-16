/**
 * Production addresses (M19.8-10). The app moved from the retired host to the
 * current origin; the retired host stays attached to the Vercel project only
 * so its edge redirect, the self-retiring service worker and the move page can
 * hand each reader's data across. Read by scripts/write-deploy-config.mjs,
 * scripts/generate-sw.mjs and the app (src/lib/move.ts).
 */

export const RETIRED_HOST = "daymaster-nu.vercel.app";
export const CURRENT_ORIGIN = "https://dailybazi.vercel.app";

/** The move page's path on the retired host, the one page it still serves. */
export const MOVE_PATH = "/move/";
