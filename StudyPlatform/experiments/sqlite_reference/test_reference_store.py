from __future__ import annotations

import json
import sqlite3
import tempfile
import unittest
from pathlib import Path
import sys

# Keep the test runnable both directly and from the repository root.
REFERENCE_MODULE_DIR = Path(__file__).resolve().parents[1] / "sqlite_reference"
if str(REFERENCE_MODULE_DIR) not in sys.path:
    sys.path.insert(0, str(REFERENCE_MODULE_DIR))

from reference_store import ReferenceStore

NOW = "2026-12-31T11:00:00Z"


class ReferenceStoreTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.db_path = self.root / "study.sqlite3"
        self.store = ReferenceStore(self.db_path)
        self.store.create_collection(id="c1", title="Japanese", now=NOW)
        self.store.create_deck(id="d1", collection_id="c1", title="Vocabulary", now=NOW)
        self.store.create_note(
            id="n1", deck_id="d1",
            content={"term": "橋", "reading": "はし", "meaning": "bridge", "examples": [
                {"sentence": "橋を渡る。", "reading": "はしをわたる。"}
            ]},
            now=NOW,
        )
        self.store.create_objective(
            id="o-recognition", note_id="n1", skill_key="visual_recognition",
            description="Recognise the written vocabulary item", now=NOW,
        )
        self.store.create_objective(
            id="o-listening", note_id="n1", skill_key="listening_comprehension",
            description="Recognise the spoken vocabulary item", now=NOW,
        )
        self.store.create_activity(
            id="a-flash", objective_id="o-recognition", activity_type="flashcard",
            template_version=1, config={"front": ["term"], "back": ["reading", "meaning"]}, now=NOW,
        )
        self.store.create_activity(
            id="a-mcq", objective_id="o-recognition", activity_type="single_choice",
            template_version=1, config={"options": 4, "answer_field": "meaning"}, now=NOW,
        )

    def tearDown(self) -> None:
        self.store.close()
        self.temp.cleanup()

    def test_one_note_can_have_separate_objectives_and_activities(self) -> None:
        objectives = self.store.list_objectives("n1")
        self.assertEqual({row["skill_key"] for row in objectives}, {
            "visual_recognition", "listening_comprehension"
        })
        self.assertEqual(self.store.count("activities"), 2)
        self.assertEqual(self.store.count("notes"), 1)

    def test_attempt_preserves_raw_response_and_evaluation_provenance(self) -> None:
        inserted = self.store.record_attempt(
            id="attempt-1", activity_id="a-mcq", objective_id="o-recognition",
            skill_key="visual_recognition", outcome="correct_assisted",
            response={"selected": "bridge"}, evaluation={"rule": "exact_option_id", "score": 1},
            evaluator_id="mcq-evaluator-v1", assisted=True, elapsed_ms=1200,
            occurred_at=NOW, device_id="device-test", idempotency_key="device-test:seq:1",
        )
        self.assertTrue(inserted)
        duplicate = self.store.record_attempt(
            id="attempt-duplicate", activity_id="a-mcq", objective_id="o-recognition",
            skill_key="visual_recognition", outcome="incorrect",
            response={"selected": "road"}, evaluation={"rule": "exact_option_id", "score": 0},
            evaluator_id="mcq-evaluator-v1", assisted=False, elapsed_ms=900,
            occurred_at=NOW, device_id="device-test", idempotency_key="device-test:seq:1",
        )
        self.assertFalse(duplicate)
        self.assertEqual(self.store.count("attempts"), 1)

    def test_wrong_activity_objective_pair_is_rejected(self) -> None:
        with self.assertRaises(sqlite3.IntegrityError):
            self.store.record_attempt(
                id="attempt-bad", activity_id="a-flash", objective_id="o-listening",
                skill_key="listening_comprehension", outcome="incorrect",
                response={"answer": "はし"}, evaluation={"rule": "exact", "score": 0},
                evaluator_id="typed-v1", assisted=False, elapsed_ms=700,
                occurred_at=NOW, device_id="device-test", idempotency_key="device-test:seq:2",
            )
        self.assertEqual(self.store.count("attempts"), 0)

    def test_attempt_skill_must_match_its_objective(self) -> None:
        with self.assertRaises(sqlite3.IntegrityError):
            self.store.record_attempt(
                id="attempt-wrong-skill", activity_id="a-flash", objective_id="o-recognition",
                skill_key="listening_comprehension", outcome="incorrect",
                response={"answer": "はし"}, evaluation={"rule": "exact", "score": 0},
                evaluator_id="typed-v1", assisted=False, elapsed_ms=700,
                occurred_at=NOW, device_id="device-test", idempotency_key="device-test:wrong-skill",
            )
        self.assertEqual(self.store.count("attempts"), 0)

    def test_foreign_keys_are_enabled_and_invalid_reference_fails(self) -> None:
        conn = sqlite3.connect(self.db_path)
        try:
            self.assertEqual(conn.execute("PRAGMA foreign_keys").fetchone()[0], 0)
            conn.execute("PRAGMA foreign_keys = ON")
            with self.assertRaises(sqlite3.IntegrityError):
                conn.execute(
                    "INSERT INTO notes(id,deck_id,content_json,created_at,updated_at) VALUES(?,?,?,?,?)",
                    ("bad", "missing-deck", "{}", NOW, NOW),
                )
            conn.rollback()
        finally:
            conn.close()
        # The application connection enables FK enforcement itself.
        app_conn = self.store._connect()
        try:
            self.assertEqual(app_conn.execute("PRAGMA foreign_keys").fetchone()[0], 1)
        finally:
            if app_conn is not self.store._memory_connection:
                app_conn.close()

    def test_failed_import_rolls_back_the_entire_batch(self) -> None:
        records = {
            "collections": [
                {"id": "c2", "title": "New", "created_at": NOW, "updated_at": NOW}
            ],
            "decks": [
                {"id": "d2", "collection_id": "missing-collection", "title": "Bad", "created_at": NOW, "updated_at": NOW}
            ],
        }
        with self.assertRaises(sqlite3.IntegrityError):
            self.store.import_records_atomically(records)
        self.assertEqual(self.store.count("collections"), 1)
        self.assertEqual(self.store.count("decks"), 1)

    def test_valid_import_commits_related_records(self) -> None:
        records = {
            "collections": [{"id": "c2", "title": "Chinese", "created_at": NOW, "updated_at": NOW}],
            "decks": [{"id": "d2", "collection_id": "c2", "title": "HSK", "created_at": NOW, "updated_at": NOW}],
            "notes": [{"id": "n2", "deck_id": "d2", "content": {"term": "的", "reading": "de"}, "created_at": NOW, "updated_at": NOW}],
        }
        self.store.import_records_atomically(records)
        self.assertEqual(self.store.count("collections"), 2)
        self.assertEqual(self.store.count("notes"), 2)

    def test_backup_is_integrity_checked_and_restorable(self) -> None:
        backup = self.store.export_database_backup(self.root / "backup.sqlite3")
        restored = sqlite3.connect(backup)
        try:
            self.assertEqual(restored.execute("PRAGMA integrity_check").fetchone()[0], "ok")
            row = restored.execute("SELECT content_json FROM notes WHERE id='n1'").fetchone()
            data = json.loads(row[0])
            self.assertEqual(data["term"], "橋")
            self.assertEqual(len(data["examples"]), 1)
            self.assertEqual(restored.execute("SELECT count(*) FROM learning_objectives").fetchone()[0], 2)
        finally:
            restored.close()

    def test_file_database_uses_wal(self) -> None:
        conn = sqlite3.connect(self.db_path)
        try:
            self.assertEqual(conn.execute("PRAGMA journal_mode").fetchone()[0].lower(), "wal")
        finally:
            conn.close()

    def test_invalid_outcome_is_rejected_before_write(self) -> None:
        with self.assertRaises(ValueError):
            self.store.record_attempt(
                id="attempt-invalid", activity_id="a-flash", objective_id="o-recognition",
                skill_key="visual_recognition", outcome="maybe",
                response={"answer": "橋"}, evaluation={"rule": "exact"},
                evaluator_id="flash-v1", assisted=False, elapsed_ms=1,
                occurred_at=NOW, device_id="device-test", idempotency_key="device-test:invalid",
            )
        self.assertEqual(self.store.count("attempts"), 0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
