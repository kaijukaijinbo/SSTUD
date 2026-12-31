export function extractLocalizedText(content, noteId) {
    const found = [];
    const seenIds = new Set();
    const joinPath = (base, part) => base ? `${base}.${part}` : part;
    const walk = (value, path = "") => {
        if (Array.isArray(value)) {
            value.forEach((child, index) => {
                const key = isRecord(child) && typeof child.key === "string"
                    ? child.key
                    : String(index);
                walk(child, joinPath(path, key));
            });
            return;
        }
        if (!isRecord(value))
            return;
        if ("text" in value && "lang" in value) {
            if (typeof value.text !== "string")
                throw new Error(`Localized text at ${path || "text"} must be a string`);
            if (typeof value.lang !== "string" || !LANGUAGE_TAG_PATTERN.test(value.lang)) {
                throw new Error(`Malformed language-tag syntax at ${path || "text"}`);
            }
            if (value.direction !== undefined && !isDirection(value.direction)) {
                throw new Error(`Invalid direction at ${path || "text"}`);
            }
            const fieldPath = path || (typeof value.key === "string" ? value.key : "text");
            const direction = isDirection(value.direction) ? value.direction : "auto";
            const id = `${noteId}:${fieldPath}:${value.lang.toLowerCase()}`;
            if (seenIds.has(id))
                throw new Error(`Duplicate localized field path/language at ${fieldPath}`);
            seenIds.add(id);
            found.push({
                id,
                noteId,
                path: fieldPath,
                key: typeof value.key === "string" ? value.key : fieldPath,
                text: value.text,
                lang: value.lang,
                direction,
            });
            for (const [key, child] of Object.entries(value)) {
                if (!["text", "lang", "direction", "key"].includes(key)) {
                    walk(child, joinPath(fieldPath, key));
                }
            }
            return;
        }
        for (const [key, child] of Object.entries(value)) {
            if (key !== "key")
                walk(child, joinPath(path, key));
        }
    };
    walk(content);
    return found;
}
const LANGUAGE_TAG_PATTERN = /^(?:[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*|[xXiI](?:-[A-Za-z0-9]{1,8})+)$/;
function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isDirection(value) {
    return value === "ltr" || value === "rtl" || value === "auto";
}
