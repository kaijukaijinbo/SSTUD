import { extractLocalizedText } from "./types.js";
export const DATABASE_NAME = "sstud-browser-reference";
export const STORE_NAMES = [
    "notes", "objectives", "activities", "attempts", "media", "textFields", "settings",
];
export async function openDatabase(name = DATABASE_NAME) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(name, 1);
        request.onupgradeneeded = () => {
            const db = request.result;
            for (const storeName of STORE_NAMES) {
                if (!db.objectStoreNames.contains(storeName)) {
                    const store = db.createObjectStore(storeName, { keyPath: "id" });
                    if (storeName === "textFields")
                        store.createIndex("byLanguage", "lang", { unique: false });
                    if (storeName === "attempts")
                        store.createIndex("byIdempotencyKey", "idempotencyKey", { unique: true });
                }
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("Unable to open IndexedDB"));
        request.onblocked = () => reject(new Error("IndexedDB open was blocked by another tab"));
    });
}
function transactionComplete(transaction) {
    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed"));
        transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction aborted"));
    });
}
function requestValue(request) {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
    });
}
export async function getAll(db, storeName) {
    const transaction = db.transaction(storeName, "readonly");
    const done = transactionComplete(transaction);
    const result = await requestValue(transaction.objectStore(storeName).getAll());
    await done;
    return result;
}
export async function countRecords(db, storeName) {
    const transaction = db.transaction(storeName, "readonly");
    const done = transactionComplete(transaction);
    const result = await requestValue(transaction.objectStore(storeName).count());
    await done;
    return result;
}
export async function seedDatabase(db, fixture) {
    const transaction = db.transaction([...STORE_NAMES], "readwrite");
    const done = transactionComplete(transaction);
    const notesStore = transaction.objectStore("notes");
    const objectivesStore = transaction.objectStore("objectives");
    const activitiesStore = transaction.objectStore("activities");
    const mediaStore = transaction.objectStore("media");
    const textStore = transaction.objectStore("textFields");
    const now = new Date().toISOString();
    for (const note of fixture.notes) {
        const stored = { id: note.id, content: note.content, createdAt: now, updatedAt: now };
        notesStore.put(stored);
        for (const field of extractLocalizedText(note.content, note.id))
            textStore.put(field);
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
export async function saveAttempt(db, attempt) {
    const transaction = db.transaction("attempts", "readwrite");
    const done = transactionComplete(transaction);
    transaction.objectStore("attempts").add(attempt);
    await done;
}
export async function exportBackup(db) {
    // Read every store in one readonly transaction so the backup is a consistent snapshot.
    const transaction = db.transaction([...STORE_NAMES], "readonly");
    const done = transactionComplete(transaction);
    const requests = STORE_NAMES.map(async (storeName) => [
        storeName,
        await requestValue(transaction.objectStore(storeName).getAll()),
    ]);
    const entries = await Promise.all(requests);
    await done;
    const stores = Object.fromEntries(entries);
    return {
        format: "sstud-browser-backup",
        version: 1,
        exportedAt: new Date().toISOString(),
        stores,
    };
}
export async function restoreBackup(db, backup) {
    if (backup.format !== "sstud-browser-backup" || backup.version !== 1 || !backup.stores) {
        throw new Error("Unsupported backup format or version");
    }
    for (const storeName of STORE_NAMES) {
        const rows = backup.stores[storeName];
        if (!Array.isArray(rows))
            throw new Error(`Backup is missing the ${storeName} store`);
        const ids = new Set();
        const idempotencyKeys = new Set();
        for (const [index, row] of rows.entries()) {
            if (typeof row !== "object" || row === null || Array.isArray(row)) {
                throw new Error(`Backup ${storeName}[${index}] is not a record`);
            }
            const id = row.id;
            if (typeof id !== "string" || id.length === 0) {
                throw new Error(`Backup ${storeName}[${index}] has no valid id`);
            }
            if (ids.has(id))
                throw new Error(`Backup ${storeName} contains duplicate id ${id}`);
            ids.add(id);
            if (storeName === "attempts") {
                const key = row.idempotencyKey;
                if (typeof key !== "string" || key.length === 0) {
                    throw new Error(`Backup attempts[${index}] has no idempotency key`);
                }
                if (idempotencyKeys.has(key))
                    throw new Error("Backup contains duplicate attempt idempotency keys");
                idempotencyKeys.add(key);
            }
        }
    }
    const transaction = db.transaction([...STORE_NAMES], "readwrite");
    const done = transactionComplete(transaction);
    for (const storeName of STORE_NAMES) {
        const store = transaction.objectStore(storeName);
        store.clear();
        for (const row of backup.stores[storeName])
            store.put(row);
    }
    await done;
}
export async function removeDatabase(name) {
    await new Promise((resolve, reject) => {
        const request = indexedDB.deleteDatabase(name);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error ?? new Error("Unable to delete test database"));
        request.onblocked = () => reject(new Error("Test database deletion was blocked"));
    });
}
export function readLocalizedFields(note) {
    return extractLocalizedText(note.content, note.id);
}
