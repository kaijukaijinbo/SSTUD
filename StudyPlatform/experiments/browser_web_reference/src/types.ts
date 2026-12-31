export type TextDirection = "ltr" | "rtl" | "auto";

export interface LocalizedTextField {
  key: string;
  text: string;
  lang: string;
  direction?: TextDirection;
}

export interface LocalizedTextRecord extends LocalizedTextField {
  id: string;
  noteId: string;
  path: string;
}

export interface FixtureNote {
  id: string;
  content: Record<string, unknown>;
}

export interface MultilingualFixture {
  fixture_version: number;
  description: string;
  coverage: Array<{ family: string; languages: string[] }>;
  notes: FixtureNote[];
}

export interface UiCatalog {
  [key: string]: string;
}

export interface BackupPayload {
  format: "sstud-browser-backup";
  version: 1;
  exportedAt: string;
  stores: Record<string, unknown[]>;
}

export function extractLocalizedText(
  content: unknown,
  noteId: string,
): LocalizedTextRecord[] {
  const found: LocalizedTextRecord[] = [];
  const seenIds = new Set<string>();

  const joinPath = (base: string, part: string): string =>
    base ? `${base}.${part}` : part;

  const walk = (value: unknown, path = ""): void => {
    if (Array.isArray(value)) {
      value.forEach((child, index) => {
        const key = isRecord(child) && typeof child.key === "string"
          ? child.key
          : String(index);
        walk(child, joinPath(path, key));
      });
      return;
    }

    if (!isRecord(value)) return;

    if ("text" in value && "lang" in value) {
      if (typeof value.text !== "string") throw new Error(`Localized text at ${path || "text"} must be a string`);
      if (typeof value.lang !== "string" || !LANGUAGE_TAG_PATTERN.test(value.lang)) {
        throw new Error(`Malformed language-tag syntax at ${path || "text"}`);
      }
      if (value.direction !== undefined && !isDirection(value.direction)) {
        throw new Error(`Invalid direction at ${path || "text"}`);
      }
      const fieldPath = path || (typeof value.key === "string" ? value.key : "text");
      const direction = isDirection(value.direction) ? value.direction : "auto";
      const id = `${noteId}:${fieldPath}:${value.lang.toLowerCase()}`;
      if (seenIds.has(id)) throw new Error(`Duplicate localized field path/language at ${fieldPath}`);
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
      if (key !== "key") walk(child, joinPath(path, key));
    }
  };

  walk(content);
  return found;
}

const LANGUAGE_TAG_PATTERN = /^(?:[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*|[xXiI](?:-[A-Za-z0-9]{1,8})+)$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDirection(value: unknown): value is TextDirection {
  return value === "ltr" || value === "rtl" || value === "auto";
}
