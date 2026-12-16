# Tasks — Move to dailybazi.vercel.app, profiles included

Check a task only with a one-line evidence note.

As in M24-10 and M24-13, the mockups (task 7) are taken from the real static build, so tasks 2–6 and 8 ran first. Nothing deploys before the owner signs off.

- [x] 1. Attach `dailybazi.vercel.app` to the `daymaster` Vercel project (R1) — `vercel domains add dailybazi.vercel.app daymaster` 2026-12-16; both hosts served sw `daymaster-6dfcc964ad99`.
- [x] 2. `deploy-hosts.mjs`, then the host-conditioned redirect in `write-deploy-config.mjs` (R1, R8) — `out/vercel.json` carries `{"source":"/((?!sw\\.js|_next/|move/).*)","has":[{"type":"host","value":"daymaster-nu.vercel.app"}],"destination":"/move/","permanent":false}`. `static-server.mjs` applies only `headers`, so it needed no change (design updated).
- [x] 3. Tests first: `move.test.ts` covering the payload round-trip (store with people and journal, plus streak), invalid payload, size check, and the Q1 rule (R3–R6) — 12 tests, failing before `move.ts` existed ("no tests" collected).
- [x] 4. `move.ts`, `isBackup` export, `writeStreak`, and the notice flag (R3–R6) — `move.test.ts` 12/12. The flag became a device-local key, not a store field (design updated). After Q4/Q5 the key holds a `MoveNotice`: 14/14.
- [x] 5. Move page and the entry-route import (R3, R4, R6) — `/move` in the build output (3.18 kB); E2E in task 8.
- [x] 6. Service worker retire branch, the finalizer injection, and no registration on the retired host (R2) — `out/sw.js` line 26: `const RETIRED_HOST = "daymaster-nu.vercel.app";`. The behaviour on a real installed app is checked live (task 10).
- [x] 7. R7 notice: mockups in both themes for owner approval, then the component (R7) — round 1 (moved bar, too-large screen; 3 looks × 2 themes, iPhone 14 WebKit) approved by the owner 2026-12-16. The review then raised Q4/Q5, so round 2 adds "Save a backup" to the moved bar and a new kept-chart bar: https://claude.ai/artifact/DTVXsyF1LaNq1Mu7D67Mk6 (version "Round 2: backup offers"). The owner approved round 2 the same day ("start round 2… you deploy").
- [x] 8. `e2e/move.spec.ts` (R3, R4, R5, R6, R7) — 5 tests × chromium, mobile-chromium, mobile-webkit: 15/15 passed 2026-12-16, including a ~230,000-character move URL in WebKit. After Q4/Q5: both bars' backup downloads are parsed and checked, 15/15.
- [x] 9. README, decisions log, `git grep daymaster-nu` check (R8) — README names dailybazi and why the old host stays attached; decision logged 2026-12-16; `git grep --untracked daymaster-nu` outside specs finds only `apps/web/deploy-hosts.mjs`.
- [ ] 10. `pnpm verify`, full E2E in every look, then the owner deploys and runs the live checks in design.md (R1–R7) — `pnpm verify` green 2026-12-16 (688 unit tests). `e2e:looks` green 2026-12-16: 332 passed per look (Explorer, Editorial, Instrument; 1 existing conditional skip in `pwa-offline.spec.ts`). The first run caught a race in `move.spec.ts`'s route stub (an asset still in flight when the move page navigates away), fixed in the stub. Live checks wait on the owner's deploy.
