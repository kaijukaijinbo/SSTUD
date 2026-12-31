import type { UiCatalog } from "./types.js";

const cache = new Map<string, UiCatalog>();

export async function loadCatalog(locale: string): Promise<UiCatalog> {
  const key = locale.toLowerCase();
  const existing = cache.get(key);
  if (existing) return existing;
  const response = await fetch(`./locales/${key}.json`, { cache: "no-store" });
  if (!response.ok) throw new Error(`Unable to load UI locale ${key}: ${response.status}`);
  const catalog = await response.json() as UiCatalog;
  cache.set(key, catalog);
  return catalog;
}

export function applyCatalog(catalog: UiCatalog, locale: string): void {
  const rtl = locale.toLowerCase().startsWith("ar") || locale.toLowerCase().startsWith("he");
  document.documentElement.lang = locale;
  document.documentElement.dir = rtl ? "rtl" : "ltr";
  const mappings: Array<[string, string]> = [
    ["app-subtitle", "subtitle"], ["ui-language-label", "uiLanguage"],
    ["search-label", "search"], ["filter-label", "filterLanguage"],
    ["loading-label", "loading"], ["dataset-meta", "datasetMeta"], ["flashcard-type", "flashcardType"],
    ["mcq-type", "mcqType"], ["media-local-chip", "localChip"],
    ["local-status-label", "saved"], ["prototype-label", "prototype"],
    ["page-heading", "heading"], ["page-description", "description"],
    ["source-label", "source"], ["content-heading", "content"],
    ["search-hint", "searchHint"], ["practice-label", "practice"],
    ["activity-heading", "activity"], ["flashcard-heading", "flashQuestion"],
    ["mcq-heading", "mcqQuestion"], ["recognition-skill", "recognition"],
    ["recognition-skill-2", "meaningRecognition"], ["flashcard-known", "known"],
    ["flashcard-known", "known"], ["flashcard-missed", "missed"], ["attempts-label", "attempts"],
    ["activity-date-label", "localDate"], ["media-label", "media"],
    ["media-heading", "audio"], ["media-note", "mediaNote"],
    ["backup-label", "backup"], ["backup-heading", "backupTitle"],
    ["backup-description", "backupDescription"], ["export-backup", "export"],
    ["import-label", "import"], ["scope-title", "scopeTitle"], ["scope-text", "scopeText"],
  ];
  for (const [elementId, key] of mappings) {
    const element = document.getElementById(elementId);
    if (element && catalog[key]) element.textContent = catalog[key];
  }
  const search = document.getElementById("field-search") as HTMLInputElement | null;
  if (search && catalog.search) { search.placeholder = catalog.search; search.setAttribute("aria-label", catalog.search); }
  const localeSelect = document.getElementById("ui-locale");
  if (localeSelect && catalog.uiLanguage) localeSelect.setAttribute("aria-label", catalog.uiLanguage);
  const filter = document.getElementById("language-filter");
  if (filter && catalog.filterLanguage) filter.setAttribute("aria-label", catalog.filterLanguage);
  const languageFilter = document.getElementById("language-filter") as HTMLSelectElement | null;
  if (languageFilter?.options[0] && catalog.allLanguages) languageFilter.options[0].textContent = catalog.allLanguages;
  const reveal = document.getElementById("reveal-answer");
  if (reveal && catalog.reveal) reveal.textContent = catalog.reveal;
  document.title = `SSTUD — ${catalog.subtitle ?? "Browser Prototype"}`;
}
