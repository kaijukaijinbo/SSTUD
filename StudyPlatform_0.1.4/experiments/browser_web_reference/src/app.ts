import type { BackupPayload, LocalizedTextRecord, MultilingualFixture, UiCatalog } from "./types.js";
import {
  DATABASE_NAME,
  STORE_NAMES,
  countRecords,
  exportBackup,
  getAll,
  openDatabase,
  removeDatabase,
  restoreBackup,
  saveAttempt,
  seedDatabase,
  type AttemptRecord,
  type LocalDatabase,
} from "./storage.js";
import { applyCatalog, loadCatalog } from "./locales.js";
import { exactSubstringSearch, normalizeForComparison } from "./search.js";

const isAutomatedTest = new URLSearchParams(window.location.search).get("test") === "1";
const databaseName = isAutomatedTest
  ? `${DATABASE_NAME}-test-${crypto.randomUUID()}`
  : DATABASE_NAME;

const byId = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Required UI element #${id} was not found`);
  return element as T;
};

const fieldList = byId<HTMLDivElement>("field-list");
const searchInput = byId<HTMLInputElement>("field-search");
const languageFilter = byId<HTMLSelectElement>("language-filter");
const localeSelect = byId<HTMLSelectElement>("ui-locale");
const attemptsCount = byId<HTMLElement>("attempt-count");
const fieldCount = byId<HTMLElement>("field-count");
const testOutput = byId<HTMLElement>("test-results");

let db: LocalDatabase;
let allFields: LocalizedTextRecord[] = [];
let catalog: UiCatalog = {};
let currentLocale = "en";
let activityStartedAt = Date.now();

function setText(id: string, value: string): void {
  byId<HTMLElement>(id).textContent = value;
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function populateLanguageFilter(fields: LocalizedTextRecord[]): void {
  const current = languageFilter.value;
  languageFilter.replaceChildren(new Option(catalog.allLanguages ?? "All languages", ""));
  const languages = [...new Set(fields.map((field) => field.lang))].sort((a, b) => a.localeCompare(b));
  for (const language of languages) languageFilter.add(new Option(language, language));
  if (languages.some((language) => language.toLowerCase() === current.toLowerCase())) {
    languageFilter.value = current;
  }
}

function appendMixedDirectionText(target: HTMLElement, field: LocalizedTextRecord): void {
  // Isolate the Latin product identifier inside the mixed RTL example.
  const marker = "SSTUD";
  if (field.direction === "rtl" && field.text.includes(marker)) {
    const parts = field.text.split(marker);
    target.append(document.createTextNode(parts[0]));
    const isolate = document.createElement("bdi");
    isolate.dir = "ltr";
    isolate.textContent = marker;
    target.append(isolate, document.createTextNode(parts.slice(1).join(marker)));
  } else {
    target.textContent = field.text;
  }
}

function renderFields(fields: LocalizedTextRecord[]): void {
  const query = searchInput.value;
  const language = languageFilter.value;
  const results = exactSubstringSearch(fields, query, language);
  fieldList.replaceChildren();
  fieldList.setAttribute("aria-busy", "false");
  fieldCount.textContent = `${results.length} ${catalog.fieldCount ?? "fields"}`;

  if (results.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = catalog.noResults ?? "No exact matches were found.";
    fieldList.append(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const field of results) {
    const card = document.createElement("article");
    card.className = "localized-field";
    card.dataset.fieldPath = field.path;

    const head = document.createElement("div");
    head.className = "field-head";
    const key = document.createElement("span");
    key.className = "field-key";
    key.textContent = field.key;
    const languageTag = document.createElement("span");
    languageTag.className = "field-lang";
    languageTag.textContent = field.lang;
    head.append(key, languageTag);

    const value = document.createElement("p");
    value.className = "field-value";
    value.lang = field.lang;
    value.dir = field.direction ?? "auto";
    value.setAttribute("translate", "no");
    appendMixedDirectionText(value, field);
    card.append(head, value);
    fragment.append(card);
  }
  fieldList.append(fragment);
}

async function changeLocale(locale: string): Promise<void> {
  const nextCatalog = await loadCatalog(locale);
  catalog = nextCatalog;
  currentLocale = locale;
  localeSelect.value = locale;
  applyCatalog(catalog, locale);
  renderFields(allFields);
  setText("activity-count", catalog.activityCount ?? "2 activities");
  setText("local-date", new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date()));
}

async function updateAttemptCount(): Promise<void> {
  const count = await countRecords(db, "attempts");
  attemptsCount.textContent = new Intl.NumberFormat(currentLocale).format(count);
}

async function recordActivityAttempt(
  activityId: string,
  objectiveId: string,
  skillKey: string,
  outcome: AttemptRecord["outcome"],
  response: unknown,
  assisted: boolean,
  evaluatorId: string,
): Promise<void> {
  const attempt: AttemptRecord = {
    id: crypto.randomUUID(),
    idempotencyKey: crypto.randomUUID(),
    activityId,
    objectiveId,
    skillKey,
    outcome,
    response,
    evaluation: { outcome, evaluatorId, prototype: true },
    evaluatorId,
    assisted,
    elapsedMs: Math.max(0, Date.now() - activityStartedAt),
    occurredAt: new Date().toISOString(),
    deviceId: "browser-local-profile",
  };
  await saveAttempt(db, attempt);
  await updateAttemptCount();
  activityStartedAt = Date.now();
}

async function downloadBackup(): Promise<void> {
  const backup = await exportBackup(db);
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `sstud-browser-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  setText("backup-feedback", catalog.backupDone ?? "Backup exported.");
}

async function importBackupFile(file: File): Promise<void> {
  const parsed = JSON.parse(await file.text()) as BackupPayload;
  await restoreBackup(db, parsed);
  allFields = await getAll<LocalizedTextRecord>(db, "textFields");
  populateLanguageFilter(allFields);
  renderFields(allFields);
  await updateAttemptCount();
  setText("backup-feedback", catalog.restoreDone ?? "Backup restored.");
}

function configureInteractions(): void {
  searchInput.addEventListener("input", () => renderFields(allFields));
  languageFilter.addEventListener("change", () => renderFields(allFields));
  localeSelect.addEventListener("change", () => {
    void changeLocale(localeSelect.value).catch(showError);
  });

  const reveal = byId<HTMLButtonElement>("reveal-answer");
  const answer = byId<HTMLParagraphElement>("flashcard-answer");
  const rating = byId<HTMLDivElement>("flashcard-rating");
  reveal.addEventListener("click", () => {
    const willShow = answer.hidden;
    answer.hidden = !willShow;
    rating.hidden = !willShow;
    reveal.setAttribute("aria-expanded", String(willShow));
    reveal.textContent = willShow ? (catalog.hide ?? "Hide answer") : (catalog.reveal ?? "Reveal answer");
  });
  byId<HTMLButtonElement>("flashcard-known").addEventListener("click", () => {
    void recordActivityAttempt("activity-flashcard", "objective-meaning", "meaning_recall", "correct_independent", "学習", false, "self-report").then(() => {
      rating.hidden = true;
      answer.hidden = true;
      reveal.setAttribute("aria-expanded", "false");
      reveal.textContent = catalog.reveal ?? "Reveal answer";
    }).catch(showError);
  });
  byId<HTMLButtonElement>("flashcard-missed").addEventListener("click", () => {
    void recordActivityAttempt("activity-flashcard", "objective-meaning", "meaning_recall", "incorrect", "学習", false, "self-report").then(() => {
      rating.hidden = true;
      answer.hidden = true;
      reveal.setAttribute("aria-expanded", "false");
      reveal.textContent = catalog.reveal ?? "Reveal answer";
    }).catch(showError);
  });

  for (const choice of document.querySelectorAll<HTMLButtonElement>(".choice")) {
    choice.addEventListener("click", () => {
      const correct = choice.dataset.correct === "true";
      for (const option of document.querySelectorAll<HTMLButtonElement>(".choice")) {
        option.classList.remove("correct", "incorrect");
        option.disabled = true;
      }
      choice.classList.add(correct ? "correct" : "incorrect");
      setText("mcq-feedback", correct ? (catalog.correct ?? "Correct.") : (catalog.incorrect ?? "Not quite."));
      void recordActivityAttempt(
        "activity-mcq", "objective-mcq", "meaning_recognition",
        correct ? "correct_assisted" : "incorrect", choice.textContent ?? "",
        true, "single-choice-exact",
      ).catch(showError);
    });
  }

  byId<HTMLButtonElement>("export-backup").addEventListener("click", () => {
    void downloadBackup().catch(showError);
  });
  byId<HTMLInputElement>("import-backup").addEventListener("change", (event) => {
    const file = (event.currentTarget as HTMLInputElement).files?.[0];
    if (file) void importBackupFile(file).catch(showError);
  });
}

function showError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  setText("backup-feedback", `Error: ${message}`);
  if (isAutomatedTest) finishTest(false, message);
}

function finishTest(passed: boolean, message: string): void {
  const report = {
    status: passed ? "PASS" : "FAIL",
    message,
    browser: navigator.userAgent,
    scriptFamilies: 11,
    languageTags: [...new Set(allFields.map((field) => field.lang))].length,
    localizedFields: allFields.length,
  };
  testOutput.hidden = false;
  testOutput.textContent = JSON.stringify(report, null, 2);
  document.body.dataset.teststatus = passed ? "passed" : "failed";
  (window as Window & { __SSTUD_TEST_REPORT__?: typeof report }).__SSTUD_TEST_REPORT__ = report;
}

async function runBrowserSelfTest(): Promise<void> {
  const expectedJapanese = exactSubstringSearch(allFields, "橋を渡る", "JA-jp");
  assert(expectedJapanese.length === 1, "Japanese substring search or case-insensitive language filter failed");
  assert(exactSubstringSearch(allFields, "橋を渡る", "en").length === 0, "Language filter did not isolate English");
  assert(exactSubstringSearch(allFields, "التَّعَلُّم", "ar").length > 0, "Arabic marked text search failed");
  assert(allFields.length === 34, `Expected 34 explicitly localized text nodes; received ${allFields.length}`);
  assert(new Set(allFields.map((field) => field.lang)).size === 19, "Expected 19 distinct stored language tags");
  assert(allFields.some((field) => field.direction === "rtl" && field.lang === "he"), "Hebrew RTL metadata is missing");
  assert(allFields.some((field) => field.direction === "rtl" && field.text.includes("SSTUD")), "Mixed RTL/Latin fixture is missing");
  assert(allFields.some((field) => field.lang === "und" && field.text.includes("👩🏽‍💻")), "Supplementary-plane emoji fixture is missing");

  const japaneseField = allFields.find((field) => field.path.endsWith("example-ja.sentence"));
  assert(japaneseField?.text === "橋を渡る。", "Japanese example text was not indexed");
  const decomposed = "Cafe\u0301";
  const composed = normalizeForComparison(decomposed, "NFC");
  assert(decomposed !== composed && composed === "Café", "Browser NFC normalization assertion failed");
  assert(decomposed === "Cafe\u0301", "Original source text unexpectedly changed");

  const arabicField = document.querySelector<HTMLElement>('.field-value[lang="ar"]');
  assert(arabicField?.dir === "rtl", "Rendered Arabic field does not expose RTL direction");
  const mixedField = document.querySelector<HTMLElement>('.field-value[lang="ar"][dir="rtl"] bdi[dir="ltr"]');
  assert(mixedField?.textContent === "SSTUD", "Mixed-direction Latin identifier is not isolated with BDI");

  await changeLocale("ar");
  assert(document.documentElement.lang === "ar" && document.documentElement.dir === "rtl", "Arabic UI locale/direction switch failed");
  assert(byId("page-heading").textContent?.includes("لغات"), "Arabic UI translation did not load");
  await changeLocale("ja");
  assert(document.documentElement.getAttribute("lang") === "ja" && document.documentElement.getAttribute("dir") === "ltr", "Japanese UI locale switch failed");
  assert(byId("page-heading").textContent?.includes("ノート"), "Japanese UI translation did not load");
  await changeLocale("en");

  await recordActivityAttempt("activity-flashcard", "objective-meaning", "meaning_recall", "correct_independent", "学習", false, "browser-self-test");
  assert(await countRecords(db, "attempts") === 1, "Attempt record did not persist");

  const backup = await exportBackup(db);
  assert(backup.format === "sstud-browser-backup" && backup.stores.notes.length === 2, "Backup export missed source notes");
  const restoreName = `${databaseName}-restore`;
  const restoreDb = await openDatabase(restoreName);
  try {
    await restoreBackup(restoreDb, backup);
    assert(await countRecords(restoreDb, "notes") === 2, "Restore note count mismatch");
    assert(await countRecords(restoreDb, "attempts") === 1, "Restore attempt count mismatch");
    assert(await countRecords(restoreDb, "textFields") === 34, "Restore multilingual index count mismatch");
    const restoredFields = await getAll<LocalizedTextRecord>(restoreDb, "textFields");
    assert(exactSubstringSearch(restoredFields, "橋を渡る", "ja-JP").length === 1, "Restored multilingual text was not searchable");
  } finally {
    restoreDb.close();
    await removeDatabase(restoreName);
  }

  const invalidBackup = { format: "sstud-browser-backup", version: 99, stores: {} } as unknown as BackupPayload;
  let invalidRejected = false;
  try {
    await restoreBackup(db, invalidBackup);
  } catch {
    invalidRejected = true;
  }
  assert(invalidRejected, "Invalid backup version was not rejected");
  assert(await countRecords(db, "notes") === 2, "Invalid backup modified the source database");

  finishTest(true, "IndexedDB round-trip, multilingual indexing/search, RTL/BDI DOM, UI localisation, attempt recording and backup/restore checks passed.");
}

async function main(): Promise<void> {
  db = await openDatabase(databaseName);
  const response = await fetch("./fixtures/multilingual_notes.json", { cache: "no-store" });
  if (!response.ok) throw new Error(`Unable to load the multilingual fixture (${response.status})`);
  const fixture = await response.json() as MultilingualFixture;
  if (await countRecords(db, "notes") === 0) await seedDatabase(db, fixture);
  allFields = await getAll<LocalizedTextRecord>(db, "textFields");
  populateLanguageFilter(allFields);
  configureInteractions();
  await changeLocale("en");
  setText("activity-count", catalog.activityCount ?? "2 activities");
  await updateAttemptCount();
  const media = (await getAll<Record<string, unknown>>(db, "media"))[0];
  if (media) {
    setText("media-language", String(media.languageTag));
  }

  if (isAutomatedTest) {
    testOutput.hidden = false;
    testOutput.textContent = "Running browser checks…";
    await runBrowserSelfTest();
  }
}

void main().catch((error: unknown) => {
  showError(error);
  if (isAutomatedTest && document.body.dataset.teststatus !== "failed") {
    finishTest(false, error instanceof Error ? error.message : String(error));
  }
});
