# Durable-storage E2E fails in local WebKit

Status: draft · Milestone: M19.8 · Ticket: 11

## Problem

Found while verifying M19.8-10 on 2026-12-16. `e2e/durable-storage.spec.ts:39` ("a gated screen asks for persistent storage and still renders") fails on `mobile-webkit` in every look, on a clean `main` build as well. 10 of 10 repeats failed, with `persistCalls` staying at 0 after a 5 s poll. The same test passed in all three looks about an hour earlier on the same machine, with the same Playwright (1.61.1) and the same browsers. A standalone WebKit script against the same build records `persist` = 1, but by the time the page is evaluated `navigator.storage.persist` is native again. So the spy installed by `addInitScript` doesn't reliably stay on `navigator.storage` in macOS WebKit. CI runs Linux WebKit, which has no `navigator.storage`, so the spy takes the `defineProperty` path there.

## Goal

The test checks the app's behaviour (a gated screen asks for persistent storage), not whether WebKit keeps an instance property on `navigator.storage`.

## Requirements

- **R1.** The spy survives in every browser the suite runs, for example by defining it on `navigator` itself or on `StorageManager.prototype`.
  - Acceptance: `--repeat-each=10` green on chromium, mobile-chromium and mobile-webkit, locally and on CI.

## Out of scope

Any change to `persist-storage.ts` or `profile-gate.tsx`: the app behaviour is unchanged and passes in Chromium.

## Open questions

- [ ] Why it passed an hour earlier. Worth one look at the trace before rewriting the spy.
