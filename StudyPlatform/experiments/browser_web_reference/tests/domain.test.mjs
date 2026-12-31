import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { extractLocalizedText } from '../dist/types.js';
import { exactSubstringSearch, normalizeForComparison } from '../dist/search.js';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(await readFile(resolve(here, '../fixtures/multilingual_notes.json'), 'utf8'));
const fields = fixture.notes.flatMap(note => extractLocalizedText(note.content, note.id));

test('extracts every explicitly localized fixture node', () => {
  assert.equal(fields.length, 34);
  assert.equal(new Set(fields.map(field => field.lang)).size, 19);
});

test('preserves script family, field direction and source content', () => {
  const arabic = fields.find(field => field.key === 'term-ar');
  const hebrew = fields.find(field => field.key === 'term-he');
  const mixed = fields.find(field => field.key === 'term-mixed-rtl');
  assert.equal(arabic.direction, 'rtl');
  assert.equal(hebrew.direction, 'rtl');
  assert.match(mixed.text, /SSTUD/);
  assert.equal(fields.find(field => field.key === 'term-zh-hant').lang, 'zh-Hant');
});

test('Japanese exact substring search is filtered by a case-insensitive language tag', () => {
  assert.equal(exactSubstringSearch(fields, '橋を渡る', 'JA-jp').length, 1);
  assert.equal(exactSubstringSearch(fields, '橋を渡る', 'en').length, 0);
});

test('Arabic text search retains and matches its diacritics exactly', () => {
  assert.equal(exactSubstringSearch(fields, 'التَّعَلُّم', 'ar').length, 1);
  assert.equal(exactSubstringSearch(fields, 'التعلم', 'ar').length, 0);
});

test('search does not infer language for untagged fields', () => {
  const untagged = { id: 'plain', noteId: 'n', path: 'field', key: 'field', text: 'plain text', lang: '', direction: 'auto' };
  assert.equal(exactSubstringSearch([untagged], 'plain').length, 1);
  assert.equal(exactSubstringSearch([untagged], 'plain', 'en').length, 0);
});

test('NFC comparison is derived and source text remains unchanged', () => {
  const raw = 'Cafe\u0301';
  const normalized = normalizeForComparison(raw, 'NFC');
  assert.equal(normalized, 'Café');
  assert.notEqual(raw, normalized);
  assert.equal(raw, 'Cafe\u0301');
});

test('compatibility normalization is opt-in and kana distinctions remain', () => {
  assert.equal(normalizeForComparison('ＡＢＣ', 'NFC'), 'ＡＢＣ');
  assert.equal(normalizeForComparison('ＡＢＣ', 'NFKC'), 'ABC');
  assert.notEqual(normalizeForComparison('がくしゅう'), 'カクシュウ');
});

test('supplementary-plane emoji sequence round-trips as one source string', () => {
  const emoji = fields.find(field => field.lang === 'und' && field.text.includes('👩🏽‍💻'));
  assert.ok(emoji);
  assert.equal(emoji.text, '👩🏽‍💻📖');
  assert.ok(JSON.stringify(fixture).includes('👩🏽‍💻')); 
});

test('rejects malformed language tags and invalid direction metadata', () => {
  assert.throws(() => extractLocalizedText({ fields: [{ key: 'bad', text: 'x', lang: 'not a tag' }] }, 'n'), /Malformed language-tag/);
  assert.throws(() => extractLocalizedText({ fields: [{ key: 'bad', text: 'x', lang: 'ar', direction: 'sideways' }] }, 'n'), /Invalid direction/);
});

test('does not infer language for text nodes with no explicit lang property', () => {
  const untagged = extractLocalizedText({ defaultLanguage: 'en', fields: [{ key: 'plain', text: 'unlabeled text' }] }, 'n');
  assert.deepEqual(untagged, []);
});


test('English, Japanese and Arabic UI catalogs expose the same translation keys', async () => {
  const localeDir = resolve(here, '../locales');
  const catalogs = await Promise.all(['en', 'ja', 'ar'].map(async locale =>
    JSON.parse(await readFile(resolve(localeDir, `${locale}.json`), 'utf8'))
  ));
  const expected = Object.keys(catalogs[0]).sort();
  for (const catalog of catalogs.slice(1)) {
    assert.deepEqual(Object.keys(catalog).sort(), expected);
  }
  for (const key of ['known', 'missed', 'filterLanguage', 'datasetMeta', 'flashcardType', 'mcqType', 'localChip', 'scopeText']) {
    for (const catalog of catalogs) assert.equal(typeof catalog[key], 'string');
  }
});


test('rejects duplicate field path/language records instead of silently overwriting the index', () => {
  const duplicate = {
    fields: [
      { key: 'term', text: 'word', lang: 'en' },
      { key: 'term', text: 'another word', lang: 'EN' },
    ],
  };
  assert.throws(() => extractLocalizedText(duplicate, 'n'), /Duplicate localized field path\/language/);
});
