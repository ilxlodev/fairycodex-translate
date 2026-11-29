/** Locale used when Fairy Codex has no catalog for the requested language. */
export const FALLBACK_LOCALE = 'en-US';

/** Canonical locale tags published by this package. */
export const SUPPORTED_LOCALES = Object.freeze(['en-US', 'es-ES', 'ca-ES']);

/** Map supported language families to their available regional translations. */
const LANGUAGE_DEFAULTS = new Map(
  SUPPORTED_LOCALES.map((locale) => [locale.split('-')[0], locale]),
);

/**
 * Resolve a single language tag to a published catalog.
 * @param {unknown} requested Requested language tag, such as `ca-ES`.
 * @returns {string} Canonical Fairy Codex locale.
 */
export function resolveLocale(requested) {
  // Preferences can come from storage or network requests, so guard the input type.
  if (typeof requested !== 'string') {
    return FALLBACK_LOCALE;
  }

  // Trim storage artifacts and compare the legacy identifier without case sensitivity.
  const tag = requested.trim().toLowerCase();

  // Keep the app's original Catalan identifier as a compatibility alias.
  if (tag === 'es-ca') {
    return 'ca-ES';
  }

  try {
    // Extract the language only after the entire tag passes BCP 47 syntax validation.
    const { language } = new Intl.Locale(tag);
    // Match one published regional catalog per supported language.
    return LANGUAGE_DEFAULTS.get(language) ?? FALLBACK_LOCALE;
  } catch (error) {
    // Invalid user-supplied tags receive the default catalog.
    if (error instanceof RangeError) {
      return FALLBACK_LOCALE;
    }

    // Surface unexpected runtime errors to the caller for diagnosis.
    throw error;
  }
}
