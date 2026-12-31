# Product Requirements — StudyPlatform

**Status:** Baseline reconstructed from the Master Project Specification  
**Version:** 0.1.0  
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
10. **No unsupported capability claims.** Speaking, handwriting, pronunciation and advanced assessment features are complete only after their evaluation paths are implemented and validated.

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

Exact and normalised text matching, alternative answers, language-specific normalisation, configurable punctuation tolerance, partial credit, ordered responses, multiple correct choices, numerical tolerance, mathematical equivalence, rubrics and human-reviewed answers.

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
