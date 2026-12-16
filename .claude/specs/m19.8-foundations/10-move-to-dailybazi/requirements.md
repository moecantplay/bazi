# Move to dailybazi.vercel.app, profiles included

Status: done · Milestone: M19.8 · Ticket: 10 · Approved by the owner 2026-12-16 (answered Q1–Q3); Q4–Q6 from the review answered the same day · Live 2026-12-16

## Problem

The owner wants one short production address: `dailybazi.vercel.app` (owner, 2026-12-16; `daymaster.vercel.app` and `mybazi.vercel.app` belong to other people). The new name is attached to the `daymaster` Vercel project and serves the same build as `daymaster-nu.vercel.app` (both served sw `daymaster-6dfcc964ad99` on 2026-12-16). The owner wants the old address to send everyone to the new one.

A plain host redirect isn't enough:

- **Returning readers never reach the server.** `apps/web/public/sw.js` answers every same-origin GET cache-first, navigations included, so a redirect set on Vercel never fires for anyone who has opened the app before.
- **They'd also stop getting updates.** The browser rejects a redirected `sw.js` during an update check, so an old-host reader would be stuck on today's cached build forever.
- **Their data doesn't move.** Everything lives in `localStorage` per origin: `daymaster.store.v2` (`apps/web/src/lib/store.ts:24`) and `daymaster.streak.v1` (`store.ts:25`, kept outside the store by design, m19/04). A reader sent to the new origin lands on onboarding with no chart, no people and no journal.
- **Installed home-screen apps stay on the old address.** The installed app's start URL is fixed to the origin it was installed from.

## Goal

Anyone who opens `daymaster-nu.vercel.app` (fresh visitor, returning reader or installed app) ends up on `dailybazi.vercel.app` with their chart, people, journal, settings and streak intact. Their birth details never reach a server along the way.

## Requirements

- **R1. Old host redirects at the edge.** On `daymaster-nu.vercel.app`, every request except `/sw.js` and the move page is redirected to the move page on the same host. `dailybazi.vercel.app` is unaffected.
  - Acceptance: `curl -I https://daymaster-nu.vercel.app/today/` → 3xx to `/move/`; `curl -I https://daymaster-nu.vercel.app/sw.js` → 200; `curl -I https://dailybazi.vercel.app/today/` → 200.
- **R2. The old service worker retires itself, only after the reader agrees.** On the old host, the new `sw.js` installs and waits like any update. It activates when the reader taps the existing Refresh bar, or by itself once every old-host tab and installed window has closed. Either way nothing reloads a page the reader is using (standing rule m12/03): a fresh launch isn't a reload. Once active, it deletes its caches, unregisters, and stops answering requests, so the next load goes to the network (→ R1 → R3).
  - Acceptance: with the current build installed on the old host, deploying shows the Refresh bar; tapping it lands on the new address. Before the tap, the app keeps working from cache.
- **R3. The move page carries the data across in the fragment.** The move page on the old origin reads the store and the streak and navigates to `https://dailybazi.vercel.app/#move=<payload>`. The payload holds the existing backup envelope (`BackupFile`, `apps/web/src/lib/backup.ts`) plus the streak. With nothing stored, it goes to the new address with no payload. The payload is never in the path or query, so it never reaches Vercel's logs (same rule as M19.8-03).
  - Acceptance: unit tests round-trip a full store with people and journal, plus the streak. A request log shows no `move=` reaching the server.
- **R4. The new origin imports once, then clears the address bar.** On `dailybazi.vercel.app`, a `#move=` payload is validated with the same check as a backup file and saved, along with the streak, before the entry route decides between Today and onboarding. The fragment is then removed from the address bar and history. An invalid payload changes nothing and the reader lands as a new visitor.
  - Acceptance: E2E seeds the old origin and lands on the new origin's Today with the same name, people and journal entry. The URL has no fragment afterwards. A corrupted payload lands on onboarding with nothing stored.
- **R5. Existing data on the new origin is never overwritten.** If the new origin already has a profile, the incoming move is ignored: nothing is saved, and the fragment is still cleared (Q1).
  - Acceptance: unit test: with a stored profile, `importMove` leaves the store and streak byte-for-byte unchanged. E2E: same.
  - The incoming data isn't lost silently either (Q5): a one-time bar says the chart from the old address wasn't brought over and offers it as a backup file. Acceptance: E2E downloads `daymaster-backup.json` holding the incoming people, and the existing chart is untouched.
- **R6. Too large for a URL still doesn't strand anyone.** If the payload would pass a safe URL length, the move page offers the existing backup download, then continues to the new address, where onboarding already offers "Restore from a backup file".
  - Acceptance: unit test on the size check; E2E with an oversized journal shows the download step.
- **R7. Installed readers are told to reinstall, with a backup in hand.** After an import, the new origin shows a one-time note saying the app has moved, offering "Save a backup", and saying how to add it to the home screen again and restore the backup there (Q4: an iPhone home-screen app doesn't share Safari's storage). Wording per VOICE.md.
  - Acceptance: shown once after an import, never otherwise. Mockups are taken from the real build in both themes and approved before deploy (the M24-10 and M24-13 precedent). Round 1 approved 2026-12-16; round 2 (the Q4/Q5 bars) approved the same day.
- **R8. Docs and records match.** README names `dailybazi.vercel.app`. The decisions log records the move, and both hosts live in one config the build reads.
  - Acceptance: `git grep daymaster-nu` outside `.claude/specs` finds only that config.

## Out of scope

- Removing `daymaster-nu.vercel.app` from the project. The redirect needs it attached. Revisit once usage counts show no traffic there.
- Clearing the old origin's storage after the move. It stays on the device, but nothing on either host can read it back once the move page forwards. See the review findings below for when that matters.
- Moving any other origin (previews, local).

## Open questions

- [x] 1. If the new address already has a chart, what should an incoming move do? **Owner, 2026-12-16: keep what's already there and ignore the incoming move.**
- [x] 2. R7's note: a one-time bar like the update bar, or a line on Today's first screen? **Owner, 2026-12-16: the bar.**
- [x] 3. Should the edge redirect be temporary (307) or permanent (308)? **Owner, 2026-12-16: 307**, since browsers cache 308 indefinitely.
- [x] 4. (From the review, 2026-12-16.) iPhone readers with the app on their home screen: iOS keeps that app's storage apart from Safari's. Their data arrives inside the old app's window, but a new icon added from Safari may open empty. Should the moved bar also offer "Save a backup", so they can restore it in the new icon? **Owner, 2026-12-16: yes, add "Save a backup" to the bar** (R7).
- [x] 5. (From the review.) When the new address already has a chart (Q1), the incoming data is dropped, and the old address can no longer show it. Should the new address offer that incoming data as a backup download instead? **Owner, 2026-12-16: yes, offer it as a backup** (R5).
- [x] 6. (From the review.) The move URL stays in browser history, and history sync (Chrome, iCloud) uploads it with the birth details and journal notes encoded inside. Accept it, or leave the journal notes out of the link (they would then come across only through a backup)? Encrypting doesn't help, because the key would have to travel in the same link. **Owner, 2026-12-16: accept it.**
