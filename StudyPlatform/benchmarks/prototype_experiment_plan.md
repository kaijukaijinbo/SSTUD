# Stage 02 Prototype Experiment Plan

**Status:** Planned; no prototype has been run.  
**Date created:** 2026-12-31

## 1. Question

Which candidate architecture can deliver the required learning vertical slice with the best overall combination of six-platform feasibility, data integrity, maintainability, offline capability, media support, responsiveness and reproducible delivery?

## 2. Candidates

- A: Flutter / Dart.
- B: Kotlin Multiplatform + Compose Multiplatform.
- C: TypeScript frontend + Tauri 2 + Rust domain/core.
- D: C# + Avalonia.
- Challenger only if needed: React Native/Expo and Qt.

## 3. Shared workload

Every prototype must implement the same workflow and schema semantics:

1. Start application and create/open a local profile.
2. Display a responsive collection/deck/note interface.
3. Persist one note containing custom fields and one learning objective.
4. Execute one flashcard activity and one single-answer MCQ.
5. Record the raw answer, result, evaluator identity, assistance flag and elapsed time.
6. Attach/play one local audio or image asset.
7. Export the fixture and re-import it into a clean profile.
8. Restart and verify note, attempt and media integrity.
9. Demonstrate offline operation.

This is a minimum representative slice, not the final feature catalogue.

## 4. Dataset

Use an identical deterministic fixture across candidates. Initial scale tiers:

- Small: 100 notes, 150 objectives, 250 activities, 500 attempts, 50 media objects.
- Medium: 10,000 notes, 15,000 objectives, 25,000 activities, 50,000 attempts, 2,000 media objects.
- Large: 100,000 notes, 150,000 objectives, 250,000 activities, 500,000 attempts, 10,000 media objects.

All values above are planned dataset sizes, not existing or measured results. The fixture generator must seed deterministic text/IDs and generate media test assets locally.

## 5. Metrics

| Category | Measurement | Required reporting |
|---|---|---|
| Startup | Cold launch and warm launch | Median, p95, run count |
| Memory | Idle, active study, post media load | Peak and steady-state RSS/working set |
| CPU | Idle and workload CPU | Average and peak over fixed window |
| UI | Interaction/frame responsiveness | Median/p95 event-to-paint or platform-equivalent |
| Database | Batch inserts, updates, lookups, transactions | Operations/sec, p50/p95 latency, errors |
| Search | Exact and full-text lookup | p50/p95 across identical query fixture |
| Media | First load, repeated load, playback start | Latency, failures, memory impact |
| Backup/import | Export, validation, clean-profile restore | Duration, output size, record and hash parity |
| Reliability | Interrupted import and forced restart | Recovery result; data loss/corruption count |
| Offline | Study with network disabled | All required local actions pass/fail |
| Build | Clean build and package | Time, package size, prerequisites and failure rate |
| Development | Prototype LOC, native adapters, dependency count | Recorded objectively; not treated as quality alone |
| Portability | Six target builds and smoke tests | Actual platform, OS/device and tested features |

## 6. Protocol

- Freeze the fixture generator and acceptance criteria before measuring.
- Build release-mode candidates for each comparable target.
- Record exact framework, compiler, runtime and dependency versions.
- Use the same hardware/OS for comparable native tests.
- Randomise run order where background load may bias measurements.
- Separate cold and warm start; perform warm-up runs for JIT runtimes.
- Run at least 10 measured repetitions for benchmark metrics where practical; report all raw observations and median/mean/standard deviation, not just best case.
- Re-run suspicious results; preserve failures.
- Do not compare debug build against release build.
- Measure functionality, plugin availability and packaging independently from raw performance.
- Do not award a winner if a hard target or data-integrity test fails.

## 7. Hard gates

A candidate cannot advance if it cannot demonstrate:

- A credible build/deployment path for all six target environments.
- Offline local content and attempt persistence.
- Transactionally safe import/export.
- Media playback/management on required platforms or a documented adapter path.
- A modular activity contract with tests.
- No loss of records during interrupted import/restore tests.

A Beta target is not an automatic rejection, but must be labelled and accompanied by a risk mitigation plan.

## 8. Current execution blocker

The current workspace has Node.js, Python, Java and Kotlin compiler available, but Flutter/Dart, Gradle, .NET and Rust/Cargo are absent from PATH. It runs Linux x86-64 and cannot substitute for a Mac/Xcode or Windows desktop build host. Therefore this plan is ready, but the framework prototypes are not claimed built or tested.

## 9. Results template

For every candidate, record:

- Source commit/version and dependencies.
- Build commands and environment.
- Test results and logs.
- Functional acceptance checklist.
- Raw benchmark series.
- Failures and workarounds.
- Platform coverage and unverified targets.
- Improvements and regression results.
- Decision: retain, improve or reject, with reasons.

## 10. Multilingual workload extension — 2026-12-31

The shared workload now includes the synthetic multilingual fixture at:

- `experiments/multilingual/fixtures/multilingual_notes.json`
- `experiments/browser_web_reference/fixtures/multilingual_notes.json`

It contains two synthetic notes with 34 explicitly tagged text nodes, 19 distinct language tags and 11 script families, including Latin languages, Japanese, Simplified/Traditional Chinese, Korean, Arabic, Hebrew, Cyrillic, Devanagari, Thai, Greek and supplementary-plane emoji.

The candidate workload must additionally verify:

1. Storage/retrieval preserves original text, tag spelling and direction metadata.
2. One note can contain multiple languages and mixed-script fields.
3. Language-tag matching is case-insensitive without mutating the stored tag.
4. Exact substring tests preserve meaningful diacritics and kana distinctions.
5. NFC/NFD derived comparison does not overwrite source values; NFKC is an explicit opt-in.
6. RTL text is associated with correct metadata and mixed-direction identifiers can be isolated.
7. UI language switching is tested independently from learning-content language.
8. Translation catalogues are complete for the strings included in the prototype.
9. Backup/restore preserves multilingual metadata and content hashes.
10. Input method, cursor/selection, shaping, accessibility and screen-reader checks are recorded separately from storage tests.

The current browser reference covers source code and pure-domain/catalogue tests only. Its browser/IndexedDB self-test is authored but unverified. Do not use its results as performance data or as evidence of working RTL/IME behaviour.

## 11. Test environment blocker log

The current Linux workspace has Node.js 22.16.0, npm 10.9.2 and TypeScript 5.8.3. Chromium 144.0.7559.96 is installed but failed to complete navigation when invoked headless and under Xvfb / a temporary D-Bus session. Captured stderr is stored in `reports/browser_chromium_xvfb_stderr.txt` and `reports/browser_chromium_dbus_stderr.txt`. Native Flutter, Gradle, .NET and Rust toolchains are not on PATH. This is an environment limitation, not evidence that any candidate is unsuitable.
