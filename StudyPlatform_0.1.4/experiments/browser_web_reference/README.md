# SSTUD Browser Web Reference Prototype

**Prototype version:** 0.1.0 (experiment-local version; not the SSTUD project version)  
**Purpose:** Exercise a small browser-based multilingual learning workflow. This is an experimental UI candidate, not a production application and not proof that the Tauri/Rust architecture is selected.

## What it demonstrates in source

- One multilingual note rendered as independently tagged text fields.
- A flashcard-style meaning-recall interaction and a separate multiple-choice meaning-recognition interaction over the same source content.
- Attempt records that preserve outcome, skill key, assistance flag, evaluator identity, elapsed time and timestamp.
- IndexedDB stores for notes, objectives, activities, attempts, media metadata, indexed text fields and settings.
- UI catalogues for English, Japanese and Arabic; the Arabic catalogue switches the document direction to RTL.
- Field-level `lang` and `dir`, automatic direction for unspecified fields and an explicit `<bdi>` isolation sample for mixed Arabic/Latin text.
- Exact substring search with an optional case-insensitive language-tag filter. This is deliberately not represented as language-aware full-text search.
- JSON backup/restore with pre-validation, duplicate-ID checks, a consistent read transaction for export and one write transaction for restore.

The example audio record contains metadata only. No audio binary, speech recognition, TTS or pronunciation evaluator is included.

## Requirements

- Node.js 22 or a compatible modern Node.js release.
- npm.
- TypeScript 5.8.3 (installed by `npm install`, as declared in `package.json`).
- A modern browser with IndexedDB, ES modules and the `Intl` APIs.

No external runtime service is used by this prototype.

## Build and domain tests

From this directory:

```bash
npm install
npm test
```

`npm test` compiles TypeScript and runs the Node.js domain/fixture/catalog tests. It does **not** run a browser UI test or IndexedDB integration test.

## Serve the prototype

After `npm install` and `npm run build`, serve this directory over HTTP (do not open `index.html` via `file://`, because the app fetches JSON resources and uses ES modules):

```bash
python -m http.server 8765 --bind 127.0.0.1
```

Open:

```text
http://127.0.0.1:8765/
```

The application requests `?test=1` to run its in-browser self-test. The self-test currently covers multilingual search, tag filtering, direction metadata, Arabic/Japanese UI switching, IndexedDB attempt persistence and JSON backup/restore. It is **authored but not verified** in this development environment because Chromium failed to start. Treat a successful UI run as outstanding until the test status is visibly `PASS` in a supported browser.

## Data and reset

The prototype's IndexedDB database is named `sstud-browser-reference`. The `?test=1` route creates an isolated random database and removes its restore-test database. To reset the ordinary demo profile, clear the site's IndexedDB storage for the local origin through browser developer tools.

## Important limitations

- Browser-only reference; not integrated with Tauri, Rust, Flutter, Compose, Avalonia or native platform adapters.
- Only English, Japanese and Arabic UI catalogues are supplied. This is not full interface localization coverage.
- The fixture includes broader content-script coverage, but actual rendering, font fallback, bidi punctuation, IME composition, selection/caret behaviour, screen readers and accessibility are not yet runtime-verified.
- Language-tag checks validate a BCP 47-shaped syntax, not full IANA registry conformance.
- Search is exact substring matching. It does not tokenize Japanese, Chinese, Thai, Indic or other languages.
- NFC is a derived comparison helper; source text is preserved. No full language-specific answer evaluator exists.
- Attempt persistence, IndexedDB transaction behaviour and backup/restore have not been exercised in a running browser here.
- The UI does not contain an actual media player; the audio item is metadata only.
- No synchronization, account system, Anki import/export or scheduling engine is included.

See `reports/stage_02_browser_web_prototype_report.md` in the project root for measured results and unverified items.
