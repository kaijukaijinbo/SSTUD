"""Framework-neutral SQLite persistence spike for StudyPlatform.

This is an experiment, not the selected production persistence layer.
It deliberately models content, objectives, activities, and attempts separately.
"""
from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterable, Iterator, Mapping

SCHEMA_VERSION = 1
VALID_OUTCOMES = {
    "correct_independent",
    "correct_assisted",
    "partially_correct",
    "incorrect",
    "skipped",
    "timed_out",
    "invalid_response",
}

SCHEMA = """
CREATE TABLE IF NOT EXISTS collections (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL CHECK(length(trim(title)) > 0),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS decks (
    id TEXT PRIMARY KEY,
    collection_id TEXT NOT NULL REFERENCES collections(id) ON DELETE RESTRICT,
    parent_deck_id TEXT REFERENCES decks(id) ON DELETE RESTRICT,
    title TEXT NOT NULL CHECK(length(trim(title)) > 0),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
);
CREATE INDEX IF NOT EXISTS ix_decks_collection ON decks(collection_id);

CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    deck_id TEXT NOT NULL REFERENCES decks(id) ON DELETE RESTRICT,
    content_json TEXT NOT NULL CHECK(json_valid(content_json)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    revision INTEGER NOT NULL DEFAULT 1 CHECK(revision > 0),
    deleted_at TEXT
);
CREATE INDEX IF NOT EXISTS ix_notes_deck ON notes(deck_id);

CREATE TABLE IF NOT EXISTS learning_objectives (
    id TEXT PRIMARY KEY,
    note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE RESTRICT,
    skill_key TEXT NOT NULL CHECK(length(trim(skill_key)) > 0),
    description TEXT NOT NULL CHECK(length(trim(description)) > 0),
    created_at TEXT NOT NULL,
    deleted_at TEXT,
    UNIQUE(id, skill_key)
);
CREATE INDEX IF NOT EXISTS ix_objectives_note ON learning_objectives(note_id);

CREATE TABLE IF NOT EXISTS activities (
    id TEXT PRIMARY KEY,
    objective_id TEXT NOT NULL REFERENCES learning_objectives(id) ON DELETE RESTRICT,
    activity_type TEXT NOT NULL CHECK(length(trim(activity_type)) > 0),
    template_version INTEGER NOT NULL CHECK(template_version > 0),
    config_json TEXT NOT NULL CHECK(json_valid(config_json)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(id, objective_id)
);
CREATE INDEX IF NOT EXISTS ix_activities_objective ON activities(objective_id);

CREATE TABLE IF NOT EXISTS attempts (
    id TEXT PRIMARY KEY,
    activity_id TEXT NOT NULL,
    objective_id TEXT NOT NULL,
    skill_key TEXT NOT NULL,
    outcome TEXT NOT NULL CHECK(outcome IN (
        'correct_independent', 'correct_assisted', 'partially_correct',
        'incorrect', 'skipped', 'timed_out', 'invalid_response'
    )),
    response_json TEXT NOT NULL CHECK(json_valid(response_json)),
    evaluation_json TEXT NOT NULL CHECK(json_valid(evaluation_json)),
    evaluator_id TEXT NOT NULL,
    assisted INTEGER NOT NULL CHECK(assisted IN (0, 1)),
    elapsed_ms INTEGER CHECK(elapsed_ms IS NULL OR elapsed_ms >= 0),
    occurred_at TEXT NOT NULL,
    device_id TEXT NOT NULL,
    idempotency_key TEXT NOT NULL UNIQUE,
    FOREIGN KEY(activity_id, objective_id)
        REFERENCES activities(id, objective_id) ON DELETE RESTRICT,
    FOREIGN KEY(objective_id, skill_key)
        REFERENCES learning_objectives(id, skill_key) ON DELETE RESTRICT,
    CHECK(outcome != 'correct_assisted' OR assisted = 1),
    CHECK(outcome != 'correct_independent' OR assisted = 0)
);
CREATE INDEX IF NOT EXISTS ix_attempts_objective_time
    ON attempts(objective_id, occurred_at);
CREATE INDEX IF NOT EXISTS ix_attempts_skill_time
    ON attempts(skill_key, occurred_at);

CREATE TABLE IF NOT EXISTS media_assets (
    id TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL UNIQUE CHECK(length(sha256) = 64),
    relative_path TEXT NOT NULL CHECK(length(trim(relative_path)) > 0),
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL CHECK(size_bytes >= 0),
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS note_media (
    note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE RESTRICT,
    media_id TEXT NOT NULL REFERENCES media_assets(id) ON DELETE RESTRICT,
    relationship TEXT NOT NULL DEFAULT 'attachment',
    PRIMARY KEY(note_id, media_id, relationship)
);

CREATE TABLE IF NOT EXISTS schema_meta (
    singleton INTEGER PRIMARY KEY CHECK(singleton = 1),
    schema_version INTEGER NOT NULL
);
INSERT INTO schema_meta(singleton, schema_version)
VALUES (1, 1)
ON CONFLICT(singleton) DO NOTHING;
"""


def _json(value: Any) -> str:
    try:
        return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    except (TypeError, ValueError) as exc:
        raise ValueError(f"Value is not JSON serializable: {exc}") from exc


class ReferenceStore:
    def __init__(self, db_path: str | Path):
        self.db_path = Path(db_path)
        if str(db_path) != ":memory:":
            self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._memory_connection: sqlite3.Connection | None = None
        self.initialize()

    def _connect(self) -> sqlite3.Connection:
        if str(self.db_path) == ":memory:":
            if self._memory_connection is None:
                self._memory_connection = sqlite3.connect(":memory:")
            conn = self._memory_connection
        else:
            conn = sqlite3.connect(self.db_path, timeout=10.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        conn.execute("PRAGMA busy_timeout = 10000")
        return conn

    @contextmanager
    def transaction(self) -> Iterator[sqlite3.Connection]:
        conn = self._connect()
        try:
            conn.execute("BEGIN IMMEDIATE")
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            if conn is not self._memory_connection:
                conn.close()

    def initialize(self) -> None:
        conn = self._connect()
        try:
            if str(self.db_path) != ":memory:":
                conn.execute("PRAGMA journal_mode = WAL")
            conn.executescript(SCHEMA)
            version = conn.execute(
                "SELECT schema_version FROM schema_meta WHERE singleton=1"
            ).fetchone()[0]
            if version != SCHEMA_VERSION:
                raise RuntimeError(
                    f"Unsupported schema version {version}; expected {SCHEMA_VERSION}"
                )
            conn.commit()
        finally:
            if conn is not self._memory_connection:
                conn.close()

    def create_collection(self, *, id: str, title: str, now: str) -> None:
        with self.transaction() as db:
            db.execute(
                "INSERT INTO collections(id,title,created_at,updated_at) VALUES(?,?,?,?)",
                (id, title, now, now),
            )

    def create_deck(
        self, *, id: str, collection_id: str, title: str,
        now: str, parent_deck_id: str | None = None,
    ) -> None:
        with self.transaction() as db:
            db.execute(
                "INSERT INTO decks(id,collection_id,parent_deck_id,title,created_at,updated_at) "
                "VALUES(?,?,?,?,?,?)",
                (id, collection_id, parent_deck_id, title, now, now),
            )

    def create_note(
        self, *, id: str, deck_id: str, content: Mapping[str, Any], now: str,
    ) -> None:
        with self.transaction() as db:
            db.execute(
                "INSERT INTO notes(id,deck_id,content_json,created_at,updated_at) "
                "VALUES(?,?,?,?,?)",
                (id, deck_id, _json(content), now, now),
            )

    def create_objective(
        self, *, id: str, note_id: str, skill_key: str,
        description: str, now: str,
    ) -> None:
        with self.transaction() as db:
            db.execute(
                "INSERT INTO learning_objectives(id,note_id,skill_key,description,created_at) "
                "VALUES(?,?,?,?,?)",
                (id, note_id, skill_key, description, now),
            )

    def create_activity(
        self, *, id: str, objective_id: str, activity_type: str,
        template_version: int, config: Mapping[str, Any], now: str,
    ) -> None:
        with self.transaction() as db:
            db.execute(
                "INSERT INTO activities(id,objective_id,activity_type,template_version,"
                "config_json,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",
                (id, objective_id, activity_type, template_version, _json(config), now, now),
            )

    def record_attempt(
        self, *, id: str, activity_id: str, objective_id: str, skill_key: str,
        outcome: str, response: Any, evaluation: Mapping[str, Any],
        evaluator_id: str, assisted: bool, elapsed_ms: int | None,
        occurred_at: str, device_id: str, idempotency_key: str,
    ) -> bool:
        if outcome not in VALID_OUTCOMES:
            raise ValueError(f"Unsupported outcome: {outcome}")
        if elapsed_ms is not None and elapsed_ms < 0:
            raise ValueError("elapsed_ms cannot be negative")
        with self.transaction() as db:
            cursor = db.execute(
                "INSERT INTO attempts(id,activity_id,objective_id,skill_key,outcome,"
                "response_json,evaluation_json,evaluator_id,assisted,elapsed_ms,"
                "occurred_at,device_id,idempotency_key) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) "
                "ON CONFLICT(idempotency_key) DO NOTHING",
                (id, activity_id, objective_id, skill_key, outcome, _json(response),
                 _json(evaluation), evaluator_id, int(assisted), elapsed_ms,
                 occurred_at, device_id, idempotency_key),
            )
            return cursor.rowcount == 1

    def import_records_atomically(self, records: Mapping[str, Iterable[Mapping[str, Any]]]) -> None:
        """Import a validated entity batch as one transaction; any error rolls all rows back."""
        order = ("collections", "decks", "notes", "objectives", "activities", "attempts")
        unknown = set(records) - set(order)
        if unknown:
            raise ValueError(f"Unknown record groups: {sorted(unknown)}")
        with self.transaction() as db:
            for group in order:
                for row in records.get(group, ()):
                    if group == "collections":
                        db.execute(
                            "INSERT INTO collections VALUES(?,?,?,?,?)",
                            (row["id"], row["title"], row["created_at"], row["updated_at"], row.get("deleted_at")),
                        )
                    elif group == "decks":
                        db.execute(
                            "INSERT INTO decks VALUES(?,?,?,?,?,?,?)",
                            (row["id"], row["collection_id"], row.get("parent_deck_id"), row["title"],
                             row["created_at"], row["updated_at"], row.get("deleted_at")),
                        )
                    elif group == "notes":
                        db.execute(
                            "INSERT INTO notes VALUES(?,?,?,?,?,?,?)",
                            (row["id"], row["deck_id"], _json(row["content"]), row["created_at"],
                             row["updated_at"], row.get("revision", 1), row.get("deleted_at")),
                        )
                    elif group == "objectives":
                        db.execute(
                            "INSERT INTO learning_objectives VALUES(?,?,?,?,?,?)",
                            (row["id"], row["note_id"], row["skill_key"], row["description"],
                             row["created_at"], row.get("deleted_at")),
                        )
                    elif group == "activities":
                        db.execute(
                            "INSERT INTO activities VALUES(?,?,?,?,?,?,?)",
                            (row["id"], row["objective_id"], row["activity_type"],
                             row["template_version"], _json(row["config"]), row["created_at"], row["updated_at"]),
                        )
                    elif group == "attempts":
                        if row["outcome"] not in VALID_OUTCOMES:
                            raise ValueError(f"Unsupported outcome: {row['outcome']}")
                        db.execute(
                            "INSERT INTO attempts VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
                            (row["id"], row["activity_id"], row["objective_id"], row["skill_key"],
                             row["outcome"], _json(row["response"]), _json(row["evaluation"]),
                             row["evaluator_id"], int(row["assisted"]), row.get("elapsed_ms"),
                             row["occurred_at"], row["device_id"], row["idempotency_key"]),
                        )

    def export_database_backup(self, destination: str | Path) -> Path:
        destination = Path(destination)
        destination.parent.mkdir(parents=True, exist_ok=True)
        temporary = destination.with_suffix(destination.suffix + ".tmp")
        if temporary.exists():
            temporary.unlink()
        source = self._connect()
        target = sqlite3.connect(temporary)
        try:
            source.backup(target)
            target.commit()
        finally:
            target.close()
            if source is not self._memory_connection:
                source.close()
        check = sqlite3.connect(temporary)
        try:
            result = check.execute("PRAGMA integrity_check").fetchone()[0]
            fk_errors = check.execute("PRAGMA foreign_key_check").fetchall()
            if result != "ok" or fk_errors:
                raise RuntimeError(f"Backup verification failed: integrity={result}, fk={fk_errors}")
        finally:
            check.close()
        temporary.replace(destination)
        return destination

    def count(self, table: str) -> int:
        allowed = {"collections", "decks", "notes", "learning_objectives", "activities", "attempts", "media_assets"}
        if table not in allowed:
            raise ValueError("Unknown table")
        conn = self._connect()
        try:
            return int(conn.execute(f"SELECT count(*) FROM {table}").fetchone()[0])
        finally:
            if conn is not self._memory_connection:
                conn.close()

    def list_objectives(self, note_id: str) -> list[dict[str, Any]]:
        conn = self._connect()
        try:
            rows = conn.execute(
                "SELECT id,skill_key,description FROM learning_objectives WHERE note_id=? ORDER BY id",
                (note_id,),
            ).fetchall()
            return [dict(row) for row in rows]
        finally:
            if conn is not self._memory_connection:
                conn.close()

    def close(self) -> None:
        if self._memory_connection is not None:
            self._memory_connection.close()
            self._memory_connection = None
