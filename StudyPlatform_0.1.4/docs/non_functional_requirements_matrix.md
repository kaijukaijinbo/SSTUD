# Non-Functional Requirements Matrix

| ID | Quality attribute | Requirement | Verification approach |
|---|---|---|---|
| NFR-001 | Reliability | No silent loss of notes, attempts, schedules or media | Fault injection, interrupted transactions, integrity audits |
| NFR-002 | Atomicity | Multi-record operations and migrations commit all-or-nothing | Database transaction tests and kill/restart tests |
| NFR-003 | Durability | Committed work survives process/OS interruption as supported by the storage layer | Crash simulation where practical; recovery tests |
| NFR-004 | Offline | Core learning loop has no network dependency | Disable networking during full study session |
| NFR-005 | Portability | Windows, macOS, Linux, Android, iOS and web are real targets | Native build and device/browser behaviour matrix |
| NFR-006 | Performance | UI remains responsive; long operations run off the rendering thread | Frame-time, responsiveness and cancellation tests |
| NFR-007 | Performance | Startup, idle/active memory, CPU, DB, media, sync and storage are measured | Repeatable benchmark harness; raw results retained |
| NFR-008 | Scalability | Large collection and media datasets remain searchable and maintainable | Synthetic and real anonymised stress fixtures |
| NFR-009 | Maintainability | Clear component boundaries; avoid monolithic source files | Module dependency review, complexity and coverage trends |
| NFR-010 | Extensibility | New activity type can be registered without rewriting the core | Contract conformance test with an independently implemented sample |
| NFR-011 | Data portability | Native backup is complete and restorable; Anki compatibility limitations documented | Clean restore and package round-trip test |
| NFR-012 | Synchronisation | Idempotent, interruption-safe and conflict-aware across devices | Two/three device simulation, network fault injection |
| NFR-013 | Security | No telemetry without opt-in; no secrets in logs; no unsafe imported code execution | Static review, secret scan, permission and extension tests |
| NFR-014 | Privacy | Collect minimum personal data; keep learning content local unless user enables sync/provider | Data-flow and privacy review |
| NFR-015 | Accessibility | Keyboard/touch, screen reader semantics, text scaling, contrast and reduced motion | Automated and manual platform checks |
| NFR-016 | Internationalisation | Unicode-safe content, dates/times and language-specific answer evaluation | Multilingual fixture suite |
| NFR-017 | Recoverability | Errors are surfaced and recovery procedures are repeatable | Backup corruption, interrupted upgrade and rollback tests |
| NFR-018 | Observability | Structured logs include timestamps, versions and sanitised diagnostic context | Log schema tests and failure-path verification |
| NFR-019 | Reproducibility | Setup/build/test steps are deterministic and version-bounded | Clean-environment replay |
| NFR-020 | Dependency health | Runtime/dev dependencies, licensing and native prerequisites documented | Dependency audit and license inventory |
| NFR-021 | Config safety | Defaults separate from user preferences; writes are atomic; migrations versioned | Malformed settings and interrupted-write tests |
| NFR-022 | Release integrity | Signed/verified artifacts when applicable; upgrades preserve user data | Clean install/upgrade/uninstall matrix |
| NFR-023 | Compatibility | Imported content preserves original source data even where visual template fidelity is unavailable | Migration reports and unsupported-feature audit |
| NFR-024 | Operational simplicity | Avoid unnecessary services, languages and manual setup | Build/install complexity tracked during prototypes |

| NFR-025 | Internationalisation | Every user-facing string is externalised; pluralisation and locale formatting are correct | Catalog completeness, fallback, plural, number/date/time and locale-switch tests |
| NFR-026 | Multilingual data | Language/script/region metadata is stored per field/activity using BCP 47 where appropriate | Round-trip, migration, backup and schema validation fixtures |
| NFR-027 | Directionality | RTL/LTR/auto direction works for isolated and mixed-direction content | Manual rendering, selection and accessibility tests on all supported UI platforms |
| NFR-028 | Unicode integrity | Original Unicode text is preserved; grapheme boundaries and canonical comparison are handled safely | UAX #15/#29 conformance fixtures and non-destructive comparison tests |
| NFR-029 | Input correctness | IME composition, clipboard, cursor movement and selection work with complex scripts | Native device/editor tests for Japanese, Chinese, Korean, Indic and RTL scripts |
| NFR-030 | Search quality | Search does not assume one tokenizer, collation or diacritic policy for every language | Per-language recall/precision corpus and documented analyzer coverage |
| NFR-031 | Typography | Font fallback and glyph coverage are verified for required scripts | Font inventory, missing-glyph checks and screenshot/manual UI tests |
| NFR-032 | Speech capability | TTS/ASR support is explicit per provider, language/locale and online/offline mode | Provider capability matrix and failure/offline tests |
| NFR-033 | UI localisation | Changing the UI locale never modifies learner-authored content | Before/after content hash and locale-switch regression tests |
| NFR-034 | Accessibility localisation | Screen-reader labels and announcements use the active UI locale and correct text direction | Platform screen-reader and accessibility-tree checks |
