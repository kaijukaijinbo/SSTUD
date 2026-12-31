/** Exact substring matching. Language tags are ASCII BCP 47 identifiers and compared case-insensitively. */
export function exactSubstringSearch(fields, query, languageTag = "") {
    return fields.filter((field) => {
        const textMatches = !query || field.text.includes(query);
        const languageMatches = !languageTag || field.lang.toLowerCase() === languageTag.toLowerCase();
        return textMatches && languageMatches;
    });
}
/** Derived comparison form only; the caller's original string is never modified. */
export function normalizeForComparison(text, form = "NFC") {
    return text.normalize(form);
}
