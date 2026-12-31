# Product Requirements — StudyPlatform

**Status:** Updated after SSTUD repository audit and multilingual requirements handoff  
**Version:** 0.1.3  
**Date:** 2026-12-31

## 1. Product statement

Build a dependable, extensible learning and assessment platform that replaces the fundamental functionality of Anki and supports a substantially broader range of learning experiences. Flashcards are one activity type, not the fundamental storage unit.

## 2. Users and core jobs

The specification implies learners who need to:

- Organise reusable learning content into collections and decks.
- Represent several learning objectives within one note or content object.
- Practise the same objective through distinct modes, such as recognition, typed recall, listening and production.
- Understand their performance by skill and by assistance level.
- Review at an appropriate time using a spaced-repetition scheduler.
- Study without a network connection.
- Preserve and move existing learning material, including Anki collections and media.
- Use the same collection across desktop, mobile and web environments.
- Customise activities without editing application source code.

## 3. Product principles

1. **Content is independent of presentation.** Changing an activity template must not mutate the original content.
2. **Objectives are explicit.** A note may express multiple independently assessed learning objectives.
3. **Skills are not interchangeable.** Recognition success is not proof of independent recall, listening comprehension, pronunciation or production.
4. **Evidence is preserved.** Store the response, evaluation method, assistance, timing and source activity for each attempt where relevant.
5. **Offline is the default.** Core study, content editing, attempt recording and scheduling work without network access.
6. **Sync is a protocol.** Never copy a live SQLite database file between devices as the synchronisation mechanism.
7. **Migration is non-destructive.** Inspect and validate imported data before transactionally committing it.
8. **Extensions are constrained.** Declarative templates are preferred; untrusted code has no unrestricted access to user data.
9. **Platform support is evidenced.** A framework target list is not a tested platform claim.
10. **Multilingual by design.** Interface localisation and multilingual learning content are separate mandatory capabilities, and language/script/direction metadata must be preserved at the field and activity level.
11. **No unsupported capability claims.** Speaking, handwriting, pronunciation and advanced assessment features are complete only after their evaluation paths are implemented and validated.

## 4. Required target environments

- Windows
- macOS
- Linux
- Android
- iOS
- Web browsers

The final product must offer appropriate interface behaviour per platform. It need not force identical navigation or interaction patterns across desktop and touch devices.

## 5. Functional scope

### Content and organisation

Collections, decks, notes, learning objectives, custom fields, repeatable examples, tags, categories, media relationships, editing, validation, search and filtering.

### Activities

Initial catalogue: traditional flashcards, single-answer and multiple-answer MCQ, true/false, cloze, matching, typed/free-text answers, sentence construction, word ordering, translation and short-answer questions. Later catalogue: listening, dictation, audio identification, speaking, pronunciation, image identification, diagram labelling, handwriting, timed exams, mixed/adaptive assessments and weakness-focused practice.

### Evaluation and feedback

Exact and normalised text matching, alternative answers, language-specific normalisation, configurable punctuation tolerance, partial credit, ordered responses, multiple correct choices, numerical tolerance, mathematical equivalence, rubrics and human-reviewed answers. Normalisation must be explicit and exercise-specific; source text and learner responses are preserved.

### Multilingual support

- Localise menus, navigation, settings, messages, help, accessibility announcements and system-generated content through externalised resources.
- Format dates, times, numbers and sorting according to the selected locale.
- Store multiple languages in one note, including per-field language tags and direction metadata.
- Use BCP 47 language tags where appropriate; preserve script, region and variant subtags.
- Support LTR, RTL and automatic direction at the correct text-field/activity boundary, including mixed-direction fragments.
- Preserve Unicode source values, including combining marks, tone marks, kana/kanji distinctions, Hangul, Arabic/Hebrew diacritics, supplementary-plane characters and emoji sequences.
- Provide font fallback and verify IME composition, selection, cursor movement and grapheme-safe editing per platform.
- Make search and answer evaluation language-aware; never apply a single global case-folding, diacritic-stripping, transliteration or segmentation rule.
- Track TTS/ASR capability by provider and language; unsupported providers/languages must be reported rather than inferred from text storage.
- Test UI localisation separately from multilingual content storage, rendering and evaluation.

### Learning engine

Immutable attempt history, independent skill evidence, mastery/performance summaries, review queue and a scheduler that accepts evidence appropriate to the activity and skill.

### Migration and backup

Anki `.apkg` and `.colpkg` inspection/import, notes/cards/note types/decks/tags/templates/media and relevant scheduling/history, export, native full backup and tested restore.

### Offline, sync and media

Local persistence, local study and attempt recording, managed media, per-device change journals, device identity, revisions, idempotency, conflict detection/resolution, retry/recovery, deletion propagation and media integrity.

### Customisation and integrations

Declarative templates, activity parameters, themes, study sequences, extension permissions, integration adapters for dictionaries, translation, TTS, speech recognition and AI-assisted content generation. Core studying must not depend on remote providers.

## 6. Out of scope for the first usable milestone

The first working milestone should not attempt to deliver every future activity mode, account service, cloud-hosting configuration or plugin ecosystem. Those remain product requirements, but are sequenced behind a stable local data model, activity lifecycle, attempt ledger, scheduler adapter and migration-safe persistence layer.

## 7. Success definition

A prototype is evidence, not completion. A release candidate must satisfy the release-specific requirements and verification. Production maturity additionally requires real-world validation of recovery, performance, security, compatibility, backup and synchronisation. The application is not complete merely because it can display flashcards.


## 8. Multilingual acceptance boundary

Multilingual capability is a core product requirement, not an optional translation pack. A language can be supported for stored content but unsupported for a particular UI, search, speech or handwriting feature. The release documentation must expose this distinction in a capability matrix.

The initial conformance dataset covers Latin-script English, German, French, Spanish, Portuguese and Vietnamese; Japanese; Simplified and Traditional Chinese; Korean; Arabic; Hebrew; Russian and Ukrainian; Hindi and Marathi in Devanagari; Thai; Greek; and supplementary-plane emoji. The list is an engineering test baseline, not a claim of professional language-service availability.

Language metadata must not be inferred from a collection default. Use BCP 47 language tags and preserve original tag values while validating syntax and, where required, registry validity. Store base text direction independently of language. User-interface locale changes must not rewrite learning content.

Unicode comparison forms are derived values. NFC may be an appropriate default for canonical-equivalence comparison, but compatibility normalization (NFKC/NFKD), diacritic removal, kana conversion, tone-mark removal, transliteration and punctuation tolerance require explicit exercise/language policies. No comparison transformation overwrites the source field or learner response.
