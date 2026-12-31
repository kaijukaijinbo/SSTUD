# Stage 00 — SSTUD Repository Audit and Multilingual Requirements Update

**Audit date:** 2026-12-31  
**Repository:** https://github.com/kaijukaijinbo/SSTUD  
**Audited baseline:** `main` at `87c615f0ee9c0fac0c8cf21c663f0fc5a60e11cc`  
**Working artifact:** `StudyPlatform_0.1.2.zip` (SHA-256 recorded below)  
**Status:** PARTIAL — repository metadata/tree and ZIP content verified; a local Git working-tree status could not be obtained because the runtime could not resolve `github.com` for `git clone`.

## 1. Executive summary

The prior handoff's main technical claims were rechecked against the supplied ZIP and GitHub repository metadata. The ZIP is a valid 24-file project payload, version `0.1.2`, and the original SQLite test suite reproduces 10 passing tests. The GitHub `main` branch points to the same project tree, with extra root-level items outside the project directory. Multilingual requirements were missing from the original product matrices and have now been added. The SQLite spike was extended with explicit language-tagged text fields, direction metadata, exact substring search, non-destructive comparison normalization and a schema migration/backfill test.

## 2. Repository and archive findings

| Item | Observed result | Evidence type |
|---|---|---|
| Repository | `kaijukaijinbo/SSTUD`, public, not archived | GitHub repository API |
| Default branch | `main` | GitHub repository API |
| Branch list | One branch, `main` | GitHub branches API |
| Branch protection | `main` reported unprotected | GitHub branches API |
| Baseline head | `87c615f0ee9c0fac0c8cf21c663f0fc5a60e11cc` | GitHub tree/branch API |
| Parent commit | `14be5c26b9047edd1324856e93a159e6d5726e2e` | GitHub commit API |
| Recent history | Three commits visible in the `per_page=20` commits response; upload/create messages, all dated 2026-12-31 | GitHub commits API |
| Project payload | 24 non-directory files, 7 explicit directory entries, 31 ZIP entries total | Local ZIP inspection |
| ZIP integrity | `ZipFile.testzip()` returned `None` | Automated archive check |
| ZIP size | 54,448 bytes | Local filesystem |
| ZIP SHA-256 | `cf9470dcc509fe2f67c8658bb366b2aa5922523a15d9277e10b8bfb6c20911f7` | Local checksum |
| Project version | `0.1.2` | `StudyPlatform/VERSION` |
| Extra repository root items | `1st` (one-byte blob) and `StudyPlatform_0.1.2.zip` (54,448-byte blob) sit beside `StudyPlatform/` | GitHub recursive tree |

The GitHub recursive tree lists the 24 files under `StudyPlatform/` corresponding to the ZIP payload. The root-level ZIP is a separately tracked copy. The one-byte `1st` file is not part of the project payload and has been left untouched.

### Git working-tree limitation

A local clone was attempted with:

```bash
git clone --no-tags https://github.com/kaijukaijinbo/SSTUD.git /mnt/data/SSTUD-git
```

It failed with `Could not resolve host: github.com` (exit 128). The GitHub API exposes committed refs and trees but not a local uncommitted working tree. Therefore this report does **not** claim that a local Git working tree is clean. The remote `main` ref was not modified during the audit.

## 3. Previous handoff claims verified

| Claim | Result | Evidence |
|---|---|---|
| Version 0.1.2 | Verified | `VERSION` contains `0.1.2` |
| Approximately 24 project files | Verified exactly: 24 non-directory ZIP members | ZIP inventory |
| SQLite reference persistence prototype exists | Verified | Source and test files inspected |
| Original test suite has 10 tests | Verified | Pytest collected/passed 10 tests before multilingual additions |
| Python 3.13.5 / Linux x86-64 | Verified | Current runtime |
| No complete GUI application | Verified in project inventory and README; no application framework project or UI entrypoint exists | File inventory/source inspection |
| Four finalists | Verified as a prior shortlist, not as a selected stack | Research/candidate catalogue |
| Stage 1 / Stage 2 incomplete | Verified | Reports explicitly mark framework prototypes and full comparisons outstanding |

The prior archived test output uses `unittest`; the present audit independently ran the original suite with `python -m pytest -q experiments/sqlite_reference/test_reference_store.py` and obtained 10 passed. The report's roughly 0.465-second historical runtime is not reused as a new measurement.

## 4. Environment recheck

- OS: Linux x86-64, kernel `6.18.64` in the container.
- Python: 3.13.5.
- pytest: 9.0.2.
- Node.js: 22.16.0.
- npm: available.
- Java: OpenJDK 21.0.12.1 (2026-08-18 build), verified with `java -version`.
- Node.js: 22.16.0; npm: 10.9.2.
- Kotlin compiler: `kotlinc` 1.9.0 (JRE 21), verified with `kotlinc -version`.
- Flutter/Dart, Gradle, .NET, Rust/Cargo: not found on PATH.
- Android SDK, Xcode, Visual Studio and native mobile host toolchains: not verified/available here.

## 5. Requirements gaps discovered

The earlier requirements/matrices had only a broad Unicode/i18n statement. They did not explicitly require UI localization distinct from multilingual content, multiple language tags within one note, BCP 47/script/region metadata, RTL fields, mixed-direction text, IME composition, font fallback, grapheme-safe editing, language-specific answer evaluation, search segmentation, accessibility localization or a provider/language matrix for speech. Those requirements are now explicit in `docs/product_requirements.md`, the functional and non-functional matrices, the platform matrix, the risk register and the multilingual test strategy.

## 6. Corrections and improvements made in this audit work

- Added FR-035 through FR-044 for UI localization, per-field language tags, Unicode, directionality, IME, search, answer evaluation, locale formatting, TTS/ASR capability and multilingual migration/sync.
- Added NFR-025 through NFR-034 for localization, Unicode integrity, input, search, typography, speech, non-mutating locale changes and accessibility localization.
- Added multilingual platform verification criteria and risks R-017 through R-022.
- Added a synthetic fixture set covering Latin languages, Japanese, Simplified/Traditional Chinese, Korean, Arabic, Hebrew, Cyrillic, Devanagari, Thai, Greek and emoji.
- Extended the experimental SQLite schema to version 2 with a derived `note_text_fields` table and indexes.
- Added exact language-filtered substring search; no automatic segmentation or diacritic stripping.
- Added a `normalise_for_comparison` helper which returns a derived normalization form without mutating the stored source.
- Added schema migration/backfill from v1 to v2.
- Preserved existing project source files, prior reports and the original `0.1.2` archive baseline.

## 7. Test results

Original suite, before multilingual changes:

```bash
python -m pytest -q experiments/sqlite_reference/test_reference_store.py
```

Result: **10 passed** under Python 3.13.5 / pytest 9.0.2 on Linux x86-64.

Updated combined suite:

```bash
python -m pytest -q experiments/sqlite_reference/test_reference_store.py experiments/multilingual/test_multilingual_reference.py
```

Result before final hardening: **10 passed** in the original suite, then **21 passed** after the first multilingual extension. Final combined regression run: **24 passed in 0.89 seconds**. This covers persistence and multilingual data-layer behaviour only.

## 8. Unverified areas

- Local Git working-tree status; clone blocked by DNS/network resolution.
- Whether all commits beyond the three returned by the GitHub API are included; the query returned three commits in the response.
- Remote CI state and exact release tags.
- Native framework builds, cross-platform GUI and actual user interaction.
- UI localization, font rendering, bidi layout, IME, clipboard, selection, grapheme handling and screen readers.
- Language-aware full-text search, collation and all answer-evaluation policies.
- TTS/ASR provider coverage.
- Browser storage quota/eviction and persistence.
- Sync, Anki package import/export and full media backup/restore.

## 9. Regression assessment

The original ten SQLite tests still pass after the schema extension. The existing v1 conceptual model is retained; the prototype now contains an explicit v1-to-v2 schema migration test. No production code or GUI existed to regress. The old `0.1.2` ZIP remains preserved as the audit baseline.

## 10. Decisions

- Keep final production framework selection deferred.
- Preserve the existing SQLite spike and extend it additively rather than replacing it.
- Treat language tags and direction as per-field metadata.
- Preserve source text; derived normalization is opt-in.
- Treat exact substring search as a prototype index, not universal multilingual search.
- Do not mark UI or platform multilingual compatibility verified from database tests.

## 11. Stage completion assessment

**Repository audit: PARTIAL.** The committed remote tree and ZIP baseline were verified, but uncommitted local Git status was not accessible.  
**Requirements reconstruction: COMPLETE for the current supplied requirements.** Multilingual acceptance requirements and matrices are now explicit.  
**Technology research: PARTIAL.** Current official documentation was refreshed, but equivalent finalist prototypes and integrated A/B tests remain outstanding.  
**Persistence spike: PARTIAL.** 21 data-layer tests pass; no UI, native framework, FTS language analyzer, production schema or sync protocol exists.

## 12. Next actions

1. Use the controlled working branch to preserve these audit and multilingual additions.
2. Screen the candidate build feasibility and i18n risks with equivalent, reproducible vertical slices.
3. Add a browser persistence prototype and language-aware search benchmarks only when the required runtime is available.
4. Continue Stage 2/3 with the same fixture corpus and explicit platform/toolchain gates.


## 13. Handoff follow-up — browser prototype and root test discovery

The follow-up handoff (`SSTUD — Master Autonomous Development Instructions`, received 2026-12-31) was applied to the supplied 0.1.2 archive and the named GitHub repository. The repository was rechecked: public repository metadata, `main` branch, three visible commits in the 20-entry query, and head `87c615f0ee9c0fac0c8cf21c663f0fc5a60e11cc`. The only branch returned is `main`; it is unprotected. The committed project folder contains the baseline files; the root-level `1st` file and archive remain untouched. No remote write was made.

The local working copy is based on the exact supplied ZIP plus additive changes. A local Git working tree status still cannot be reported because `git clone` failed DNS resolution. The deliverable archive and its SHA-256 manifest are the preserved reviewable snapshot; it is not represented as a Git commit.

### Test-discovery correction

A project-root pytest run initially failed collection because the multilingual test module could not import the sibling `reference_store` module by its top-level name. Both test modules now add the shared SQLite experiment directory to `sys.path`. The full project-root command then passed **24 tests**. This corrects a test harness/discovery defect; it does not change product runtime behaviour.

### Additional browser prototype audit

An isolated TypeScript/HTML/CSS browser reference was added under `experiments/browser_web_reference/`. Node.js/TypeScript is available in this environment, and the `npm test` command compiled the prototype and passed **11 domain/fixture/catalogue tests**. A local Python HTTP server returned HTTP 200 for the HTML page, compiled modules, CSS, English/Japanese/Arabic catalogues and multilingual fixture.

Chromium 144.0.7559.96 was present, but could not complete navigation when launched headless, under Xvfb, or under a temporary D-Bus session. It timed out before producing DOM output. Therefore this is not evidence that the browser GUI or IndexedDB works. Its authored `?test=1` test, storage transactions, actual RTL rendering, IME, accessibility and browser persistence remain unverified.

### Updated counts and stage state

- `VERSION`: 0.1.4.
- Project files (excluding ZIP directory entries): updated archive inventory is reported in the 0.1.4 manifest and final handoff.
- Python persistence/multilingual tests: 24 passed.
- Node.js domain/fixture/catalogue tests: 11 passed; TypeScript build succeeded.
- Static HTTP asset checks: 8 resources returned HTTP 200.
- Production framework selected: none.
- Native six-platform builds: not performed.

**Current assessment:** requirements reconstruction is complete for the supplied scope; the repository audit remains partial because a local Git working tree is inaccessible; Stage 1 remains partial; Stage 2 remains partial because the browser/IndexedDB runtime could not be launched; Stage 3 A/B selection has not begun.


## 14. Final verification correction — duplicate multilingual field identity

The browser-domain suite was extended with a collision test. Localized field IDs are derived from note ID, field path and lower-cased language tag; duplicate path/language combinations now fail before an indexed field can silently overwrite another. The final Node.js suite is therefore **12 passed**, not the earlier 11-test intermediate count.

The new root script `scripts/run_tests.sh` runs both test suites. Latest run: **24 Python tests passed in 0.79 seconds**, then **12 Node.js tests passed** and TypeScript compilation succeeded. These tests still do not execute DOM or IndexedDB.
