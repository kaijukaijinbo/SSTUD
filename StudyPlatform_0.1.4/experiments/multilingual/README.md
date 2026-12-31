# Multilingual persistence fixture

This directory contains synthetic multilingual fixture data and data-layer tests. It does not contain a UI demonstration.

Run from the project root:

```bash
python -m pytest -q experiments/sqlite_reference/test_reference_store.py experiments/multilingual/test_multilingual_reference.py
```

See `docs/multilingual_test_strategy.md` for coverage boundaries and unverified UI/platform work.
