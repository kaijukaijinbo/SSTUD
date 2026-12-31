# Technology Comparison Matrices

**Date:** 2026-12-31  
**Evidence type:** Official documentation review and local toolchain inspection.  
**Not included:** No representative application performance benchmarks have been run. Scores are intentionally not fabricated.

## 1. Weighted decision criteria

The master specification's proposed starting weights are retained:

| Criterion | Weight | Prototype evidence needed |
|---|---:|---|
| Cross-platform capability | 15% | Native/browser build, platform APIs and supported-version matrix |
| Reliability and data integrity | 15% | DB transactions, recovery, import validation, local persistence |
| Maintainability and extensibility | 15% | Module boundaries, activity contract, upgrade and dependency burden |
| Performance and responsiveness | 12% | Startup, interaction latency, DB, render and memory metrics |
| Offline operation | 10% | Airplane-mode study, persistence, sync queue recovery |
| Synchronisation suitability | 10% | Change journal integration, durable outbox, conflict protocol |
| Media and audio capabilities | 8% | Audio/image/video playback, capture, permissions and background handling |
| Development and testing quality | 7% | Test automation, debugger, CI and reproducible builds |
| Ecosystem and dependency health | 5% | Platform coverage, release activity, security and licence inventory |
| Build and deployment complexity | 3% | Clean install, native SDK requirements, CI time and package size |

Hard requirements override these weights. A candidate that cannot deliver a required platform is not rescued by a high weighted score.

## 2. Framework suitability screen (qualitative, no numeric score)

| Candidate | Six-platform feasibility | Strengths | Principal risk | Prototype disposition |
|---|---|---|---|---|
| Flutter | Documented deployment to all six | Single Dart/Flutter codebase; stable web and desktop targets documented | Plugin parity, browser storage, native OS conventions and richer media | Finalist |
| Kotlin Multiplatform + Compose | Desktop/mobile stable; web currently Beta | Shared typed domain logic; native access; shared Compose UI | Web target maturity and toolchain complexity | Finalist |
| TypeScript + Tauri 2 + Rust | Tauri desktop/mobile shells; ordinary web build separately | Reuse frontend, Rust core, native extensions | Mobile plugin coverage/UX and distinct browser persistence | Finalist |
| C# + Avalonia | Framework lists all six with tiered support | C# tooling and broad UI platform reach | Tier 2/3 limitations, web/mobile parity | Finalist challenger |
| React Native + Expo | Native mobile/web; desktop via separate partner projects | Strong mobile APIs and JS/TS ecosystem | Platform fragmentation and no uniform Linux path | Secondary challenger |
| Qt / C++ | Broad native capability, web target needs specific verification | Mature native desktop and performance | Licence, development complexity and platform-specific UI | Conditional challenger |
| .NET MAUI | Android/iOS/macOS/Windows | Shared C# and native controls | No Linux or general browser app target | Excluded as sole stack |
| Electron | Windows/macOS/Linux desktop | Mature web desktop ecosystem | No first-party native mobile target | Excluded as sole stack |
| SwiftUI | Apple family | Native Apple UX and system APIs | Cannot cover non-Apple target environments | Adapter-only |
| Java | Android/JVM | Established tooling | Does not meet six-platform objective alone; Kotlin is stronger KMP candidate | Excluded as sole stack |
| Python | Desktop/services/tooling | Fast prototyping and import automation | No persuasive six-platform native UI path | Supporting tool only |
| Go | Server/CLI | Simple service deployment | Not a rich cross-platform UI framework | Backend challenger only |
| Rust | Shared core/native services | Native compilation, memory safety, Tauri support | Needs UI shell; developer complexity | Core/adapter candidate |

## 3. Local and cloud database fit

| Dimension | SQLite local | PostgreSQL server | Browser IndexedDB/OPFS or WASM SQLite |
|---|---|---|---|
| Offline | Native local file | Requires network unless separately cached | Local browser storage |
| Transactional | Yes | Yes | Transaction behaviour depends on selected API/adapter |
| Writer concurrency | One writer per database file | Client/server multi-session concurrency | Browser API-specific; application serialization still needed |
| Full-text search | FTS5 extension | Built-in full-text search | Browser-specific/search adapter |
| Distribution | Embedded, no DB server | Requires hosted/managed service | Built into browser or WASM/runtime package |
| Sync | No automatic domain sync | Logical replication is database replication, not mobile domain sync | Must synchronize via app API |
| Recommendation | Best initial native local candidate | Best initial server candidate | Required web persistence investigation |

## 4. Synchronisation design screen

| Approach | Strength | Failure mode to guard against | Initial fit |
|---|---|---|---|
| Whole-database/file copy | Simple for manual backup/export | Concurrent edits, lock files, partial copy, conflict ambiguity; not a sync protocol | Reject for sync; allowed only for closed/verified backup workflow |
| Per-record last-write-wins | Simple conflict policy | Can silently discard fields and offline edits | Reject as global default |
| Revision log + idempotent operations | Auditable, resumable and testable | Requires schema/versioned operation semantics and explicit conflict handling | Leading prototype candidate |
| CRDT for all entities | Strong merge properties for selected data models | Excessive complexity and potentially confusing semantic merges for structured learning records | Not default; evaluate only collaborative fields |
| PostgreSQL logical replication exposed directly to clients | Low-level change stream | Doesn't solve auth, client state, media, domain conflicts or tombstone lifecycle | Not a standalone product sync solution |

## 5. Scheduler fit

| Candidate | Fit | Required safeguards |
|---|---|---|
| FSRS | Strong candidate because Anki itself supports it and maintained implementations exist | Pin version/parameters; preserve history; test intervals on historical data; distinguish activity evidence and skill dimensions |
| SM-2 | Needed for legacy compatibility and comparisons | Explicit importer mapping; no silent conversion; regression fixtures |
| Custom scheduler | Potentially supports multi-skill evidence model | Must show measurable improvement; keep separate from activity UI; validate using controlled historical data |

## 6. Research conclusions

- Flutter, KMP/Compose, Tauri/Rust and Avalonia are the current primary prototype candidates.
- The framework that offers the broadest theoretical target list is not automatically the winner; browser storage, accessibility, media, sync, packaging, plugins and update lifecycle may change the result.
- A local relational database plus app-level change journal and a hosted relational database is the strongest initial hypothesis, not a measured conclusion.
- Scheduler integration should be adapter-based and should not assume one activity type maps one-to-one to a review card.
- Anki import/export must preserve source content and explicitly report unsupported template semantics.
- Do not combine the highest-ranked individual technologies until the integrated vertical slices have been tested.
