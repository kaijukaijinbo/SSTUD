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
