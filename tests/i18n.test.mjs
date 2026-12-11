// Checks the translation table that js/main.js applies to index.html.
// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { STRINGS, LANGS, pickInitialLanguage } from '../js/i18n.js';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const keysUsedInPage = [...html.matchAll(/data-i18n(?:-label)?="([^"]+)"/g)].map((m) => m[1]);

test('offers Traditional Chinese, Japanese and English', () => {
  assert.deepEqual([...LANGS].sort(), ['en', 'ja', 'zh-TW']);
});

test('every language translates the same keys, none of them empty', () => {
  const englishKeys = Object.keys(STRINGS.en).sort();
  for (const lang of LANGS) {
    assert.deepEqual(Object.keys(STRINGS[lang]).sort(), englishKeys, lang);
    for (const [key, value] of Object.entries(STRINGS[lang])) {
      assert.ok(value.trim(), `${lang}.${key} is empty`);
    }
  }
});

test('every key the page asks for exists', () => {
  assert.ok(keysUsedInPage.length > 0);
  for (const key of keysUsedInPage) assert.ok(key in STRINGS.en, `missing key: ${key}`);
});

test('the page has a switch button for each language', () => {
  for (const lang of LANGS) assert.match(html, new RegExp(`data-lang="${lang}"`), lang);
});

test('a saved choice wins, and the result is always a supported language', () => {
  assert.equal(pickInitialLanguage('ja', ['en-US']), 'ja');
  for (const input of [[null, []], ['xx', ['fr-FR']], [undefined, ['zh-CN', 'ja-JP']]]) {
    assert.ok(LANGS.includes(pickInitialLanguage(...input)), JSON.stringify(input));
  }
});

test('a first-time visitor gets the first supported browser language', () => {
  assert.equal(pickInitialLanguage(null, ['ja-JP', 'en-US']), 'ja');
  assert.equal(pickInitialLanguage(null, ['fr-FR', 'ja', 'en']), 'ja');
  assert.equal(pickInitialLanguage(null, ['en-GB', 'zh-TW']), 'en');
});

test('every Chinese variant reads the Traditional Chinese page', () => {
  for (const tag of ['zh-TW', 'zh-HK', 'zh-Hant-TW', 'zh-CN', 'zh-Hans', 'zh', 'ZH-tw']) {
    assert.equal(pickInitialLanguage(null, [tag]), 'zh-TW', tag);
  }
});

test('English when nothing matches', () => {
  assert.equal(pickInitialLanguage(null, ['fr-FR', 'ko-KR']), 'en');
  assert.equal(pickInitialLanguage(undefined, []), 'en');
});
