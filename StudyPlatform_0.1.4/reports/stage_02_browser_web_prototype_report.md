# Stage 02 — Browser Web Reference Prototype

**Date:** 2026-12-31  
**Project version:** SSTUD 0.1.4  
**Prototype:** `experiments/browser_web_reference/`  
**Status:** PARTIAL — TypeScript build and pure-domain/catalogue tests pass; browser runtime and IndexedDB behaviour could not be exercised in this environment.

## 1. Executive summary

A small browser-based vertical slice was added as an additional technology experiment. It reuses the existing multilingual fixture and demonstrates in source how one note can feed separate meaning-recall and meaning-recognition activities. It includes a TypeScript browser frontend, externalized English/Japanese/Arabic UI catalogues, field-level language/direction metadata, IndexedDB persistence, exact substring filtering, attempt records and JSON backup/restore.

This is not a full Tauri application, not a Rust-core integration and not evidence that TypeScript/Tauri is the production stack. The browser executable could not be launched in the current Linux container. Therefore IndexedDB operations and actual rendered UI behaviour remain unverified, despite the prototype code compiling.

## 2. Stage objectives addressed

- Build an additional limited representative UI candidate using available TypeScript/Node tooling.
- Exercise content-first note reuse across distinct activities.
- Include multilingual fixture data, field-level direction, a mixed-direction identifier and separate UI catalogues.
- Provide a browser-local persistence and backup/restore design for further runtime tests.
- Preserve a clear boundary between source-code implementation, pure-domain tests and unverified browser behaviour.

## 3. Methodology and environment

| Item | Observed environment |
|---|---|
| OS | Linux x86-64, kernel 6.18.64 |
| Node.js | v22.16.0 |
| npm | 10.9.2 |
| TypeScript compiler | 5.8.3 (available globally; also pinned as a project devDependency) |
| Browser binary | Chromium 144.0.7559.96 at `/usr/bin/chromium` |
| Python | 3.13.5 |
| Pytest | 9.0.2 |

The prototype was compiled with the project `tsconfig.json`. Node.js tests execute extracted domain logic and validate the multilingual fixture and catalogues. A static HTTP server probe checked that the HTML, compiled JavaScript, CSS, locale resources and JSON fixture can be served from the prototype directory.

A real browser launch was attempted in headless mode, under `xvfb-run`, and with a temporary D-Bus session. Each Chromium attempt failed to complete before the imposed timeout; stderr included missing D-Bus service/socket messages and GPU-process termination. No browser DOM, screenshot, IndexedDB operation or browser self-test result is claimed.

## 4. Work completed

### 4.1 Interface and activity vertical slice

- Added a responsive HTML/CSS page with source-content, practice, media-metadata and backup/restore sections.
- Added a flashcard-style meaning-recall action and a distinct MCQ meaning-recognition action.
- Kept activity objectives distinct: meaning recall and meaning recognition have separate objective IDs and skill keys. The MCQ is recorded as assisted recognition rather than unaided recall.
- Added locale switching for English, Japanese and Arabic.
- Added root `lang`/`dir` updates, per-field `lang`/`dir`, and a `<bdi dir="ltr">` example for a Latin identifier embedded in Arabic text.

### 4.2 Persistence and backup source

- Added IndexedDB stores for notes, objectives, activities, attempts, media metadata, indexed text fields and settings.
- Added a unique attempt idempotency-key index.
- Added one-transaction backup export across all stores to avoid a multi-transaction snapshot race.
- Added import pre-validation for required stores, record IDs and duplicate attempt idempotency keys, followed by a single write transaction so a transaction abort can preserve existing data.
- Added an in-browser self-test route (`?test=1`) for IndexedDB, activities, localization, text direction, search and restore checks.

These are implemented in source but are not runtime-verified here.

### 4.3 Multilingual search/evaluation boundary

- The index retains explicit language tags and direction while preserving the source text.
- Search is exact substring matching with optional case-insensitive language-tag filtering.
- NFC normalization is a derived helper; it does not replace source text.
- Arabic diacritics are retained in exact search tests; kana and compatibility normalization remain distinct unless a caller explicitly opts into NFKC.
- UI catalogue parity is checked across the English, Japanese and Arabic JSON files.

This is not a linguistic tokenizer, collation engine or comprehensive answer evaluator. Language-tag validation checks a conservative BCP 47-shaped syntax, not complete IANA registry conformance.

## 5. Alternatives considered

- Flutter/Dart, Kotlin Multiplatform/Compose, TypeScript/Tauri/Rust and C#/Avalonia remain the four previously shortlisted integrated candidates.
- This browser experiment tests only the TypeScript/DOM/IndexedDB web layer because Node and TypeScript were available. It does not evaluate Tauri packaging, Rust interoperability, native plugins, mobile lifecycle or desktop shells.
- React Native/Expo and Qt remain conditional challengers rather than tested finalists.

## 6. Test results

### 6.1 Automated results

| Test | Command | Result |
|---|---|---|
| SQLite persistence + multilingual persistence | `PYTHONDONTWRITEBYTECODE=1 python -m pytest -q -p no:cacheprovider` from `StudyPlatform/` | 24 passed |
| TypeScript build + browser-domain/catalogue Node tests | `npm test` from `experiments/browser_web_reference/` | 12 passed; TypeScript compilation succeeded |
| Static asset serving | Python `http.server` + HTTP GET probes | HTML, JS, CSS, locale JSON and fixture returned HTTP 200 |

The pytest runner initially failed to collect the multilingual test module when the entire project was invoked from the root, because the test imported `reference_store` as a top-level module. Both test modules were adjusted to add the shared SQLite experiment directory to `sys.path`; the full repository-root command then passed. This was a test-discovery/import-path correction, not an application defect.

Raw command output is preserved in `reports/stage_02_browser_node_test_output.txt` and `reports/stage_02_python_combined_test_output.txt`. The 12 Node tests validate fixture extraction, 34 explicitly tagged nodes, 19 tags, script/direction metadata, Japanese/Arabic exact search, non-destructive NFC, opt-in NFKC, emoji preservation, language/direction validation, equal locale-catalogue key sets and rejection of duplicate field-path/language IDs before the IndexedDB index can overwrite a record.

### 6.2 Browser runtime attempts

| Attempt | Result |
|---|---|
| Chromium headless against a `data:` page | Timed out; no DOM output |
| Chromium via `xvfb-run` | Timed out after 12 seconds; D-Bus/GPU errors in stderr |
| Chromium under temporary D-Bus session | Timed out; browser process did not complete navigation |

No UI interaction, rendered RTL verification, IndexedDB integration, media playback, accessibility or browser self-test was passed. The `?test=1` checks are authored only.

## 7. Improvements and corrections

- Aligned activity objective/skill keys so the flashcard records meaning recall and the MCQ records meaning recognition. This avoids treating the same skill evidence as equivalent.
- Changed backup export to use one readonly transaction for a consistent point-in-time snapshot.
- Added validation for backup record IDs and duplicate idempotency keys before restore.
- Fixed pytest import discovery so the complete suite runs from the project root.
- Added tests to ensure English/Japanese/Arabic catalogues expose the same keys and to reject duplicate localized field identities.
- Localized the initial loading message and ensured the activity count updates when the UI locale changes.
- Added explicit docs that language-tag syntax checks are not full registry validation.

## 8. Regression assessment

Duplicate path/language identity is now rejected before text-field indexing, with a dedicated Node.js regression test; this guards the composite identity used by the browser prototype.

- Existing SQLite persistence and multilingual tests remain green (24/24).
- TypeScript compilation and domain/catalogue tests are green (12/12).
- The browser prototype is isolated under `experiments/`; no production UI exists to regress.
- The browser storage path is not runtime-tested, so its transactional behaviour is not yet established by execution.

## 9. Unverified areas

- Browser runtime execution and the in-browser self-test.
- IndexedDB creation, transactions, quota/eviction, attempt idempotency and backup/restore in a real browser.
- Visual rendering of scripts/fonts, RTL layout, line breaking and mixed-direction punctuation.
- Keyboard navigation, screen readers, focus order and other assistive technology.
- IME candidate selection/composition, clipboard, cursor movement and grapheme-safe editing.
- Safari, Firefox, mobile browsers, Windows/macOS/Linux UI and native app platforms.
- Offline behaviour after reload/browser restart and any browser storage eviction behaviour.
- Actual audio playback, TTS/ASR and pronunciation scoring; no media binary/provider is included.
- Sync, conflict handling, Anki migration, scheduling and production account/security design.

## 10. Decisions

- Keep this prototype isolated as a browser frontend experiment.
- Do not equate the browser prototype with an integrated Tauri/Rust candidate.
- Keep production stack selection deferred until equivalent finalist vertical slices and integrated tests exist.
- Preserve original content strings; all normalization is derived and explicit.
- Keep UI localization separate from the language metadata of learning content.
- Keep recognition and recall objectives distinct.

## 11. Stage completion assessment

**PARTIAL.** The source prototype compiles, the pure-domain/catalogue tests pass and its static assets are served successfully. Browser runtime and IndexedDB integration could not be verified because Chromium failed to start in this container. The web prototype must not be called a functioning/release-ready application until those checks run on a supported browser.

## 12. Next actions

1. Run the prototype in current Chromium, Firefox and Safari/WebKit environments when available, and capture the `?test=1` report.
2. Validate IndexedDB backup/restore and duplicate-attempt behaviour in a real browser.
3. Conduct visual and interaction checks for English/Japanese/Arabic UI and all multilingual fixture fields, especially RTL and mixed text.
4. Extend the same vertical-slice workload to the remaining finalists without claiming parity from documentation alone.
5. Run the frozen A/B protocol against integrated finalists; retain raw results and losing candidates.
