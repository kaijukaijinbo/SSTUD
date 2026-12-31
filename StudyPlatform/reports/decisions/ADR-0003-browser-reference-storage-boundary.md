# ADR-0003 — Browser reference persistence boundary

- **Date:** 2026-12-31
- **Status:** Accepted for isolated experiment only; not a production architecture decision
- **Scope:** `experiments/browser_web_reference/`

## Context

SSTUD targets browsers as well as native desktop and mobile platforms. Browser persistence cannot be assumed to have the same filesystem, quota, eviction, lifecycle or transaction behaviour as a native SQLite file. A limited browser reference was needed to evaluate a TypeScript UI with local persistence without selecting a production framework.

## Requirements and hard gates

- Browser study must be offline-capable in the final product.
- Learning content and attempts must remain durable and recoverable.
- Backup export must produce a consistent logical snapshot.
- Restore must validate before replacing data and must be transactional.
- The browser experiment must not dictate the native storage implementation.
- No product data or personal information is used in test fixtures.

## Alternatives considered

1. IndexedDB for the limited browser reference.
2. SQLite compiled to WebAssembly with OPFS or another supported VFS.
3. Browser OPFS files with an application-owned transaction/journal layer.
4. A remote database (rejected for this experiment because it would not validate offline-first storage).

## Decision

Use IndexedDB in the isolated browser reference prototype because it is directly exposed by the browser platform and requires no third-party runtime. Use one readonly transaction for backup export and a validated write transaction for restore. Keep the storage interface isolated so later experiments can substitute OPFS/WASM SQLite or another implementation.

## Evidence

- Source code compiles under TypeScript 5.8.3.
- 12 Node.js domain/fixture/catalogue tests pass.
- Static HTTP delivery of prototype assets returns HTTP 200.
- Chromium 144 failed to complete navigation in the current container; no IndexedDB transaction or browser UI behaviour was executed.

## Consequences and disadvantages

- This decision has no measured browser durability, quota, eviction, transaction or performance evidence.
- IndexedDB is browser-only and does not offer a shared storage implementation across native platforms.
- Schema migration, corrupt backup handling and real crash interruption require browser tests.
- Browser storage data can be cleared by users or browser policy; production backup/restore remains essential.

## Reconsideration conditions

Compare IndexedDB with OPFS/WASM SQLite on supported browsers using the same test fixture. Measure read/write/transaction performance, migration, quota/eviction behaviour, interruption recovery, backup size/latency, and browser compatibility. Reject or revise this decision if durability or operational limits fail the product hard gates.
