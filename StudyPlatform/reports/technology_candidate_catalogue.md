# Technology Candidate Catalogue

**Research snapshot:** 2026-12-31. This catalogue records candidates for further evaluation, not a technology winner.

## Programming languages

| Language | Role worth testing | Strengths relevant to this project | Main limitations / exclusion conditions |
|---|---|---|---|
| Dart | Flutter UI and application logic | One codebase with documented mobile, desktop and web deployment; expressive UI composition | Plugin maturity varies by platform; browser storage and desktop/mobile native integrations need real tests |
| Kotlin | Android/native UI, KMP shared domain and Compose Multiplatform | Shared domain/data code; native APIs; Compose stable on Android, iOS and desktop | Current Compose Multiplatform web target is Beta; build matrix relies on Gradle, Android SDK and Xcode |
| TypeScript / JavaScript | Web UI, React Native/Expo or Tauri frontend | Mature web ecosystem, browser runtime, broad developer tooling; can reuse frontend in packaged clients | RN desktop platforms are out-of-tree/partner-maintained; complex native media integration can diverge |
| Rust | Shared core, sync engine, parsers, media/format components, Tauri backend | Native code, memory safety, broad compiler target support, good candidate for deterministic core logic | Steeper development curve; native UI and six-platform application framework selection still required |
| C# | Avalonia/.NET MAUI app and shared services | Strong tooling, types, async support, broad desktop ecosystem | MAUI lacks Linux/browser target; Avalonia support levels vary by platform; mobile host toolchain constraints |
| C++ | Qt UI or performance-sensitive components | Mature native UI/tooling and performance control; Qt broad platform reach | Complexity, memory safety burden, build matrix and Qt licensing obligations require review |
| Swift | Native Apple adapters/UI | Best fit for Apple platform conventions and native APIs | Cannot serve Windows/Linux/Android/web as the primary language |
| Java | Android or JVM-side services/tools | Established ecosystem and Android support | Kotlin is the more suitable modern Android/KMP candidate; does not cover required six platforms by itself |
| Python | Research, migration tooling, backend/automation prototype | Fast iteration, data handling, testing and Anki ecosystem proximity | No compelling single production UI path for all six targets; packaging/runtime portability needs significant validation |
| Go | Sync/backend services, utilities | Simple deployment and strong server/CLI profile | Not a primary all-platform rich UI choice; adding it alongside another backend language may be redundant |

## Application framework candidates

### Finalist prototype candidates

**Flutter** — official docs list iOS, Android, web, Windows, macOS and Linux deployment. It is the clearest single-framework candidate to prototype first because the stated product target explicitly includes all six. Research evidence does not replace plugin-by-plugin and real-device tests.

**Kotlin Multiplatform + Compose Multiplatform** — KMP permits selective sharing of business logic and data models; Compose Multiplatform provides shared UI. The official compatibility page for Compose Multiplatform 1.13.0 lists Windows, macOS, Linux, Android and iOS, and browsers supporting WasmGC. The official FAQ marks web Beta while Android/iOS/desktop are Stable. Prototype web storage, deployment and stability before selection.

**TypeScript + Tauri 2 + Rust** — Tauri 2 targets Windows/macOS/Linux and Android/iOS, with a web frontend rendered by the platform WebView. The same frontend can also be deployed separately as a normal web app. Official plugins have individual support levels; mobile may require Kotlin/Swift plugin implementations, so the complete app dependency set must be audited.

**C# + Avalonia** — Avalonia lists Windows, macOS, Linux, iOS, Android and WebAssembly but explicitly assigns support tiers. It deserves a vertical slice because it can satisfy the six-platform list in principle; per-target tier and .NET version must be confirmed before commitment.

### Secondary / conditional candidates

**React Native + Expo** — strong Android/iOS/web candidate; React Native Windows is maintained as a separate partner platform with its own release requirements, while macOS is also an out-of-tree partner project. The combined platform ecosystem should be measured against the desire for one stable app architecture.

**Qt / C++** — a credible native desktop/mobile candidate and worth a targeted review if Flutter/KMP/Tauri fail demanding desktop/media requirements. Qt licensing is dual (commercial and open source) and must be assessed for intended distribution.

**.NET MAUI** — useful Android/iOS/macOS/Windows candidate, but its official supported-platform list does not include Linux or a general browser application target; therefore not suitable as the sole framework for all six requirements.

**Electron** — mature Windows/macOS/Linux desktop framework with a web frontend, but no native Android/iOS application target as the same framework; excluded as sole app framework, possible desktop comparison only if Tauri is unsuitable.

**SwiftUI** — strong Apple-only option; excluded as sole platform framework.

## Database candidates

| Candidate | Suitable role | Key trade-off | Initial position |
|---|---|---|---|
| SQLite | Per-device/local database | Embedded, transactional and simple; one writer at a time per database file; WAL is local-host only | Leading local-store candidate |
| SQLite with app-level repository/ORM layer | Shared persistence contract | Abstraction quality and migration tooling vary by language/framework | Evaluate in each finalist prototype |
| IndexedDB / OPFS / SQLite-WASM | Browser-local persistence | Browser quota, eviction, cross-browser APIs and persistence guarantees differ from native file storage | Mandatory web prototype concern |
| PostgreSQL | Hosted account/sync database | Client/server architecture and concurrency; operational hosting required | Leading cloud-side candidate if sync is enabled |
| Object storage | Media blobs in cloud | Requires metadata, authorization, hash and lifecycle management | Candidate for remote media only |
| Object databases / embedded alternatives | Local model persistence | May simplify object graphs but can complicate migrations, queries, interchange and portability | Keep as challenger only if prototype demonstrates clear benefit |

## Synchronisation candidates

1. **Application-level revision/change-journal protocol:** stable IDs, per-entity revisions, idempotency keys, durable outbox, tombstones, server checkpoints and explicit conflict records. Strong initial fit for preserving user content and attempt history.
2. **Operation-based sync:** transmit ordered domain operations; useful for append-only events and collaborative edits, but requires operation semantics/versioning.
3. **CRDTs:** potentially valuable for real-time collaborative text editing or highly concurrent shared fields; not automatically required for a personal spaced-repetition collection. Complexity must be justified.
4. **Database logical replication:** useful for database-to-database distribution/CDC, but not a complete mobile-client domain synchronisation policy. Application-level identity, authorization, media transfer and conflict semantics remain necessary.

## Scheduler candidates

- FSRS: investigate maintained implementations, version and licensing; Anki documents FSRS as an alternative to SM-2 and describes its memory-state concepts and desired retention control.
- SM-2 compatibility: preserve historical scheduler metadata where required for Anki migration; do not silently convert historical state without an explicit migration strategy.
- Alternative research scheduler: only prototype if it demonstrates a practical benefit and can be evaluated on the same historical review fixtures.

## Anki compatibility candidates

- Implement isolated package inspection and mapping with fixtures from real Anki exports.
- Inspect the current Anki open-source implementation and package specifications before deciding whether to reuse any code; licensing must be reviewed.
- The Anki manual distinguishes `.colpkg` full collection packages from `.apkg` deck packages; collection import may replace cards in the destination collection, so the product's import must never emulate destructive replacement without explicit workflow, backup and validation.

## Initial licence screen

Initial framework licence findings and implications are recorded in [`initial_licence_review.md`](initial_licence_review.md). This is not a complete dependency bill of materials; package-level licences must be generated from each locked prototype build.
