import type { BackupPayload, FixtureNote, LocalizedTextRecord, MultilingualFixture } from "./types.js";
import { extractLocalizedText } from "./types.js";

export const DATABASE_NAME = "sstud-browser-reference";
export const STORE_NAMES = [
  "notes", "objectives", "activities", "attempts", "media", "textFields", "settings",
] as const;
export type StoreName = typeof STORE_NAMES[number];
export type LocalDatabase = IDBDatabase;

export interface AttemptRecord {
  id: string;
  idempotencyKey: string;
  activityId: string;
  objectiveId: string;
  skillKey: string;
  outcome: "correct_independent" | "correct_assisted" | "partially_correct" | "incorrect" | "skipped" | "timed_out" | "invalid_response";
  response: unknown;
  evaluation: Record<string, unknown>;
  evaluatorId: string;
  assisted: boolean;
  elapsedMs: number;
  occurredAt: string;
  deviceId: string;
}

export interface StoredNote {
  id: string;
  content: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export async function openDatabase(name = DATABASE_NAME): Promise<LocalDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      for (const storeName of STORE_NAMES) {
        if (!db.objectStoreNames.contains(storeName)) {
          const store = db.createObjectStore(storeName, { keyPath: "id" });
          if (storeName === "textFields") store.createIndex("byLanguage", "lang", { unique: false });
          if (storeName === "attempts") store.createIndex("byIdempotencyKey", "idempotencyKey", { unique: true });
        }
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Unable to open IndexedDB"));
    request.onblocked = () => reject(new Error("IndexedDB open was blocked by another tab"));
  });
}

function transactionComplete(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed"));
    transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction aborted"));
  });
}

function requestValue<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

export async function getAll<T = Record<string, unknown>>(
  db: LocalDatabase,
  storeName: StoreName,
): Promise<T[]> {
  const transaction = db.transaction(storeName, "readonly");
  const done = transactionComplete(transaction);
  const result = await requestValue(transaction.objectStore(storeName).getAll()) as T[];
  await done;
  return result;
}

export async function countRecords(db: LocalDatabase, storeName: StoreName): Promise<number> {
  const transaction = db.transaction(storeName, "readonly");
  const done = transactionComplete(transaction);
  const result = await requestValue(transaction.objectStore(storeName).count());
  await done;
  return result;
}

export async function seedDatabase(db: LocalDatabase, fixture: MultilingualFixture): Promise<void> {
  const transaction = db.transaction([...STORE_NAMES], "readwrite");
  const done = transactionComplete(transaction);
  const notesStore = transaction.objectStore("notes");
  const objectivesStore = transaction.objectStore("objectives");
  const activitiesStore = transaction.objectStore("activities");
  const mediaStore = transaction.objectStore("media");
  const textStore = transaction.objectStore("textFields");
  const now = new Date().toISOString();

  for (const note of fixture.notes) {
    const stored: StoredNote = { id: note.id, content: note.content, createdAt: now, updatedAt: now };
    notesStore.put(stored);
    for (const field of extractLocalizedText(note.content, note.id)) textStore.put(field);
  }

  const primaryNote = fixture.notes[0];
  const objectiveRecords = [
    { id: "objective-meaning", noteId: primaryNote.id, skillKey: "meaning_recall", description: "Recall the meaning without answer choices" },
    { id: "objective-mcq", noteId: primaryNote.id, skillKey: "meaning_recognition", description: "Recognise the meaning from answer choices" },
  ];
  objectiveRecords.forEach((record) => objectivesStore.put(record));
  activitiesStore.put({ id: "activity-flashcard", objectiveId: "objective-meaning", activityType: "flashcard", templateVersion: 1, config: { prompt: "学習", answer: "Learning" } });
  activitiesStore.put({ id: "activity-mcq", objectiveId: "objective-mcq", activityType: "single_choice", templateVersion: 1, config: { answer: "Learning", choices: ["Learning", "Transportation", "Sleep"] } });
  mediaStore.put({ id: "media-audio-ja-001", kind: "audio", languageTag: "ja-JP", mimeType: "audio/ogg", durationMs: 1800, source: "metadata-only-fixture" });
  await done;
}

export async function saveAttempt(db: LocalDatabase, attempt: AttemptRecord): Promise<void> {
  const transaction = db.transaction("attempts", "readwrite");
  const done = transactionComplete(transaction);
  transaction.objectStore("attempts").add(attempt);
  await done;
}

export async function exportBackup(db: LocalDatabase): Promise<BackupPayload> {
  // Read every store in one readonly transaction so the backup is a consistent snapshot.
  const transaction = db.transaction([...STORE_NAMES], "readonly");
  const done = transactionComplete(transaction);
  const requests = STORE_NAMES.map(async (storeName) => [
    storeName,
    await requestValue(transaction.objectStore(storeName).getAll()),
  ] as const);
  const entries = await Promise.all(requests);
  await done;
  const stores = Object.fromEntries(entries) as Record<string, unknown[]>;
  return {
    format: "sstud-browser-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    stores,
  };
}

export async function restoreBackup(db: LocalDatabase, backup: BackupPayload): Promise<void> {
  if (backup.format !== "sstud-browser-backup" || backup.version !== 1 || !backup.stores) {
    throw new Error("Unsupported backup format or version");
  }
  for (const storeName of STORE_NAMES) {
    const rows = backup.stores[storeName];
    if (!Array.isArray(rows)) throw new Error(`Backup is missing the ${storeName} store`);
    const ids = new Set<string>();
    const idempotencyKeys = new Set<string>();
    for (const [index, row] of rows.entries()) {
      if (typeof row !== "object" || row === null || Array.isArray(row)) {
        throw new Error(`Backup ${storeName}[${index}] is not a record`);
      }
      const id = (row as Record<string, unknown>).id;
      if (typeof id !== "string" || id.length === 0) {
        throw new Error(`Backup ${storeName}[${index}] has no valid id`);
      }
      if (ids.has(id)) throw new Error(`Backup ${storeName} contains duplicate id ${id}`);
      ids.add(id);
      if (storeName === "attempts") {
        const key = (row as Record<string, unknown>).idempotencyKey;
        if (typeof key !== "string" || key.length === 0) {
          throw new Error(`Backup attempts[${index}] has no idempotency key`);
        }
        if (idempotencyKeys.has(key)) throw new Error("Backup contains duplicate attempt idempotency keys");
        idempotencyKeys.add(key);
      }
    }
  }
  const transaction = db.transaction([...STORE_NAMES], "readwrite");
  const done = transactionComplete(transaction);
  for (const storeName of STORE_NAMES) {
    const store = transaction.objectStore(storeName);
    store.clear();
    for (const row of backup.stores[storeName]) store.put(row);
  }
  await done;
}

export async function removeDatabase(name: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error ?? new Error("Unable to delete test database"));
    request.onblocked = () => reject(new Error("Test database deletion was blocked"));
  });
}

export function readLocalizedFields(note: FixtureNote): LocalizedTextRecord[] {
  return extractLocalizedText(note.content, note.id);
}
