# Milestone Plan

| Stage | Focus | Exit evidence | Depends on |
|---|---|---|---|
| 0 | Requirements reconstruction | PRD, requirement matrices, platform matrix, risk register, dependency map and acceptance criteria | Master specification |
| 1 | Technology landscape | Candidate catalogue, source register, framework/database/sync/scheduler comparison, shortlist | Stage 0 |
| 2 | Functional prototypes | Equivalent vertical slices for finalists: launch, UI, local DB, note, flashcard, MCQ, media, attempt, export/import | Stage 1 shortlist and build environments |
| 3 | Recursive A/B and technology selection | Repeatable raw results, integrated finalist comparison, regression results, ADR | Stage 2 prototypes |
| 4 | Architecture/data model | Versioned schema, entity/data flow diagrams, activity API, sync and migration specs, security boundaries | Stage 3 |
| 5 | Core foundation | App startup/shutdown, config, database, migrations, logs, navigation, theme, packaging foundation | Stage 4 |
| 6 | Content system | Collections, decks, notes, objectives, fields, tags, search, media relations, backup foundation | Stage 5 |
| 7 | Activity engine | Flashcard, MCQ, multi-select, cloze, typed, matching, sentence and translation activities | Stage 6 |
| 8 | Learning/scheduler | Attempts, independent skills, scheduler integration, queues and history migration | Stage 7 |
| 9 | Anki compatibility | Inspect/import/export, mapping, media, scheduler/history and native backup/restore | Stages 6-8 |
| 10 | Platforms and sync | Native platform adapters, sync protocol, conflicts, idempotency, retry and media sync | Stages 5-9 |
| 11 | Advanced activities | Listening, dictation, speaking, pronunciation, handwriting, visual, timed/adaptive modes | Stage 7-10 foundations |
| 12 | Customisation/extensions | Visual editing, reusable templates, extension permissions and resource controls | Stages 7 and 11 |
| 13 | Comprehensive QA | Full regression, security, load, migration, restore, accessibility and platform testing | All implementation stages |
| 14 | Release preparation | Reproducible packages/installers/upgrades, signing, docs, clean-env tests | Stage 13 |
| 15 | Improvement programme | Evidence-backed improvement backlog and controlled experiments | Release candidate |

## Immediate work queue

1. Complete candidate research and licensing review for shortlisted stacks.
2. Prepare isolated prototype projects using the same representative learning dataset and acceptance tests.
3. Obtain/activate missing native toolchains on the appropriate host OSes or run platform builds through reproducible CI.
4. Build and measure integrated vertical slices before choosing the production stack.
