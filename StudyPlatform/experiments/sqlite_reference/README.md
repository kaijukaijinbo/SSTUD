# SQLite Reference Persistence Spike

This is a framework-neutral experiment, not production code and not a decision that SQLite is the final database. It demonstrates the proposed separation of collections/decks, notes, learning objectives, activities and immutable attempts.

## Run

From this directory, using Python 3.10 or later (standard library only):

```bash
python -m unittest -v
```

The tests use temporary databases. They cover objective/activity separation, attempt provenance, idempotent insertion, activity/objective relationship constraints, failed-import rollback, successful relational import, backup verification/restore and WAL mode.

## Known limitations

- No UI, media file payload, scheduler, sync protocol, Anki package parser or production migration runner is implemented here.
- This prototype uses one schema version and no forward migration path yet.
- It uses SQLite's standard library binding and does not compare language/framework bindings.
- It is a local persistence spike only; it does not validate the six target platforms.
