# SSTUD — StudyPlatform

**Project:** SSTUD (project directory: `StudyPlatform`)  
**Project version:** 0.1.4 (authoritative version in `VERSION`; requirements/research milestone, not an application release)  
**Project status:** Repository audit and multilingual requirements updated; Stage 1 research partial; Stage 2 multilingual persistence and browser-web reference prototypes partial; no production technology selected.

## Purpose

StudyPlatform is intended to become an extensible learning and assessment platform that can replace Anki while supporting substantially more learning and assessment methods. Its core model separates learning content, learning objectives, activities, attempts, skill evidence and scheduling.

The project is designed around six target environments: Windows, macOS, Linux, Android, iOS and web browsers. Studying and recording attempts must work offline. Multi-device synchronisation is a separate protocol and service, not shared-file copying.

## Current milestone

The current repository remains a requirements, research and experimental-prototype milestone, not a production application. Version 0.1.4 adds the multilingual SQLite persistence extension and an experimental TypeScript browser vertical slice. The browser source compiles and domain/catalogue tests pass, but Chromium could not be launched here; IndexedDB and rendered UI behaviour remain unverified. No production stack is selected.

See:

- [`docs/product_requirements.md`](docs/product_requirements.md)
- [`docs/multilingual_test_strategy.md`](docs/multilingual_test_strategy.md)
- [`reports/stage_00_repository_audit.md`](reports/stage_00_repository_audit.md)
- [`reports/stage_02_multilingual_persistence_extension.md`](reports/stage_02_multilingual_persistence_extension.md)
- [`reports/stage_02_browser_web_prototype_report.md`](reports/stage_02_browser_web_prototype_report.md)
- [`experiments/browser_web_reference/README.md`](experiments/browser_web_reference/README.md)
- [`reports/decisions/ADR-0002-multilingual-source-and-index.md`](reports/decisions/ADR-0002-multilingual-source-and-index.md)
- [`reports/decisions/ADR-0003-browser-reference-storage-boundary.md`](reports/decisions/ADR-0003-browser-reference-storage-boundary.md)
- [`docs/functional_requirements_matrix.md`](docs/functional_requirements_matrix.md)
- [`docs/non_functional_requirements_matrix.md`](docs/non_functional_requirements_matrix.md)
- [`docs/platform_compatibility_matrix.md`](docs/platform_compatibility_matrix.md)
- [`docs/feature_dependency_map.md`](docs/feature_dependency_map.md)
- [`reports/stage_00_requirements_report.md`](reports/stage_00_requirements_report.md)
- [`reports/stage_01_technology_research.md`](reports/stage_01_technology_research.md)
- [`reports/technology_candidate_catalogue.md`](reports/technology_candidate_catalogue.md)
- [`reports/technology_comparison_matrices.md`](reports/technology_comparison_matrices.md)
- [`reports/risk_register.md`](reports/risk_register.md)
- [`benchmarks/prototype_experiment_plan.md`](benchmarks/prototype_experiment_plan.md)
- [`experiments/sqlite_reference/README.md`](experiments/sqlite_reference/README.md)
- [`reports/stage_02_reference_data_spike.md`](reports/stage_02_reference_data_spike.md)
- [`reports/stage_02_test_output.txt`](reports/stage_02_test_output.txt)

## Current technical position

The first shortlist for actual vertical-slice prototypes is:

1. **Flutter / Dart** — broad single-codebase deployment coverage across desktop, mobile and web.
2. **Kotlin Multiplatform / Compose Multiplatform** — attractive shared business logic and native platform access; web UI maturity is a key test risk because official documentation currently labels it Beta.
3. **TypeScript + Tauri 2 + Rust core** — shared web frontend and Rust domain core across packaged desktop/mobile clients, with platform-plugin coverage and mobile ergonomics requiring validation.
4. **C# + Avalonia** — broad target list, but platform support levels vary and require per-target verification.

This is a **prototype shortlist**, not a final ranking. No finalist has completed the full equivalent Stage 2 workload; one browser-only reference slice now compiles and passes pure-domain/catalogue tests, but its runtime remains unverified.

## Environment available for this initial investigation

Observed in the current Linux x86-64 workspace on 2026-12-31:

| Tool | Observed state |
|---|---|
| Python | 3.13.5 available |
| Node.js | 22.16.0 available |
| npm | 10.9.2 available |
| Java | OpenJDK 21.0.12.1 available |
| Kotlin compiler | `kotlinc` 1.9.0 available |
| Flutter / Dart SDK | Not found on PATH |
| Gradle | Not found on PATH |
| .NET SDK | Not found on PATH |
| Rust / Cargo | Not found on PATH |
| Android SDK / Xcode / Visual Studio | Not verified as installed; this Linux workspace cannot replace the required native host toolchains |

This limits which production framework prototypes can be built and cross-compiled in this environment. It does not establish that a framework is unsuitable.

## Installation and running

There is no verified end-user application in this milestone. An experimental browser UI source and compiled TypeScript output are present under `experiments/browser_web_reference/`; its browser runtime and IndexedDB behaviour have not been verified because Chromium did not start in the development container. The SQLite persistence tests and browser-domain/catalogue tests can be run independently as documented below.

## Experimental browser prototype

From `experiments/browser_web_reference/`, run `npm install` then `npm test`; serve the folder with `python -m http.server 8765 --bind 127.0.0.1` and open `http://127.0.0.1:8765/`. Add `?test=1` to request the authored browser self-test. That self-test has not yet been executed successfully in this environment. See the prototype README and `reports/stage_02_browser_web_prototype_report.md` for precise boundaries.

## Planned data locations

The final application will use platform-appropriate application-data directories, not the process working directory. Exact paths will be selected and tested in the platform-adapter stage. The design target is a local database plus a managed media directory, with an explicit backup/restore operation.

## Backup, migration and synchronisation

The product requirements mandate transactional import, validation before commit, backup restoration tests, an idempotent sync protocol, conflict detection and preservation of conflicting versions. Anki `.apkg` and `.colpkg` support is a major subsystem. None of these product capabilities is claimed implemented in this milestone.

## Multilingual status

Multilingual support is a first-class product requirement. The current persistence experiment stores field-level `lang` and `direction` metadata and indexes explicitly localized text fields for exact substring lookup. Its fixtures cover Latin (en/de/fr/es/pt/vi), Japanese, Simplified/Traditional Chinese, Korean, Arabic, Hebrew, Russian/Ukrainian, Hindi/Marathi Devanagari, Thai, Greek and emoji. Database round trips are tested; UI rendering, IME, RTL layout, font fallback, screen readers, language-aware full-text search and speech-provider coverage are **not** verified.

## Testing

Install the Python test dependency with `python -m pip install -r requirements-dev.txt` and the browser prototype dependency with `npm install` from `experiments/browser_web_reference/`. Then run both automated suites from the project root:

```bash
bash scripts/run_tests.sh
```

The script runs the Python persistence/multilingual suite and then the browser prototype's TypeScript build plus Node.js domain/catalogue tests. The latter does not launch a browser or exercise IndexedDB.

The combined data-layer suite contains 24 tests and passed under Python 3.13.5 / pytest 9.0.2 on Linux x86-64 (latest run: 0.79 seconds). The browser prototype has 12 Node.js domain/fixture/catalogue tests and passed under Node.js 22.16.0 / TypeScript 5.8.3. Its TypeScript build succeeded. These 12 tests do not execute browser DOM or IndexedDB; browser runtime remains unverified. Other finalist vertical slices and Stage 3 comparative experiments remain outstanding.

## Project structure

```text
StudyPlatform/
  docs/                 Requirements, multilingual strategy and compatibility matrices
  reports/              Stage reports, raw test output, research and risk records
    decisions/           Architecture decision records
  experiments/          Isolated persistence and browser prototypes
  benchmarks/           Controlled experiment plans and later raw results
  scripts/              Reproducible test runner
  README.md
  CHANGELOG.md
  VERSION
  updates.log
  MANIFEST.sha256
```

## Troubleshooting

If opening this deliverable, start with `reports/stage_00_requirements_report.md` and then `reports/stage_01_technology_research.md`. Do not treat the prototype shortlist as a selected stack.

## Extension development

Extension architecture is a later milestone. The requirement is a validated declarative activity/template format with explicit permissions, resource limits, versioning and failure isolation. Arbitrary imported code must not execute with unrestricted collection access.

## Two-minute manual verification checklist

1. Open `README.md` and confirm the current audit, multilingual scope and stage status.
2. Open `docs/functional_requirements_matrix.md` and check requirements have stable IDs.
3. Open `docs/platform_compatibility_matrix.md` and confirm untested targets are not marked verified.
4. Open `reports/technology_comparison_matrices.md` and confirm there is no final technology winner.
5. Run `bash scripts/run_tests.sh` (24 Python tests and 12 Node.js domain/catalogue tests); do not treat these as a browser UI test.
