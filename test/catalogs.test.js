import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { URL } from 'node:url';
import { compareCatalogs, validateCatalogs } from '../scripts/validate.js';
import { SUPPORTED_LOCALES, resolveLocale } from '../src/locales.js';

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

/** Guard the full checked-in UI, API, and game attribute catalogs. */
test('published catalogs have consistent keys and placeholders', async () => {
  assert.deepEqual(await validateCatalogs(), []);
});

/**
 * Read the same versioned UTF-8 catalog that consumers copy into their builds.
 * @param {string} locale A supported locale tag.
 * @param {'ui' | 'api'} area The catalog area.
 * @returns {Promise<Record<string, string>>} Parsed message keys and labels.
 */
async function loadCatalog(locale, area) {
  const file = new URL(`../locales/${locale}/${area}.json`, import.meta.url);
  return JSON.parse(await readFile(file, 'utf8'));
}

/** Exercise the mode menu and separate Classic column label in every locale. */
test('all localized catalogs expose the six mode titles and instructions', async () => {
  const modes = ['character', 'technique', 'quote', 'image', 'missing', 'ladder'];

  for (const locale of SUPPORTED_LOCALES) {
    const ui = await loadCatalog(locale, 'ui');
    for (const mode of modes) {
      assert.ok(ui[`mode.${mode}`], `${locale} mode.${mode}`);
      assert.ok(ui[`mode.${mode}Subtitle`], `${locale} mode.${mode}Subtitle`);
    }

    assert.notEqual(ui['mode.character'], ui['daily.character']);
    assert.match(ui['footer.disclaimer'], /Kodansha/u);
  }
});

/** Keep the three additional server prompts available independently of the interface. */
test('each API catalog supplies the additional daily prompts', async () => {
  for (const locale of SUPPORTED_LOCALES) {
    const api = await loadCatalog(locale, 'api');
    for (const mode of ['image', 'missing', 'ladder']) {
      assert.ok(api[`${mode}_prompt`], `${locale} ${mode}_prompt`);
    }
  }
});

/** Require the identifiers shared by the character editor, daily board, and release notes. */
test('every locale describes the character editor and the two gameplay variants', async () => {
  const keys = [
    'admin.characterProfile',
    'admin.baseValue',
    'admin.fieldMangaOnly',
    'admin.useMangaOverride',
    'admin.mangaValue',
    'admin.audioFile',
    'admin.audioInvalid',
    'admin.playAudio',
    'admin.pauseAudio',
    'releaseNotes.editor',
    'releaseNotes.variants',
  ];

  for (const locale of SUPPORTED_LOCALES) {
    const ui = await loadCatalog(locale, 'ui');
    for (const key of keys) {
      assert.ok(ui[key], `${locale} ${key}`);
    }

    assert.match(ui['admin.audioFormats'], /WAV \(PCM\).*MP3.*4 MiB/u);
    assert.ok(ui['daily.animeVariant'] && ui['daily.mangaVariant']);
    assert.notEqual(ui['daily.animeVariant'], ui['daily.mangaVariant']);
  }
});

/** Match all six help keys to distinct mode instructions in every language. */
test('daily game help covers every mode and preserves Classic clue thresholds', async () => {
  const modes = ['character', 'technique', 'quote', 'image', 'missing', 'ladder'];

  for (const locale of SUPPORTED_LOCALES) {
    const ui = await loadCatalog(locale, 'ui');
    const introductions = new Set();
    for (const mode of modes) {
      introductions.add(ui[`help.${mode}.intro`]);
      assert.match(ui[`help.${mode}.steps`], /\S\n\S/u, `${locale} ${mode} help steps`);
      assert.ok(ui[`help.${mode}.example`], `${locale} ${mode} help example`);
    }

    assert.ok(!introductions.has(undefined));
    assert.equal(introductions.size, modes.length);
    assert.match(ui['help.character.steps'], /\b6\b[^\n]*\b12\b[^\n]*\b20\b/u);
  }
});

/** Check the victory labels and the data needed by the share text. */
test('daily victory and sharing templates retain their required labels and fields', async () => {
  for (const locale of SUPPORTED_LOCALES) {
    const ui = await loadCatalog(locale, 'ui');
    assert.ok(ui['daily.victoryTitle'] && ui['daily.victoryGuessed']);
    assert.ok(ui['daily.yesterday'] && ui['daily.nextMode'] && ui['nav.statistics']);
    assert.ok(ui['account.effects'] && ui['info.creditsBody'] && ui['info.contactBody']);
    assert.deepEqual(ui['daily.solvedIn'].match(/\{[a-z]+\}/gu), ['{attempts}']);
    assert.deepEqual(
      ui['daily.shareText'].match(/\{[a-z]+\}/gu).sort(),
      ['{attempts}', '{date}', '{mode}'],
    );
  }
});
