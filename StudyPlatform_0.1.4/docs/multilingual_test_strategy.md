# Multilingual Test Strategy — SSTUD

**Status:** Fixture baseline created; database-level tests executed. UI/platform tests remain unverified.  
**Date:** 2026-12-31

## 1. Scope and separation of claims

Multilingual product support has four separate dimensions:

1. UI localisation: externalised strings, pluralisation, date/number formatting, accessibility labels, fallback and locale switching.
2. Content representation: multiple languages per note/activity, field-level language tags, script/region variants, readings, examples and direction metadata.
3. Input and presentation: font fallback, shaping, IME composition, bidirectional rendering, clipboard, caret/selection, grapheme boundaries and accessibility.
4. Language-aware processing: search, collation, tokenisation, answer evaluation, transliteration and audio provider capability.

Passing a test in one dimension does not prove the others. The current SQLite experiment covers only a subset of content representation, source preservation, field metadata, exact substring lookup and backup/restore.

## 2. Fixture contents

`experiments/multilingual/fixtures/multilingual_notes.json` is a synthetic, non-personal fixture. It covers:

- Latin: English, German, French, Spanish, Portuguese and Vietnamese.
- Japanese: kanji, hiragana, mixed text and reading.
- Chinese: `zh-Hans` and `zh-Hant`.
- Korean Hangul.
- Arabic with RTL metadata and diacritics.
- Hebrew with RTL metadata.
- Russian and Ukrainian Cyrillic.
- Hindi and Marathi in Devanagari.
- Thai.
- Greek.
- Supplementary-plane emoji sequences.
- Mixed Arabic/Latin text and source/target language direction metadata.
- A decomposed accented Latin example used to verify non-destructive NFC comparison.

These are representative test cases, not an exhaustive language catalogue or speech-provider support promise.

## 3. Field metadata contract in the persistence spike

A localised text node is represented as:

```json
{"key":"meaning-ar","text":"التَّعَلُّم","lang":"ar","direction":"rtl"}
```

- `lang` carries a BCP 47-style language tag (the current spike applies a conservative syntax check only; it does not validate against the IANA registry).
- `direction` is `ltr`, `rtl` or `auto` and is independent of `lang`.
- `text` remains the original source value.
- A derived `note_text_fields` table indexes explicit language-tagged text fields and their field paths for exact, case-sensitive substring search.
- No collection-level language default is copied into untagged fields.

The prototype search is deliberately not advertised as linguistic full-text search. The exact substring search can find selected substrings in CJK/Arabic fixtures and filter by language tag. It does not implement case folding, stemming, CJK segmentation, Thai segmentation, Indic word analysis, locale sorting, transliteration or fuzzy matching.

## 4. Database tests executed

Run from the project root:

```bash
python -m pytest -q experiments/sqlite_reference/test_reference_store.py experiments/multilingual/test_multilingual_reference.py
```

Coverage includes:

- Required script family/language fixture inventory.
- UTF-8/JSON storage and retrieval of multiple languages in one note.
- Language-tagged search for Japanese and Arabic substrings.
- RTL and mixed-direction metadata preservation.
- Derived NFC normalization without changing the stored decomposed source.
- Preservation of compatibility distinctions, kana distinction and emoji sequences in source storage.
- Backup integrity, foreign-key check, and preservation of multilingual content plus derived index.
- Import-time index population and transactional rollback of content plus index rows.
- Rejection of malformed language-tag shape and invalid direction values; case-insensitive BCP 47 tag filtering; private-use tag syntax; no language inference for untagged text.
- Schema v1 to v2 migration and language-index backfill.

Observed result in the recorded environment: 24 tests passed in 0.89 seconds under Python 3.13.5 / pytest 9.0.2 on Linux x86-64. No UI rendering/input tests are included in these 24 database-level tests. The language-tag filter is case-insensitive while the original stored tag spelling is preserved.

## 5. Not yet tested

- UI catalog completeness, plural rules, fallbacks and live language switching.
- RTL navigation, nested mixed-direction layout, punctuation and number isolation.
- Font fallback, shaping, line breaking, selection, cursor/caret movement and screen-reader output.
- IME composition/candidate selection for Japanese, Chinese and Korean.
- Grapheme-safe editing for emoji/combining sequences and Indic aksaras.
- Locale-aware collation, dictionary lookup and linguistic full-text search.
- Language-specific answer acceptance for Simplified/Traditional Chinese, kana/kanji, tone marks, Arabic marks and transliteration.
- TTS/ASR language/voice coverage, quality, privacy, cost and offline behaviour.
- Import/export and simulated sync for multilingual records beyond the SQLite backup and atomic import tests.
- Real Windows, macOS, Linux desktop, Android, iOS and browser UI execution.

## 6. Standards and references

- BCP 47: https://www.rfc-editor.org/info/bcp47/ and https://www.w3.org/TR/2026/DNOTE-ltli-20261120/
- Unicode Normalization, UAX #15: https://www.unicode.org/reports/tr15/
- Unicode Text Segmentation, UAX #29: https://www.unicode.org/reports/tr29/
- W3C bidi authoring guidance: https://www.w3.org/International/docs/bp-html-bidi/
- SQLite FTS5 tokenizer behaviour: https://www.sqlite.org/fts5.html

## 7. Acceptance expansion

A candidate UI prototype must execute the same fixture interactions on each target it claims to support. The evidence must include screen captures or test logs, OS/browser and runtime versions, chosen fonts, input method, text direction, accessibility method and exact expected output. Unsupported cases must appear in the release capability matrix rather than being hidden behind a generic “Unicode supported” claim.


### Language-tag validation boundary

The current SQLite and browser experiments validate a conservative BCP 47-shaped syntax and compare tags case-insensitively while preserving the supplied spelling. They do **not** yet validate every grandfathered tag, extension sequence or registry entry against the IANA Language Subtag Registry. Production validation must use a maintained standards-aware library or a versioned registry snapshot, and must not rewrite source text or tags silently.
