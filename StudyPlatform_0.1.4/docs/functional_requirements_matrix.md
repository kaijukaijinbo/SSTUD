# Functional Requirements Matrix

**Baseline:** Master Project Specification and SSTUD multilingual handoff, 2026-12-31.  
**Status convention:** `Required` means part of the target product; `Later` means explicitly sequenced after the core foundation. No feature in this table is marked implemented by this document.

| ID | Area | Requirement | Priority | Acceptance evidence |
|---|---|---|---|---|
| FR-001 | Organisation | Manage collections and nested decks | Required | Create, rename, move and archive; relationships survive restart |
| FR-002 | Content | Store notes independently of cards/activities | Required | One note can support multiple objectives and activities |
| FR-003 | Content | Support custom fields and repeatable structured examples | Required | Variable-length examples persist without numbered fixed fields |
| FR-004 | Content | Link images, audio, video, documents and diagrams to content | Required | Multiple media references; integrity and missing-file checks |
| FR-005 | Objectives | Model one or more learning objectives per note | Required | Objectives independently addressable and traceable |
| FR-006 | Activities | Provide a versioned activity interface and common lifecycle | Required | Load → generate/select → present → answer → evaluate → feedback → record |
| FR-007 | Activities | Implement flashcards, single/multiple MCQ, true/false, cloze and matching | Required | Each has independent unit and integration tests |
| FR-008 | Activities | Implement typed answers, free text, sentence construction, word ordering and translation | Required | Bidirectional translation and evaluation methods verified |
| FR-009 | Activities | Support later listening, dictation, speech, handwriting, image and diagram activities | Later | Validated input/evaluation path per activity; no unsupported claims |
| FR-010 | Customisation | Customise fields, order, styling, media, hints, scoring, tolerances, timing and sequencing | Required | Saved declarative template applied without source edits |
| FR-011 | Evaluation | Support exact, normalised, alternative, partial, ordered and rubric evaluation | Required | Test fixtures for success, near miss, invalid and assisted answers |
| FR-012 | Evaluation | Support Unicode and language-specific normalisation | Required | Script-specific fixtures, including combining forms and Japanese text |
| FR-013 | Attempts | Preserve original response, outcome, method, timing, hints and assistance | Required | Attempt record is immutable/auditable after a subsequent review |
| FR-014 | Skills | Track recognition, recall, listening, production and related skills separately | Required | One skill's success does not automatically mark other skills mastered |
| FR-015 | Scheduling | Integrate a documented scheduler such as FSRS behind an interface | Required | Deterministic fixtures and scheduler-version migration tests |
| FR-016 | Scheduling | Distinguish independent, assisted, partial, incorrect, skipped, timeout and invalid responses | Required | Evidence is classified and scheduling policy is testable per class |
| FR-017 | Anki | Inspect `.apkg` and `.colpkg` safely | Required | Validate archive, database, media and package type in isolated workspace |
| FR-018 | Anki | Import notes, cards, decks, note types, fields, templates, tags and media | Required | Counts, relationships and media checks reported |
| FR-019 | Anki | Preserve relevant scheduling, review history and stable identifiers | Required | Before/after audit and known-package fixtures |
| FR-020 | Migration | Commit imports transactionally only after validation | Required | Failed import leaves existing collection unchanged |
| FR-021 | Export | Export selected content and Anki-compatible package where feasible | Required | Re-import round trip and documented unsupported constructs |
| FR-022 | Backup | Create full native backup and verify restore | Required | Restore into clean profile with integrity and media hash checks |
| FR-023 | Offline | Read content, study, record attempts, schedule and manage media offline | Required | Network-disabled test run |
| FR-024 | Sync | Track stable IDs, devices, revisions, changes and checkpoints | Required | Multi-device simulation and interruption/retry tests |
| FR-025 | Sync | Detect and preserve conflicting note/template/settings versions | Required | Concurrent-edit tests demonstrate no silent overwrite |
| FR-026 | Sync | Make retries idempotent; propagate deletion safely | Required | Repeated/reordered requests create no duplicate attempts or entities |
| FR-027 | Media | Use managed relative/content-addressed paths and checksums | Required | Move/restore collection without broken absolute paths |
| FR-028 | Integrations | Expose independent adapters for TTS, ASR, dictionary, translation and AI | Later | Provider can be disabled/fail without breaking ordinary study |
| FR-029 | Extensions | Provide validated, versioned activity/extension contracts with permissions | Later | Malformed or over-privileged extension is rejected/isolated |
| FR-030 | Diagnostics | Provide logs, actionable errors, progress and cancellable long tasks | Required | GUI/equivalent log access; tests for error paths and cancellation |
| FR-031 | Configuration | Version and safely migrate preferences/configuration | Required | Malformed config recovers safely; atomic write tests |
| FR-032 | Platforms | Build and verify native experiences for six target environments | Required | Platform-by-platform build, smoke and capability evidence |
| FR-033 | Import/export | Support text/interchange and selective media export | Required | Export can be parsed and restored in supported formats |
| FR-034 | Accessibility | Support keyboard, touch, scalable text, contrast, screen readers and reduced motion | Required | Platform accessibility checks and test report |

| FR-035 | Internationalisation | Localise all user-facing UI strings through externalised resources | Required | Translation catalog completeness/fallback tests and manual UI locale switch |
| FR-036 | Multilingual content | Store per-field language tags, script/region variants and text direction | Required | One note contains multiple BCP 47-tagged languages and RTL/LTR fields |
| FR-037 | Unicode | Preserve source text and support canonical/compatibility forms without destructive mutation | Required | NFC/NFD round trips; diacritics, kana, tone marks, Arabic marks and emoji fixtures |
| FR-038 | Directionality | Correctly present RTL, LTR and mixed-direction content | Required | Arabic/Hebrew and mixed-direction UI layout tests on every supported UI platform |
| FR-039 | Input | Support IME composition and grapheme-safe cursor/selection behaviour | Required | Japanese, Chinese, Korean and Indic input/editor tests on each platform |
| FR-040 | Search | Provide language-aware search, segmentation, collation and configurable matching | Required | Script-specific search fixtures; documented tokenizer/provider limitations |
| FR-041 | Evaluation | Apply language- and activity-specific answer comparison policies | Required | Japanese, Chinese, Arabic, Hebrew, Vietnamese and Indic near-miss/alternate-answer tests |
| FR-042 | Localisation | Format dates, times, numbers, plurals and accessibility text by active UI locale | Required | Locale switch tests without mutation of stored learning content |
| FR-043 | Speech | Report TTS/ASR language and locale capability per provider | Required | Provider-language matrix with offline/online, quality and availability results |
| FR-044 | Multilingual migration | Preserve language metadata, mixed scripts and direction fields through import/export and sync | Required | Backup, restore, migration and simulated multi-device hash/field parity |
