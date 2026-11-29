import { readFile } from 'node:fs/promises';
import process, { stderr, stdout } from 'node:process';
import { pathToFileURL, URL } from 'node:url';
import { FALLBACK_LOCALE, SUPPORTED_LOCALES } from '../src/locales.js';

/** Valid catalog keys use stable ASCII identifiers, optionally separated by dots. */
const KEY = /^[a-z][a-zA-Z0-9_]*(?:\.[a-z][a-zA-Z0-9_]*)*$/u;

/** Attribute keys append a canonical English display label to a known game field. */
const ATTRIBUTE_KEY = /^(?:arc|gender|guild|magic|mark|race|status)\.[\p{L}\p{N}][\p{L}\p{N}\p{Zs}'’/()._-]*$/u;

/** Placeholders use case-sensitive names enclosed in a single pair of braces. */
const PLACEHOLDER = /\{([a-zA-Z][a-zA-Z0-9]*)\}/gu;

/**
 * Read and validate the shape of one catalog.
 * @param {string} locale Catalog locale.
 * @param {'ui' | 'api' | 'attributes'} area Catalog area.
 * @returns {Promise<Map<string, string>>} Message keys and sorted placeholder names.
 */
async function readCatalog(locale, area) {
  // Resolve relative to the script so the validator works from any directory.
  const path = `locales/${locale}/${area}.json`;
  const parsed = JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), 'utf8'));

  // Consumers look up messages by key in a flat JSON object.
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`${path} must contain a JSON object.`);
  }

  // Require at least one message to detect a missing or incomplete export.
  const entries = Object.entries(parsed);
  if (entries.length === 0) {
    throw new Error(`${path} must include at least one message.`);
  }

  // Keep only the stable placeholder signature needed for parity comparisons.
  const messages = new Map();
  // Attribute keys preserve English spelling, punctuation, and whitespace.
  const keyPattern = area === 'attributes' ? ATTRIBUTE_KEY : KEY;

  for (const [key, message] of entries) {
    // Reject invalid identifiers and content that would render as a blank message.
    if (!keyPattern.test(key) || typeof message !== 'string' || message.trim().length === 0) {
      throw new Error(`${path} contains an invalid or empty message for "${key}".`);
    }

    // Detect unmatched or malformed placeholders ahead of parity checks.
    if (/[{}]/u.test(message.replace(PLACEHOLDER, ''))) {
      throw new Error(`${path} contains invalid placeholder syntax for "${key}".`);
    }

    // Translations may reorder or repeat placeholders while preserving their names.
    const names = [...message.matchAll(PLACEHOLDER)].map((match) => match[1]);
    messages.set(key, [...new Set(names)].sort().join(','));
  }

  // Return validated keys and signatures for cross-locale comparison.
  return messages;
}

/**
 * Compare both message identifiers and placeholder names against the English catalog.
 * @param {Map<string, string>} source English message identifiers.
 * @param {Map<string, string>} translation Target message identifiers.
 * @param {string} path Catalog path for diagnostic messages.
 * @returns {string[]} A description of each contract violation.
 */
export function compareCatalogs(source, translation, path) {
  // Collect all mismatches so translators can fix them in a single pass.
  const violations = [];

  for (const [key, placeholders] of source) {
    // Every key in the English source is part of the consumer contract.
    if (!translation.has(key)) {
      violations.push(`${path} is missing "${key}".`);
      continue;
    }

    // Compare placeholders only once the translated message is present.
    if (translation.get(key) !== placeholders) {
      violations.push(`${path} has different placeholders for "${key}".`);
    }
  }

  for (const key of translation.keys()) {
    // A translated identifier must exist in the English source.
    if (!source.has(key)) {
      violations.push(`${path} adds unknown key "${key}".`);
    }
  }

  return violations;
}

/**
 * Validate each catalog's shape and compare its contract with the English source.
 * @returns {Promise<string[]>} Missing messages, extra messages, or placeholder mismatches.
 */
export async function validateCatalogs() {
  // Keep violations from both applications and every supported locale.
  const violations = [];

  for (const area of ['ui', 'api', 'attributes']) {
    // Read the English contract once per catalog area.
    const source = await readCatalog(FALLBACK_LOCALE, area);

    for (const locale of SUPPORTED_LOCALES) {
      // The source is already validated and comparing it to itself adds no evidence.
      if (locale === FALLBACK_LOCALE) {
        continue;
      }

      // Validate the individual catalog before checking its cross-locale contract.
      const translation = await readCatalog(locale, area);
      violations.push(...compareCatalogs(source, translation, `locales/${locale}/${area}.json`));
    }
  }

  return violations;
}

/** Validate the checked-in catalogs and report each mismatch on stderr. */
async function run() {
  const violations = await validateCatalogs();

  // Signal a failed validation to scripts and show every parity mismatch.
  if (violations.length) {
    stderr.write(`${violations.join('\n')}\n`);
    return 1;
  }

  // Emit a single success line for local checks and CI logs.
  stdout.write('All Fairy Codex translation catalogs are valid.\n');
  return 0;
}

// Run the command only when this module is the CLI entry point.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    // Apply the result after asynchronous file reads complete.
    process.exitCode = await run();
  } catch (error) {
    // Give invalid JSON and unreadable files the same nonzero exit status.
    stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
