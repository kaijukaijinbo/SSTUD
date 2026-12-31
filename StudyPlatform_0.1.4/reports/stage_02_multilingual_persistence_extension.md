# Stage 02 — Multilingual Persistence Extension Report

**Date:** 2026-12-31  
**Status:** PARTIAL — database/content prototype extension; full UI/framework finalist prototypes remain outstanding.

## 1. Executive summary

The existing SQLite reference spike was preserved and extended from schema version 1 to 2. Explicitly localized text nodes now populate a derived `note_text_fields` table with field path, language tag, direction and original text. The prototype provides exact, case-sensitive substring lookup with optional language filtering and a non-destructive Unicode normalization helper. A schema migration backfills the derived index for existing v1 note content. A synthetic corpus and eleven additional tests were added; all 21 combined tests pass.

## 2. Objectives addressed

- Verify storage/retrieval of multiple languages in one note.
- Preserve language/script/region tag strings and direction metadata.
- Test non-Latin and mixed-direction substring lookup.
- Verify canonical comparison as a derived value without mutating source content.
- Preserve multilingual records/indexes through database backup.
- Verify transactional import populates or rolls back the derived index consistently.
- Verify v1-to-v2 schema migration/backfill.

## 3. Implementation

Files changed/added:

- `experiments/sqlite_reference/reference_store.py`
- `experiments/multilingual/fixtures/multilingual_notes.json`
- `experiments/multilingual/test_multilingual_reference.py`
- `experiments/multilingual/README.md`
- `docs/multilingual_test_strategy.md`
- `reports/decisions/ADR-0002-multilingual-source-and-index.md`

Schema v2 adds:

```sql
note_text_fields(
  note_id, field_path, language_tag, text_direction, text_value,
  PRIMARY KEY(note_id, field_path, language_tag)
)
```

Language and direction metadata are extracted only from nodes explicitly containing `text` and `lang`; no collection default is inferred. Direction is restricted to `ltr`, `rtl` or `auto`. The current tag validator checks a conservative hyphen-separated syntax shape only; it does not validate subtag registration against the IANA registry.

The original `notes.content_json` remains authoritative. A derived index is rebuilt transactionally for legacy rows during schema v1 → v2 upgrade. The helper `normalise_for_comparison(text, form='NFC')` does not write back to note content.

## 4. Search design and limitations

The new search is exact and case-sensitive `instr(text_value, query) > 0`, optionally constrained to one language tag. The derived relational table has indexes on `(language_tag, field_path)` and `note_id`. The text substring scan itself is not an inverted full-text index and may need later optimization for large collections.

SQLite FTS5 was not added as a universal solution. Its default `unicode61` tokenizer is based on Unicode 6.1 and removes Latin diacritics by default; its tokenization is not a complete language-specific segmentation strategy. Trigram can help substring search but does not automatically add linguistic segmentation, collation or answer semantics. A later search experiment should compare exact scan, trigram, ICU/custom tokenizers and external per-language adapters against representative corpora.

## 5. Test protocol and results

Environment: Linux x86-64 container, Python 3.13.5, pytest 9.0.2. Dataset: two synthetic multilingual notes covering the language families in the fixture metadata. No personal data.

Command:

```bash
python -m pytest -q experiments/sqlite_reference/test_reference_store.py experiments/multilingual/test_multilingual_reference.py
```

Result after final hardening: **24 passed in 0.89 seconds** (one run; not a performance benchmark). Captured output: `reports/stage_02_multilingual_test_output.txt`. Three additional checks verify case-insensitive language-tag filtering without rewriting source tags, that untagged fields do not inherit a collection language, and acceptance of private-use language-tag syntax.

Coverage includes storage round-trip, fixture family inventory, Japanese and Arabic search, case-insensitive language filtering, untagged-field behaviour, RTL metadata, mixed RTL/Latin text, derived NFC comparison, preservation of compatibility/kana/emoji distinctions, backup integrity, foreign-key check, import index population/rollback, invalid metadata rejection and schema migration/backfill.

## 6. Alternatives considered

- Direct serialized JSON search: simple but lacks explicit field-language metadata query.
- SQLite FTS5 `unicode61`: not a universal linguistic tokenizer; default Latin diacritic removal is unsuitable as global policy.
- SQLite FTS5 trigram: candidate for future substring benchmarks, not equivalent to word segmentation.
- External search services: not justified for offline-first foundation.
- Per-language providers/tokenizers: likely needed for production search/evaluation but need a capability interface and benchmark evidence.

## 7. Problems and limitations

- Current data model stores localized content inside JSON plus a derived table; it is not yet a production content schema.
- Tag validator checks syntax shape only, not IANA registry validity or full BCP 47 canonicalization.
- Search is case-sensitive exact substring; no tokenization, ranking, collation, stemming, transliteration, fuzzy search or language-specific matching.
- No IME composition, font shaping, glyph fallback, RTL rendering, grapheme movement, copy/paste, accessibility or UI localization was tested.
- The fixture covers representative families but not every language, locale, orthography or provider.

## 8. Regression assessment

All ten original persistence tests pass within the combined 21-test suite. The existing content/objective/activity/attempt relationships remain unchanged. The schema change is versioned and tested with a v1-to-v2 migration simulation. No production UI or application code existed to regress.

## 9. Next stage

Implement equivalent finalist vertical slices with the same fixture, including real UI controls for IME, RTL, text selection, accessibility and locale switching. Do not choose a production stack from this persistence-only result.
