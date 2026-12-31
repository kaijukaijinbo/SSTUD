# Stage 02 — Preliminary Persistence Spike Report

**Date:** 2026-12-31  
**Status:** PARTIAL — framework-neutral data-layer experiment only. This is not completion of the full Stage 2 finalist prototype requirement.

## 1. Executive summary

An isolated Python/SQLite spike was implemented to test the proposed separation between collections/decks, notes, learning objectives, activities and attempts. Ten automated tests passed. The spike demonstrates that a single note can have multiple independently assessed objectives and multiple activity representations, that attempts retain raw response and evaluation provenance, that an activity cannot be linked to an unrelated objective, that an import batch rolls back on invalid relationships, that idempotency keys suppress repeated attempt events, and that a database backup can be integrity-checked and reopened.

The implementation is deliberately framework-neutral. It does not establish that SQLite, Python or any UI stack will be the production choices.

## 2. Stage objectives addressed

- Validate the proposed content/objective/activity/attempt data separation.
- Test core relational constraints and transaction behaviour.
- Test backup integrity and restoration at the database-file level.
- Establish a reproducible baseline test artefact before framework finalists are built.

## 3. Methodology

- Implemented an isolated Python standard-library module using `sqlite3`.
- Created a schema for collections, decks, notes, learning objectives, activities, attempts, media metadata and note-media relationships.
- Enforced relationship constraints using foreign keys and a composite activity/objective reference.
- Enabled foreign keys on application-managed connections.
- Used WAL for file-backed databases.
- Executed standard-library `unittest` tests against temporary local databases.

Environment: Linux x86-64, Python 3.13.5, SQLite library provided by the Python runtime. No external package installation was required.

## 4. Work completed

Files:

- `experiments/sqlite_reference/reference_store.py`
- `experiments/sqlite_reference/test_reference_store.py`
- `experiments/sqlite_reference/README.md`

Implemented:

- Separate note and learning-objective records.
- Separate activity records, including template version and JSON configuration.
- Attempt records with outcome category, raw response, evaluation details, evaluator identity, assisted flag, elapsed time, occurrence time, device identity and idempotency key.
- Soft-delete columns for core content entities to avoid destructive deletion being the default.
- Foreign-key and relationship constraints.
- Atomic import-batch method for the supported prototype record groups.
- Database backup through SQLite's online backup API followed by integrity and foreign-key checks.
- WAL activation for file-backed databases.

## 5. Alternatives considered

This spike does not compare SQLite with another database. SQLite was used because it is available through the standard library in the current runtime and is a leading candidate for device-local persistence. The final persistence decision remains open and must be tested inside each finalist framework, including a separate browser storage implementation.

## 6. Experimental results

**10/10 tests passed.**

| Test | Result |
|---|---|
| One note can have multiple skill objectives and multiple activities | PASS |
| Attempt preserves raw response and evaluation provenance | PASS |
| Duplicate idempotency key does not create a second attempt | PASS |
| Activity/objective mismatch is rejected | PASS |
| App-managed connection enables foreign keys | PASS |
| Invalid import batch rolls back all rows | PASS |
| Valid related records import successfully | PASS |
| Database backup passes integrity check and is restorable | PASS |
| File-backed database uses WAL | PASS |

Command:

```bash
cd experiments/sqlite_reference
python -m unittest -v
```

Observed test run: 10 tests, 0 failures, 0 errors. Elapsed test runner time was approximately 0.465 seconds in the current container. This is a small correctness test, not a performance benchmark.

## 7. Problems discovered / limitations

- The reference spike has no end-user interface.
- It does not implement physical media payload storage/backup despite modelling media metadata relationships.
- It has a single initial schema version and no forward migration chain.
- It has no sync protocol, scheduler, Anki package parser or activity UI.
- It uses a simple import batch contract, not an archive preflight/parser.
- No framework binding comparison was performed.

## 8. Corrections and improvements

The prototype uses a composite foreign key so that an attempt cannot reference an activity and learning objective that do not belong together. It keeps the raw response and evaluation metadata in separate fields. Attempt idempotency is enforced by a unique event key. Import batches execute inside a single transaction.

## 9. Regression assessment

No production code existed to regress. The experiment is isolated under `experiments/` and is not included in a production app build.

## 10. Unverified areas

- Cross-platform database behaviour and driver differences.
- Browser storage durability and quota semantics.
- High-volume writes, search, concurrency and large collection scaling.
- File/media payload backup and restore.
- Schema migration compatibility.
- Device sync and concurrent conflict resolution.
- UI rendering, startup, memory and media playback.

## 11. Decisions made

- Retain the conceptual domain separation demonstrated by the schema for use as a future prototype contract.
- Keep SQLite as a provisional local-store candidate only.
- Do not promote this experiment into production code until framework, migration and platform tests are complete.

## 12. Stage completion assessment

**Stage 2: NOT COMPLETE.** A preliminary data-layer spike has been implemented and tested, but required framework-specific vertical slices (responsive UI, local DB, flashcard, MCQ, media, attempt, export/import) have not been built for the finalists.

## 13. Next stage

Prepare the four finalist framework prototypes on suitable toolchains or CI hosts. Reuse the same logical fixture and acceptance criteria, but implement platform-appropriate persistence adapters. Compare results only after each prototype has run the same workload.
