# Initial Risk Register

| ID | Risk | Likelihood | Impact | Mitigation / required evidence | Status |
|---|---|---:|---:|---|---|
| R-001 | Premature framework selection creates expensive platform gaps | High | High | Keep selection provisional; build equivalent vertical slices and verify all six target families | Open |
| R-002 | Browser persistence and offline behaviour differ materially from native SQLite | High | High | Define persistence port; prototype IndexedDB/OPFS/WASM strategy; test quotas, eviction, export and recovery | Open |
| R-003 | Anki package format/version changes break import fidelity | Medium | High | Build versioned fixtures from real packages; inspect upstream implementation/licence; preserve unsupported source data | Open |
| R-004 | Import/export loses scheduling history, identifiers, media or template semantics | Medium | Critical | Isolated preflight, checksums, transaction, count/reference audits, restore and round-trip tests | Open |
| R-005 | Sync conflict policy silently overwrites user learning content | Medium | Critical | Per-entity revisions, immutable change journal, preserved conflicting versions, two-device tests | Open |
| R-006 | Incorrect activity scoring contaminates learning and scheduler state | Medium | Critical | Separate evaluator from scheduler; retain input/evaluation/rubric; test false positives and assisted responses | Open |
| R-007 | Scheduler implementation or upgrade shifts due dates unexpectedly | Medium | High | Use established FSRS implementation; version scheduler state; historical dataset migration tests | Open |
| R-008 | Framework plugin lacks equivalent audio/file/media support on mobile/web | High | High | Create capability matrix for each used plugin; native adapter fallback; prototype media workflows | Open |
| R-009 | Mobile background execution and OS lifecycle interrupt media/sync operations | High | Medium | Use resumable tasks, durable queues, explicit foreground/background semantics and device tests | Open |
| R-010 | Extension/template execution permits arbitrary code or collection exfiltration | Medium | Critical | Validated declarative format, capability permissions, isolation, resource limits and security tests | Open |
| R-011 | Cross-platform release cannot be built from one development host | High | Medium | Define CI runners/host matrix; document Xcode/Windows toolchain requirements; test platform pipelines | Open |
| R-012 | Polyglot architecture adds build and maintenance burden | Medium | High | Limit languages to measured advantages; compare single-language against hybrid prototypes | Open |
| R-013 | Licence obligations conflict with distribution model | Medium | High | Review framework, dependencies and Anki code/package implementation licences before reuse | Open |
| R-014 | Large collections, high media volume or search indexing degrades responsiveness | Medium | Medium | Large realistic fixtures, profiling, incremental indexes, media deduplication and pagination | Open |
| R-015 | Reports overstate progress or tests | Medium | High | Evidence labels in every report; preserve raw results, environment and reproducible commands | Controlled |
| R-016 | Cloud backend becomes a requirement for ordinary studying | Low | High | Keep local source of truth; remote services behind adapters; network-disabled acceptance tests | Controlled |

| R-017 | Unicode storage is mistaken for complete multilingual support | High | High | Separate UI/content/input/search/speech capability matrices; exercise script fixtures on target devices | Open |
| R-018 | Global normalization or diacritic stripping corrupts meaningful distinctions | Medium | Critical | Preserve source values; apply explicit derived comparison policy per language/activity; regression fixtures | Open |
| R-019 | RTL and mixed-direction fields render or edit incorrectly | High | High | Field-level direction metadata, bidi isolation and native RTL/IME screenshot/input testing | Open |
| R-020 | Search tokenizers fail on CJK/Thai/Indic or strip meaningful marks | High | High | Benchmark language-specific analyzers; do not assume default SQLite FTS tokenizer is sufficient | Open |
| R-021 | UI localisation remains incomplete or inaccessible | Medium | High | Externalized catalogs, translation completeness CI, plural/fallback/a11y checks | Open |
| R-022 | Speech providers have incomplete language/locale coverage or privacy/cost constraints | High | Medium | Provider-language capability matrix; optional adapters; offline fallback and disclosure | Open |
| R-023 | Browser candidate compiles but runtime/IndexedDB verification is blocked by the current Chromium environment | Medium | High | Re-run `?test=1` in current Chromium/Firefox/WebKit; capture output; validate transaction, quota and restore behaviour before treating the web slice as functional | Open |
