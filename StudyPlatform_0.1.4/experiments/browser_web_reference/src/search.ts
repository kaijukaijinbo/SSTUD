import type { LocalizedTextRecord } from "./types.js";

/** Exact substring matching. Language tags are ASCII BCP 47 identifiers and compared case-insensitively. */
export function exactSubstringSearch(
  fields: LocalizedTextRecord[],
  query: string,
  languageTag = "",
): LocalizedTextRecord[] {
  return fields.filter((field) => {
    const textMatches = !query || field.text.includes(query);
    const languageMatches = !languageTag || field.lang.toLowerCase() === languageTag.toLowerCase();
    return textMatches && languageMatches;
  });
}

/** Derived comparison form only; the caller's original string is never modified. */
export function normalizeForComparison(
  text: string,
  form: "NFC" | "NFD" | "NFKC" | "NFKD" = "NFC",
): string {
  return text.normalize(form);
}
