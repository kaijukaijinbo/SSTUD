# ADR-0002: Preserve multilingual source text and build a derived language-tagged index

- **Date:** 2026-12-31
- **Status:** Accepted for the experimental persistence spike only; not a production database decision.

## Context

SSTUD must store multiple languages in a single note, including script/region variants, direction metadata and original source text. Search must not apply a universal tokenizer or destructive normalization. The v1 SQLite spike stored note content as JSON but had no field-level language index or multilingual test fixtures.

## Decision

1. Keep `notes.content_json` as the authoritative content payload.
2. Represent explicitly localized text nodes with `text`, `lang` (BCP 47-style tag) and `direction` (`ltr`, `rtl`, `auto`).
3. Add a derived relational `note_text_fields` table, with a note foreign key, field path, language tag, direction and exact source text.
4. Build a composite language/path index and provide exact, case-sensitive substring search with an optional language-tag filter.
5. Preserve the original note JSON. Unicode normalization is exposed as a derived helper and is never used to overwrite source content.
6. Treat BCP 47 tags as case-insensitive for filtering while retaining the original tag spelling in stored content and index records.
6. Upgrade schema version 1 to 2 by backfilling the derived table transactionally.

## Alternatives considered

- **Search the serialized JSON directly:** simpler but harder to filter by language/field and difficult to evolve into structured search.
- **SQLite FTS5 with the default `unicode61` tokenizer:** potentially useful for token search, but the tokenizer's Unicode 6.1 basis and default Latin-diacritic removal are a poor universal default for the product's language set. It does not supply every language's morphological segmentation policy.
- **A trigram FTS index:** can provide substring matching but still does not supply language-specific tokenization, collation or semantic equivalence. It may be benchmarked later.
- **External linguistic search service:** adds dependencies, privacy and offline constraints; not justified for this foundational spike.

## Evidence

- 23 automated tests pass in the recorded local environment, including multilingual round-trip, case-insensitive tag filtering, direction metadata, non-destructive normalization, untagged content, transactional import rollback, backup/restore and v1-to-v2 migration.
- SQLite's official FTS5 documentation describes `unicode61` and trigram tokenizer behaviour: https://www.sqlite.org/fts5.html
- Unicode normalization and segmentation standards: https://www.unicode.org/reports/tr15/ and https://www.unicode.org/reports/tr29/

## Consequences

- The index duplicates selected text values and must be maintained atomically with note writes/imports.
- The current extraction schema only indexes text nodes with explicit `lang` metadata.
- The current tag check verifies a conservative syntactic pattern, not full IANA registry validity.
- Search remains exact and case-sensitive; there is no token segmentation, stemming, transliteration, fuzzy matching or locale collation.
- UI rendering, IME, font fallback, screen-reader and platform behaviour remain untested.

## Reconsideration conditions

Revisit the index after equivalent framework prototypes exist and a multilingual search corpus can measure recall, precision, latency and offline behaviour. Consider FTS5 trigram, custom tokenizers, ICU or platform/search adapters only after language-specific benchmarks demonstrate benefit without damaging distinctions.
