# Design — Durable-storage E2E fails in local WebKit

## Approach

Install the spy where WebKit can't reset it: `Object.defineProperty(navigator, "storage", { value: spy, configurable: true })` in every browser, not only when `navigator.storage` is missing. Read the call count from the spy's own closure, as today.

## Changes

| Area | Change |
| --- | --- |
| `apps/web/e2e/durable-storage.spec.ts` | Spy on `navigator.storage` by definition, not by assignment |

## Alternatives considered

- Patching `StorageManager.prototype`: also works, but it reaches further than this test needs.

## Risks

None to the app; test-only.

## Verification

`--repeat-each=10` on the three projects, then the full `e2e:looks`.
