# StudyPlatform

**Working project name:** StudyPlatform  
**Project version:** 0.1.2 (authoritative version in `VERSION`; requirements/research milestone, not an application release)  
**Project status:** Stage 0 complete; Stage 1 research partially complete; Stage 2 persistence spike partially complete; no production technology selected.

## Purpose

StudyPlatform is intended to become an extensible learning and assessment platform that can replace Anki while supporting substantially more learning and assessment methods. Its core model separates learning content, learning objectives, activities, attempts, skill evidence and scheduling.

The project is designed around six target environments: Windows, macOS, Linux, Android, iOS and web browsers. Studying and recording attempts must work offline. Multi-device synchronisation is a separate protocol and service, not shared-file copying.

## Current milestone

This initial deliverable reconstructs the requirements and conducts the first technology-landscape investigation. It deliberately does **not** select a final application stack: the specification requires functional prototypes and comparative testing before that decision.

See:

- [`docs/product_requirements.md`](docs/product_requirements.md)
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

This is a **prototype shortlist**, not a final ranking. No performance comparison or end-to-end prototype has yet been completed.

## Environment available for this initial investigation

Observed in the current Linux x86-64 workspace on 2026-12-31:

| Tool | Observed state |
|---|---|
| Python | 3.13.5 available |
| Node.js | 22.16.0 available |
| Java | OpenJDK 21 available |
| Kotlin compiler | `kotlinc` available |
| Flutter / Dart SDK | Not found on PATH |
| Gradle | Not found on PATH |
| .NET SDK | Not found on PATH |
| Rust / Cargo | Not found on PATH |
| Android SDK / Xcode / Visual Studio | Not verified as installed; this Linux workspace cannot replace the required native host toolchains |

This limits which production framework prototypes can be built and cross-compiled in this environment. It does not establish that a framework is unsuitable.

## Installation and running

There is no runnable end-user GUI application in this milestone. The SQLite spike can be exercised with its documented unittest command. No install command is published until the Stage 2 prototypes establish the final toolchain and reproducible prerequisites.

## Planned data locations

The final application will use platform-appropriate application-data directories, not the process working directory. Exact paths will be selected and tested in the platform-adapter stage. The design target is a local database plus a managed media directory, with an explicit backup/restore operation.

## Backup, migration and synchronisation

The product requirements mandate transactional import, validation before commit, backup restoration tests, an idempotent sync protocol, conflict detection and preservation of conflicting versions. Anki `.apkg` and `.colpkg` support is a major subsystem. None of these product capabilities is claimed implemented in this milestone.

## Testing

The isolated SQLite reference persistence spike has 10 passing unit/integration tests on the current Python runtime. It does not include a UI or framework implementation. Full Stage 2 finalist prototypes remain outstanding. Stage 3 will compare equivalent workloads and retain raw results for both successful and unsuccessful candidates.

## Project structure

```text
StudyPlatform/
  docs/                 Requirements and architecture-facing specifications
  reports/              Stage reports, research and risk records
    decisions/           Architecture decision records
  benchmarks/            Controlled experiment plans and later raw results
  README.md
  CHANGELOG.md
  updates.log
```

## Troubleshooting

If opening this deliverable, start with `reports/stage_00_requirements_report.md` and then `reports/stage_01_technology_research.md`. Do not treat the prototype shortlist as a selected stack.

## Extension development

Extension architecture is a later milestone. The requirement is a validated declarative activity/template format with explicit permissions, resource limits, versioning and failure isolation. Arbitrary imported code must not execute with unrestricted collection access.

## Two-minute manual verification checklist

1. Open `README.md` and confirm project status says Stage 0 complete and Stage 1 partial.
2. Open `docs/functional_requirements_matrix.md` and check requirements have stable IDs.
3. Open `docs/platform_compatibility_matrix.md` and confirm untested targets are not marked verified.
4. Open `reports/technology_comparison_matrices.md` and confirm there is no final technology winner.
5. Open `benchmarks/prototype_experiment_plan.md` and verify the next stage specifies equivalent vertical slices and reproducible tests.
