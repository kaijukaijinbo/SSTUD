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

from reference_store import ReferenceStore, normalise_for_comparison

NOW = "2026-12-31T11:00:00Z"
FIXTURE_PATH = Path(__file__).parent / "fixtures" / "multilingual_notes.json"


class MultilingualReferenceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.fixture = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))

    def setUp(self) -> None:
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.db_path = self.root / "study.sqlite3"
        self.store = ReferenceStore(self.db_path)
        self.store.create_collection(id="c1", title="Multilingual", now=NOW)
        self.store.create_deck(id="d1", collection_id="c1", title="Fixtures", now=NOW)

    def tearDown(self) -> None:
        self.store.close()
        self.temp.cleanup()

    def load_fixture_notes(self) -> None:
        for note in self.fixture["notes"]:
            self.store.create_note(
                id=note["id"], deck_id="d1", content=note["content"], now=NOW
            )

    def test_fixture_covers_required_script_families(self) -> None:
        families = {entry["family"] for entry in self.fixture["coverage"]}
        self.assertTrue({
            "Latin", "Japanese", "Chinese", "Korean", "Arabic", "Hebrew",
            "Cyrillic", "Indic-Devanagari", "Thai", "Greek", "Supplementary-plane",
        }.issubset(families))
        languages = {lang for entry in self.fixture["coverage"] for lang in entry["languages"]}
        self.assertTrue({
            "en", "de", "fr", "es", "pt", "vi", "ja-JP", "zh-Hans", "zh-Hant",
            "ko", "ar", "he", "ru", "uk", "hi", "mr", "th", "el", "und",
        }.issubset(languages))

    def test_storage_and_retrieval_preserve_multilingual_fields(self) -> None:
        self.load_fixture_notes()
        for note in self.fixture["notes"]:
            recovered = self.store.get_note_content(note["id"])
            self.assertEqual(recovered, note["content"])
        indexed = self.store.list_note_text_fields("fixture-multilingual-study")
        self.assertGreaterEqual(len(indexed), 25)
        indexed_languages = {row["language_tag"] for row in indexed}
        self.assertTrue({"ja-JP", "zh-Hans", "zh-Hant", "ko", "ar", "he", "hi", "mr", "th", "el"}.issubset(indexed_languages))

    def test_search_is_language_tagged_and_handles_non_latin_substrings(self) -> None:
        self.load_fixture_notes()
        japanese = self.store.search_note_text("橋を渡る", language_tag="ja-JP")
        self.assertEqual(len(japanese), 1)
        self.assertEqual(japanese[0]["note_id"], "fixture-multilingual-study")
        self.assertEqual(japanese[0]["text_direction"], "auto")
        self.assertEqual(self.store.search_note_text("橋を渡る", language_tag="en"), [])
        arabic = self.store.search_note_text("التَّعَلُّم", language_tag="ar")
        self.assertTrue(arabic)
        self.assertEqual(arabic[0]["text_direction"], "rtl")

    def test_private_use_language_tag_shape_is_accepted(self) -> None:
        self.store.create_note(
            id="n-private-tag", deck_id="d1",
            content={"fields": [{"key": "private", "text": "synthetic", "lang": "x-sstud-test", "direction": "auto"}]},
            now=NOW,
        )
        result = self.store.search_note_text("synthetic", language_tag="X-SSTUD-TEST")
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0]["language_tag"], "x-sstud-test")

    def test_language_tag_filter_is_case_insensitive_and_preserves_source_tag(self) -> None:
        self.load_fixture_notes()
        result = self.store.search_note_text("橋を渡る", language_tag="JA-jp")
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0]["language_tag"], "ja-JP")

    def test_untagged_text_is_not_assigned_a_collection_default_language(self) -> None:
        self.store.create_note(
            id="n-untagged", deck_id="d1",
            content={"default_language": "en", "fields": [{"key": "plain", "text": "No inferred tag"}]},
            now=NOW,
        )
        self.assertEqual(self.store.list_note_text_fields("n-untagged"), [])
        self.assertEqual(self.store.search_note_text("No inferred tag"), [])

    def test_rtl_and_mixed_direction_metadata_are_retained(self) -> None:
        self.load_fixture_notes()
        fields = self.store.list_note_text_fields("fixture-multilingual-study")
        arabic = next(row for row in fields if row["field_path"].endswith("term-ar"))
        hebrew = next(row for row in fields if row["field_path"].endswith("term-he"))
        mixed = next(row for row in fields if row["field_path"].endswith("term-mixed-rtl"))
        self.assertEqual(arabic["text_direction"], "rtl")
        self.assertEqual(hebrew["text_direction"], "rtl")
        self.assertEqual(mixed["text_direction"], "rtl")
        self.assertIn("SSTUD", mixed["text_value"])
        self.assertIn("منصة", mixed["text_value"])

    def test_normalization_is_derived_and_does_not_mutate_source(self) -> None:
        self.load_fixture_notes()
        original = self.store.get_note_content("fixture-unicode-normalization")
        decomposed = original["fields"][0]["text"]
        composed = normalise_for_comparison(decomposed, "NFC")
        self.assertNotEqual(decomposed, composed)
        self.assertEqual(composed, "Café")
        self.assertEqual(
            self.store.get_note_content("fixture-unicode-normalization")["fields"][0]["text"],
            decomposed,
        )
        self.assertEqual(normalise_for_comparison("Cafe\u0301", "NFC"), "Café")

    def test_compatibility_and_language_distinctions_are_not_removed_by_default(self) -> None:
        self.load_fixture_notes()
        self.assertNotEqual(normalise_for_comparison("ＡＢＣ"), "ABC")
        self.assertNotEqual(normalise_for_comparison("がくしゅう"), "カクシュウ")
        self.assertTrue(self.store.search_note_text("がくしゅう", language_tag="ja-JP"))
        self.assertFalse(self.store.search_note_text("カクシュウ", language_tag="ja-JP"))
        self.assertTrue(self.store.search_note_text("👩🏽‍💻", language_tag="und"))

    def test_backup_preserves_multilingual_content_and_language_index(self) -> None:
        self.load_fixture_notes()
        before = self.store.list_note_text_fields("fixture-multilingual-study")
        backup = self.store.export_database_backup(self.root / "backup.sqlite3")
        restored = sqlite3.connect(backup)
        try:
            self.assertEqual(restored.execute("PRAGMA integrity_check").fetchone()[0], "ok")
            self.assertEqual(restored.execute("PRAGMA foreign_key_check").fetchall(), [])
            self.assertEqual(
                restored.execute("SELECT count(*) FROM note_text_fields WHERE note_id=?", ("fixture-multilingual-study",)).fetchone()[0],
                len(before),
            )
            content = json.loads(restored.execute(
                "SELECT content_json FROM notes WHERE id=?", ("fixture-unicode-normalization",)
            ).fetchone()[0])
            self.assertEqual(content, self.store.get_note_content("fixture-unicode-normalization"))
        finally:
            restored.close()

    def test_atomic_import_indexes_localized_fields(self) -> None:
        content = {"fields": [{"key": "imported-ja", "text": "日本語", "lang": "ja", "direction": "auto"}]}
        self.store.import_records_atomically({
            "notes": [{"id": "n-import", "deck_id": "d1", "content": content,
                       "created_at": NOW, "updated_at": NOW}],
        })
        results = self.store.search_note_text("日本語", language_tag="ja")
        self.assertEqual([row["note_id"] for row in results], ["n-import"])

    def test_failed_import_rolls_back_note_and_derived_index(self) -> None:
        content = {"fields": [{"key": "rolled-back", "text": "撤回", "lang": "ja", "direction": "auto"}]}
        with self.assertRaises(sqlite3.IntegrityError):
            self.store.import_records_atomically({
                "notes": [{"id": "n-rollback", "deck_id": "d1", "content": content,
                           "created_at": NOW, "updated_at": NOW}],
                "objectives": [{"id": "o-bad", "note_id": "does-not-exist", "skill_key": "recall",
                                "description": "Invalid foreign key", "created_at": NOW}],
            })
        self.assertIsNone(self.store.get_note_content("n-rollback"))
        self.assertEqual(self.store.search_note_text("撤回", language_tag="ja"), [])

    def test_invalid_language_or_direction_is_rejected_before_persistence(self) -> None:
        invalid_tag = {"fields": [{"key": "bad", "text": "text", "lang": "not a tag"}]}
        with self.assertRaises(ValueError):
            self.store.create_note(id="bad-tag", deck_id="d1", content=invalid_tag, now=NOW)
        invalid_direction = {"fields": [{"key": "bad", "text": "نص", "lang": "ar", "direction": "sideways"}]}
        with self.assertRaises(ValueError):
            self.store.create_note(id="bad-direction", deck_id="d1", content=invalid_direction, now=NOW)
        self.assertEqual(self.store.count("notes"), 0)

    def test_schema_v1_is_migrated_and_existing_language_fields_are_indexed(self) -> None:
        content = {"fields": [{"key": "old-ja", "text": "旧データ", "lang": "ja", "direction": "auto"}]}
        self.store.create_note(id="legacy-note", deck_id="d1", content=content, now=NOW)
        self.store.close()
        connection = sqlite3.connect(self.db_path)
        try:
            connection.execute("DROP TABLE note_text_fields")
            connection.execute("UPDATE schema_meta SET schema_version=1 WHERE singleton=1")
            connection.commit()
        finally:
            connection.close()
        self.store = ReferenceStore(self.db_path)
        self.assertEqual(self.store.search_note_text("旧データ", language_tag="ja")[0]["note_id"], "legacy-note")
        connection = sqlite3.connect(self.db_path)
        try:
            self.assertEqual(connection.execute("SELECT schema_version FROM schema_meta WHERE singleton=1").fetchone()[0], 2)
        finally:
            connection.close()


if __name__ == "__main__":
    unittest.main(verbosity=2)
