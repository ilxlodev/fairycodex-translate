import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareCatalogs, validateCatalogs } from '../scripts/validate.js';
import { resolveLocale } from '../src/locales.js';

/** Cover canonical identifiers, common regional variants, and the compatibility alias. */
test('resolveLocale selects the published language catalog', () => {
  for (const [input, expected] of [
    ['EN-us', 'en-US'],
    [' es-CA ', 'ca-ES'],
    ['es-MX', 'es-ES'],
    ['ca-AD', 'ca-ES'],
    ['ca', 'ca-ES'],
  ]) {
    assert.equal(resolveLocale(input), expected);
  }
});

/** Unknown and malformed identifiers receive the English translation. */
test('resolveLocale falls back to English', () => {
  for (const input of [undefined, null, ['ca-ES'], 'xx-XX', 'es-!', '']) {
    assert.equal(resolveLocale(input), 'en-US');
  }
});

/** Any missing, unexpected, or incompatible key must produce a diagnostic. */
test('compareCatalogs reports message contract violations', () => {
  const english = new Map([['common.greeting', 'name'], ['common.farewell', '']]);
  const translated = new Map([['common.greeting', 'player'], ['common.extra', '']]);

  assert.deepEqual(compareCatalogs(english, translated, 'example.json'), [
    'example.json has different placeholders for "common.greeting".',
    'example.json is missing "common.farewell".',
    'example.json adds unknown key "common.extra".',
  ]);
});

/** Guard the full checked-in catalog contract used by both applications. */
test('published catalogs have consistent keys and placeholders', async () => {
  assert.deepEqual(await validateCatalogs(), []);
});
