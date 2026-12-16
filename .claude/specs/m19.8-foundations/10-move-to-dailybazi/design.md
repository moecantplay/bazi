# Design — Move to dailybazi.vercel.app, profiles included

## Approach

One config names both hosts: `apps/web/deploy-hosts.mjs` exports `RETIRED_HOST = "daymaster-nu.vercel.app"`, `CURRENT_ORIGIN = "https://dailybazi.vercel.app"` and `MOVE_PATH = "/move/"`. The deploy config, the service-worker finalizer, the app (TS imports the `.mjs` through `allowJs`) and the E2E spec all read it, so each hostname is written in one place.

**Edge (R1).** `scripts/write-deploy-config.mjs` adds one `redirects` entry with `has: [{ type: "host", value: RETIRED_HOST }]`. Its source, `/((?!sw\.js|_next/|move/).*)`, matches every path except the worker, the move page and the move page's own scripts and fonts under `/_next/`. It sends a 307 (`permanent: false`, Q3) to `/move/`. Redirects run before the filesystem on Vercel, so this holds even for files that exist. `e2e/static-server.mjs` applies only the config's `headers`, so it needed no change; E2E runs on `localhost`, never the retired host.

**Service worker (R2).** `scripts/generate-sw.mjs` injects `RETIRED_HOST` into `out/sw.js` next to the existing INJECT markers. When `self.location.hostname` is the retired host:
- `install` skips the precache (nothing will be served from it) and waits, so the existing Refresh bar appears.
- `activate` deletes every cache and calls `self.registration.unregister()`.
- `fetch` returns without `respondWith`, so every request goes to the network.

The reader's tap posts `SKIP_WAITING` as today. `controllerchange` reloads, the reload reaches the server, and R1 sends it to the move page. On any other host, `sw.js` behaves exactly as it does now. `components/service-worker.tsx` doesn't register on the retired host, so the move page never reinstalls a worker.

**Move page (R3, R6).** `src/app/move/page.tsx` is a client page that renders a quiet "Taking you to Daymaster's new address…" line. All logic lives in `src/lib/move.ts`:
- `planMove()` builds the payload `{ app: "daymaster", kind: "move", backup, streak }` from `backupEnvelope()` (split out of `serializeBackup()` in `backup.ts`) and `loadStreak()`. It base64url-encodes the UTF-8 JSON and returns `{ url: "${CURRENT_ORIGIN}/#move=…", fitsInUrl: true }`. With no profile, it returns the bare `${CURRENT_ORIGIN}/`.
- The page calls `location.replace(plan.url)`.
- On a non-retired host, the page sends the reader to `/`.

R6: when the URL would pass `MAX_MOVE_URL_LENGTH` (250,000 characters), `planMove()` returns the bare address with `fitsInUrl: false`. The page then shows "Daymaster has a new address" with "Save a backup" (`downloadBackup()`) and "Continue to the new address". That's about 870 days of full-length (140-character) notes. The limit is well under Chromium's 2 MB, and E2E carries a ~230,000-character URL in WebKit too. The 1.5 MB first drafted here couldn't be checked in WebKit, so it was lowered.

**Import (R4, R5).** `move.ts` also exports `readMovePayload(hash)` and `importMove(payload)`. `importMove` decodes (strict UTF-8), validates with the backup's `isBackup` (now exported from `backup.ts`) and keeps only a well-formed streak (`parseStreak`, `streak.ts`). If `peekStore()` already has a profile, it returns `kept-existing` and writes nothing (Q1). Otherwise it `saveStore`s, writes the streak through the new `writeStreak` (which `recordTodayOpen` now uses too) and sets the notice flag. The entry route (`src/app/page.tsx`) runs it before `loadStore()` decides between Today and onboarding. It then clears the fragment with `history.replaceState(null, "", "/")`, the same pattern as share links (M19.8-03).

**Notice (R7, Q4, Q5).** `components/moved-notice.tsx` is a bar in the base design, shaped like the update bar and mounted next to it in the root layout. The device-local key `daymaster.moved-notice.v1` holds a `MoveNotice` as JSON, read by `readMoveNotice()` (a damaged value reads as no notice):
- `{ kind: "moved" }` after an import: "Daymaster lives at this address now. If you had it on your home screen, save a backup, add it again from here, and restore the backup when it opens." It has two buttons, "Save a backup" (`downloadBackup()`) and "Got it". The backup is there for iPhone, where a newly added home-screen icon doesn't share this window's storage (Q4).
- `{ kind: "kept", backup }` when a chart was already here (Q5): "You already had a chart at this address, so the one from the old address wasn't brought over. You can keep it as a backup file." It has "Save it as a backup" (`downloadBackupFile(backup)`, split out of `downloadBackup` in `backup.ts`) and "Got it". The incoming data is held in the key until then.

"Got it" (`dismissMoveNotice()`) removes the key, including any data held for it. The key is kept outside the store, like the streak, because it describes this device, not the chart, and doesn't belong in the sync payload. "Delete my data" (`deleteAllData`) clears it too. Mockups are taken from the real build, as in M24-10 and M24-13.

## Changes

| Area | Change |
| --- | --- |
| `apps/web/deploy-hosts.mjs` | New: the two hosts and the move path |
| `apps/web/scripts/write-deploy-config.mjs` | Host-conditioned 307 redirect to `/move/` |
| `apps/web/scripts/generate-sw.mjs`, `public/sw.js` | Inject the retired host (each marker now checked on its own); retire branch in install/activate/fetch |
| `apps/web/src/components/service-worker.tsx` | Skip registration on the retired host |
| `apps/web/src/lib/move.ts`, `move.test.ts` | Payload plan, size check, read, import, the `MoveNotice` key |
| `apps/web/src/lib/backup.ts` | `backupEnvelope()` and `downloadBackupFile()` split out; `isBackup` exported |
| `apps/web/src/lib/streak.ts` | `parseStreak`, exported `loadStreak`, `writeStreak` |
| `apps/web/src/lib/store.ts` | `MOVED_NOTICE_KEY`; `deleteAllData` clears it |
| `apps/web/src/app/move/page.tsx` | Move page |
| `apps/web/src/app/page.tsx` | Import before routing |
| `apps/web/src/components/moved-notice.tsx`, `src/app/layout.tsx` | R7 bar, mounted beside the update bar |
| `apps/web/e2e/move.spec.ts` | Both production origins routed to the local export: full move with its backup download, kept-existing with the incoming data's backup, damaged payload, near-limit payload, too-large fallback |
| `README.md`, `.claude/specs/decisions.md` | New address; the decision |

## Alternatives considered

- **Vercel domain-level redirect.** It needs no code, but it redirects `sw.js` too. Returning readers stay on the cached build forever and lose their data. Rejected.
- **Retire the worker without the Refresh tap (`skipWaiting` on install).** It's faster, but it breaks the standing rule that only a user-accepted Refresh may reload, and mid-session chunk loads would hit the redirect.
- **Carry data in the query string.** The query reaches Vercel's request logs. Rejected for the same reason as M19.8-03.
- **Compress the payload (`CompressionStream`).** It isn't needed at today's store sizes, and R6 covers the outlier. Revisit if R6 ever triggers in practice.
- **Ask readers to export and restore by hand.** This already works today, but it's the exact friction the owner wants gone.

## Risks

- **When the old worker hands over.** A reader who never taps Refresh keeps using the cached build only until every old-host tab and installed window has closed. The waiting worker then activates by itself, and the next launch moves them without a tap. That's not a reload of a page in use, so the standing rule holds.
- **Offline launches of the old app after retirement.** Once the retiring worker is active it has deleted the cache, so opening the old app offline shows the browser's offline page instead of the last reading. The data is untouched on the device, and the move happens on the next online launch.
- **The fragment stays in browser history.** `replaceState` cleans the address bar, but the visit to `dailybazi.vercel.app/#move=…` stays in history with the birth details and journal notes encoded in it. It never reaches Vercel. With Chrome or iCloud history sync on, though, it is uploaded to the browser vendor's sync, automatically and once per reader. A share link carries less (one birth, no notes) and is sent on purpose. Accepted by the owner, 2026-12-16 (Q6).
- **The installed app on the old origin.** Launching it hits R1, and the navigation leaves the app's scope and opens in the browser, which is why R7 says to reinstall.
- **The retired host lives in two builds' worth of `sw.js`.** If `daymaster-nu` is ever detached, readers who never tapped Refresh keep the old cache. That's acceptable: they still have their data locally and lose only updates.
- **The update bar and the moved notice share a spot.** Both sit above the tab bar. They'd overlap only if a new deploy were waiting in the moment right after an import, which is accepted.

## Verification

- `pnpm verify` green (unit: payload round-trip, invalid payload, size check, streak, Q1 rule, both notice kinds, damaged notice key).
- `e2e/move.spec.ts` and the full E2E suite in every look.
- Live, after the owner's deploy:
  - The three `curl -I` checks in R1.
  - On a phone with the current build installed from `daymaster-nu`: Refresh bar → tap → lands on `dailybazi` with the same chart, people, journal entry and streak, and the R7 note in both themes.
  - Then follow the note: add `dailybazi` to the home screen, open the **new icon**, and confirm the chart is there, on an iPhone and on Android. iOS keeps a home-screen app's storage apart from Safari's, so this is the step most likely to show an empty app.
  - Vercel's request log for the session shows no `move=`.
