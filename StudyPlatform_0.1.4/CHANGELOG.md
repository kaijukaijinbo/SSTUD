# Changelog

All notable project changes are recorded here. Development activity is also recorded in the append-only `updates.log`.

## [0.1.0] - 2026-12-31

### Added
- Reconstructed product scope, functional requirements and non-functional requirements from the master specification.
- Added platform matrix, dependency map, initial risk register and milestone plan.
- Added first-pass research of application frameworks, programming languages, local/cloud data stores, synchronisation, scheduling and Anki compatibility.
- Added controlled prototype experiment plan.

### Notes
- This is a requirements/research milestone, not an application release.
- No production stack has been selected and no end-user feature is claimed implemented.

## [0.1.1] - 2026-12-31

### Added
- Added a framework-neutral SQLite persistence spike and nine passing tests.
- Added an initial framework/data-library licence screening note.

### Notes
- The reference spike is experimental and does not select SQLite as the final store.
- Stage 1 remains partial; full finalist prototypes and platform validation are outstanding.

## [0.1.2] - 2026-12-31

### Changed
- Strengthened the reference schema so attempt skill keys must match the referenced learning objective.

### Tests
- Expanded the reference persistence suite to 10 tests; all pass.

## [0.1.3] - 2026-12-31

### Added
- Audited the supplied 0.1.2 ZIP and current SSTUD GitHub tree; recorded repository access limitations.
- Added multilingual product requirements, functional and non-functional requirements, platform tests and risks.
- Added synthetic multilingual script-family fixtures and test strategy.
- Added language-tagged text-field indexing, exact language-filtered substring search and non-destructive Unicode comparison to the SQLite reference spike.
- Added schema v1-to-v2 migration/backfill and ADR-0002.
- Added case-insensitive BCP 47 language-tag filtering while preserving original tag spelling; verified no inferred language for untagged content, and accepted private-use tag syntax.

### Tests
- Combined persistence and multilingual data-layer suite: 24 passed in 0.89 seconds under Python 3.13.5 / pytest 9.0.2 on Linux x86-64.

### Limitations
- No UI, framework finalist prototype, native platform build, IME, RTL rendering, grapheme editing, localization completeness or speech provider is verified.

## [0.1.4] - 2026-12-31

### Added
- Added an isolated TypeScript browser vertical slice with English/Japanese/Arabic UI catalogs, multilingual field rendering source, flashcard and MCQ activities, IndexedDB persistence source, attempt records, exact language-filtered substring search and JSON backup/restore.
- Added an authored browser self-test route and 12 Node.js domain/fixture/catalogue tests, including duplicate path/language collision rejection.
- Updated localized activity counts and loading text when switching UI languages.
- Added a stage report distinguishing compiled/tested domain logic from browser and IndexedDB behaviour that remains unverified.

### Changed
- Added a root-level `scripts/run_tests.sh` test runner and ignored local `node_modules/`.
- Rejected duplicate localized field path/language combinations before indexing.
- Aligned flashcard meaning-recall and MCQ meaning-recognition objective/skill identifiers.
- Made browser backup export use one read transaction and validate backup record IDs/idempotency keys before restore.
- Fixed test import paths so the complete Python suite can be run from the project root.

### Tests
- Python persistence + multilingual data layer: 24 passed.
- TypeScript build and Node.js domain/catalogue tests: 12 passed.
- Static prototype assets served over HTTP: HTTP 200.

### Limitations
- Chromium failed to launch in this container; the browser UI self-test, IndexedDB runtime, RTL rendering, IME, accessibility and native platform behaviour remain unverified. No production stack selected.
