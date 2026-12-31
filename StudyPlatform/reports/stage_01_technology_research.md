# Stage 01 — Technology Landscape Research

**Research snapshot:** 2026-12-31  
**Status:** PARTIALLY COMPLETE — official documentation screening and shortlist completed; prototype validation, full dependency/licence audit and final selection remain outstanding.

## 1. Executive summary

Research confirms several materially viable architectures. Flutter is the clearest single-framework candidate for six target environments. Kotlin Multiplatform offers a strong shared-domain approach but Compose Multiplatform web is currently Beta. Tauri 2 combines a TypeScript frontend with a Rust application core and desktop/mobile shells, but each plugin has its own platform support declaration and mobile may require native Kotlin/Swift code. Avalonia lists all target categories but explicitly varies support by tier. React Native/Expo is strong for mobile/web but its Windows/macOS support is maintained through separate partner projects. .NET MAUI cannot alone satisfy Linux and browser requirements.

No measured performance result exists yet. The recommended action is to prototype Flutter, KMP/Compose, Tauri/Rust and Avalonia with identical learning workflows and data.

## 2. Stage objectives

- Screen relevant languages and application frameworks against the six-platform requirement.
- Review local/cloud database and synchronisation approaches.
- Review scheduling and Anki package compatibility.
- Identify exclusions and research gaps.
- Define an evidence-based prototype shortlist.

## 3. Methodology

This pass prioritised official framework documentation, current support pages, upstream Anki documentation/source, SQLite documentation, PostgreSQL documentation and maintained FSRS project information. Current docs were checked on 2026-12-31. Candidate status is based on published capability/support information, not hands-on compatibility tests.

The local execution environment was also inspected. It provides Python 3.13.5, Node.js 22.16.0, OpenJDK 21 and a Kotlin compiler. Flutter/Dart, Gradle, .NET SDK and Rust/Cargo were not found on PATH. Native Windows/macOS/Android toolchains were not verified; the current runtime is Linux x86-64.

## 4. Findings — programming languages and frameworks

### Dart / Flutter

Flutter's current official FAQ describes deployment to iOS, Android, web, macOS, Windows and Linux. Its supported-platform page provides OS/hardware-specific support categories. This is the strongest first candidate for a unified UI and app codebase. The research does not prove that every needed plugin or browser storage workflow works on each target; those must be tested.

### Kotlin / Kotlin Multiplatform / Compose Multiplatform

Kotlin Multiplatform allows selective sharing of business logic, data models and networking while retaining native APIs. Compose Multiplatform's 1.13.0 compatibility documentation lists Android, iOS, macOS, Windows, Linux and WebAssembly browser targets. The official FAQ currently calls Android/iOS/desktop Stable and the Wasm-based web target Beta. KMP/Compose therefore remains a finalist, but browser maturity is a hard prototype gate.

### TypeScript / JavaScript / Tauri 2

Tauri 2 builds desktop and mobile shells with a web frontend and Rust core. Its mobile plugin guide documents native Kotlin/Java and Swift implementations, while the feature catalogue exposes per-plugin platform support. This can support one frontend with native adapters and a standard web deployment, but plugin parity, mobile background execution, offline database choices and app-store packaging need validation. TypeScript/JavaScript is also viable through React Native/Expo; Expo documentation primarily identifies Android, iOS and web, with Windows/macOS managed by separate out-of-tree/partner projects in React Native's wider platform ecosystem.

### C# / .NET MAUI / Avalonia

.NET MAUI targets Android, iOS, macOS via Mac Catalyst and Windows; current Microsoft documentation describes a Mac requirement for iOS/macOS builds. It is excluded as a sole framework because Linux and a general browser app are missing. Avalonia's official page lists Windows, macOS, Linux, iOS, Android and WebAssembly, but support varies by tier. It remains a finalist challenger; exact current tier for each platform and mobile/web feature parity must be verified.

### C++ / Qt

Qt is a credible native UI candidate. It is dual-licensed under commercial and open-source terms, so the intended distribution and the exact obligations of the selected Qt modules must be reviewed. Qt remains a conditional challenger because implementation and packaging complexity must demonstrate benefit over Flutter or the other finalists.

### Swift, Java, Python and Go

Swift/SwiftUI is a strong native Apple UI choice, but not a whole-product stack for six platforms. Java remains relevant for JVM/Android integration but Kotlin is the stronger KMP candidate. Python is valuable for research, migration tooling and test automation but is not shortlisted as the primary six-platform UI framework. Go is appropriate for backend/CLI components but not the primary rich cross-platform UI. Rust is a strong Tauri/backend/core candidate rather than a complete six-platform UI toolkit on its own.

## 5. Database research

### Local persistence

SQLite is a leading local store candidate. Official SQLite material describes it as a good fit for individual applications and device-local data, including application file formats. It provides ACID transactions. WAL permits readers while a writer is active, but all database processes must reside on the same host and SQLite still serializes writers to one at a time. Foreign-key enforcement must be enabled on every connection; it is not enabled by default. FTS5 provides full-text indexing.

### Browser persistence

The web build cannot assume that a native filesystem-backed SQLite database behaves identically in every browser. IndexedDB, OPFS and/or SQLite compiled to WebAssembly need to be compared for transaction semantics, durability, quota/eviction, migrations, performance and backup/export. This is a major risk for Flutter, Compose web and Tauri's separate browser deployment.

### Cloud persistence

PostgreSQL is the leading relational backend candidate for accounts and synchronisation. Its logical replication is database-level publish/subscribe change replication, not a full end-user sync protocol. The product still needs domain identity, auth, per-device checkpoints, operation idempotency, media transfer and explicit conflict policies.

## 6. Synchronisation research

Initial preferred experiment: a durable app-level change journal with stable entity IDs, revisions, per-device sequence/checkpoints, idempotency keys, outbox/inbox, tombstones and explicit conflict records. For content conflicts, preserve both versions or merge field-wise only when semantics are known. Study attempts should be append-oriented and de-duplicated by stable event IDs. Media should use content hashes and resumable object transfer.

CRDTs should not be applied indiscriminately to all learning records. They may be justified for collaborative rich-text editing, but ordinary personal note and review data may be handled with versioned operations and visible conflict resolution more simply.

## 7. Scheduler research

Anki's current documentation describes FSRS alongside the legacy SM-2 option and explains memory stability, difficulty, retrievability and desired retention. A maintained Rust FSRS implementation provides scheduler/optimizer capabilities and BSD-3-Clause licensing according to its repository metadata. The application should put scheduling behind an interface and evaluate FSRS against historical data. It must not equate an assisted MCQ guess with independent typed recall; scheduling evidence is skill-specific and activity-specific.

## 8. Anki compatibility research

The Anki manual distinguishes deck packages (`.apkg`) from collection packages (`.colpkg`) and describes notes, cards, note types, media and scheduling export options. Full collection package import can replace existing cards in Anki. StudyPlatform's migration must be safer: inspect in isolation, validate package/database/media/reference integrity, map records, commit transactionally and report unsupported structures. Current upstream Anki exposes import/export APIs in its Python package, but code reuse requires explicit licence and version review before adoption.

## 9. Candidate comparison and exclusions

The comparison matrix is in `reports/technology_comparison_matrices.md`. Four candidates advance to prototypes: Flutter, KMP/Compose, Tauri/Rust and Avalonia. React Native/Expo and Qt remain secondary challengers if a finalist reveals a weakness. .NET MAUI, Electron, SwiftUI, Java, Python and Go are excluded as sole six-platform frameworks for the reasons recorded in `reports/technology_candidate_catalogue.md`; they remain useful for selected adapters/tooling/services.

## 10. Initial licence screening

The initial screen identifies Flutter framework BSD-3-Clause licensing (with engine/packages requiring separate notices), Compose Multiplatform Apache-2.0, Tauri MIT/Apache-2.0 metadata, Avalonia MIT, Qt dual open-source/commercial terms, SQLite core public domain, Anki application source AGPL-3.0-or-later, and FSRS Rust BSD-3-Clause metadata. This is not a complete dependency inventory. See `reports/initial_licence_review.md`. In particular, no Anki application source has been copied; package data compatibility and code reuse remain separate issues.

## 11. Experimental results

No controlled application benchmark has been run. No framework prototype has yet executed the full vertical slice. The only measured environment information is tool availability/version output recorded above. Official platform support statements are research findings, not runtime test results.

## 12. Problems and limitations discovered

- Flutter SDK, Dart SDK, Gradle, .NET and Rust toolchains are not present in this workspace.
- iOS builds require an Apple/Xcode environment; Windows-native builds require Windows tooling. Linux cannot perform all final native validation.
- KMP web maturity is lower than its Android/iOS/desktop targets according to current official docs.
- Tauri plugin support is not uniform; each required plugin must be audited individually.
- Avalonia support tiers vary; a platform list alone does not prove feature parity.
- Browser persistence and audio/media support may force platform-specific implementations even where UI code is shared.

## 13. Corrections and improvements

A premature single-stack recommendation was avoided. The candidate set is now narrowed to four finalist vertical slices, with secondary challengers retained. The database and sync concerns are evaluated separately rather than treating a backend database as an automatic synchronisation solution.

## 14. Regression assessment

No application source exists in the supplied workspace, so no product regression can be assessed. No existing user files or collections were modified.

## 15. Unverified areas

- Runtime performance, cold start, memory, CPU and binary footprint.
- Real desktop and mobile rendering performance.
- Web offline persistence, quota handling and data export parity.
- Audio/speech APIs, media handling and background execution per platform.
- Cross-platform package size and installer/update complexity.
- Current exact Qt licensing applicability and any Anki code reuse obligations.
- Real package migration fidelity with complex templates and review histories.
- Sync protocol correctness under concurrent multi-device edits.

## 16. Decisions made

- Advance Flutter, Kotlin Multiplatform/Compose, Tauri/Rust and Avalonia to equivalent prototypes.
- Keep React Native/Expo and Qt as challengers.
- Treat SQLite as the leading native local store candidate and PostgreSQL as the leading hosted relational candidate, both provisional.
- Test IndexedDB/OPFS/WASM persistence independently for browser builds.
- Prototype an application-level change journal; do not use raw database file copy or PostgreSQL logical replication as the product sync protocol.
- Keep FSRS behind a scheduler adapter and validate scheduling effects on historical fixtures.

## 17. Stage completion assessment

**Stage 1: PARTIALLY COMPLETE.** The current candidate catalogue, platform screen, initial database/sync/scheduler research and shortlist exist. Full licensing/dependency audit, integrated prototypes and measured comparisons are not complete. Stage 1 is not marked fully complete because its technology suitability must be validated experimentally.

## 18. Next stage

Stage 2: prepare isolated, equivalent prototype projects for the finalists. Each must implement launch, responsive interface, local persistence, one note/objective, flashcard, MCQ, media, attempt recording and export/import. Use the same data model and workload; preserve source and reproducible setup instructions. Then Stage 3 can compare them with predeclared metrics.

## Research references

- [Flutter licensing FAQ](https://docs.flutter.dev/resources/faq) — BSD-3-Clause framework licensing and per-package licence notice.
- [Anki LICENSE](https://github.com/ankitects/anki/blob/main/LICENSE) — AGPL-3.0-or-later application source.
- [SQLite copyright](https://www.sqlite.org/copyright.html) — public-domain core.
- [Avalonia licence](https://github.com/AvaloniaUI/Avalonia/blob/main/licence.md) — MIT.
- [Tauri SPDX metadata](https://github.com/tauri-apps/tauri/blob/dev/LICENSE.spdx) — MIT/Apache-2.0 declaration.
- [Compose Multiplatform licence](https://github.com/JetBrains/compose-multiplatform/blob/master/LICENSE.txt) — Apache-2.0.
- [Flutter FAQ](https://docs.flutter.dev/resources/faq) — platform list and framework overview.
- [Flutter supported platforms](https://docs.flutter.dev/reference/supported-platforms) — supported OS and architectures.
- [Flutter architecture overview](https://docs.flutter.dev/resources/architectural-overview) — cross-platform UI and compilation model.
- [Kotlin Multiplatform](https://kotlinlang.org/multiplatform/) — shared code and platform approach.
- [Compose Multiplatform compatibility](https://kotlinlang.org/docs/multiplatform/compose-compatibility-and-versioning.html) — current 1.13.0 target versions.
- [Compose Multiplatform FAQ](https://kotlinlang.org/docs/multiplatform/faq.html) — stable desktop/mobile vs Beta web status.
- [Tauri 2](https://tauri.app/) — desktop and mobile application model.
- [Tauri mobile plugin development](https://v2.tauri.app/develop/plugins/develop-mobile/) — Kotlin/Swift native plugin bridge.
- [Tauri feature/platform support table](https://v2.tauri.app/plugin/) — per-plugin support differences.
- [React Native out-of-tree platforms](https://reactnative.dev/docs/out-of-tree-platforms) — partner/community platform distinction.
- [React Native Windows support policy](https://microsoft.github.io/react-native-windows/support/) — version-specific lifecycle.
- [.NET MAUI supported platforms](https://learn.microsoft.com/en-us/dotnet/maui/supported-platforms) — official platform and OS support.
- [Avalonia supported platforms](https://docs.avaloniaui.net/docs/supported-platforms) — target tiers and .NET version requirements.
- [Qt FAQ](https://www.qt.io/faq) — open/commercial licensing model.
- [SQLite appropriate uses](https://www.sqlite.org/whentouse.html) — local vs client/server database selection.
- [SQLite transactions](https://www.sqlite.org/transactional.html) — ACID guarantees.
- [SQLite WAL](https://www.sqlite.org/wal.html) — concurrency and same-host constraint.
- [SQLite foreign keys](https://www.sqlite.org/foreignkeys.html) — connection-level enablement.
- [SQLite FTS5](https://www.sqlite.org/fts5.html) — full-text indexing.
- [PostgreSQL logical replication](https://www.postgresql.org/docs/current/logical-replication.html) — database-level replication semantics.
- [PostgreSQL concurrency control](https://www.postgresql.org/docs/current/mvcc.html) — MVCC and transaction concurrency.
- [Anki manual: exporting](https://docs.ankiweb.net/exporting.html) — `.apkg` / `.colpkg`, media and scheduling semantics.
- [Anki Python module](https://github.com/ankitects/anki/blob/main/docs-site/addons/the-anki-module.mdx) — current package import/export APIs.
- [Anki FSRS docs](https://docs.ankiweb.net/deck-options.html#fsrs) — FSRS settings and client compatibility.
- [FSRS Rust implementation](https://github.com/open-spaced-repetition/fsrs-rs) — implementation, scheduler and optimiser.
