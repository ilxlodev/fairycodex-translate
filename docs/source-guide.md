# Source guide

The ranges follow each source file in order and account for comments,
delimiters, and blank lines alongside the operations they describe.

## `src/locales.js`

| Lines | Purpose |
| --- | --- |
| 1–6 | Export the English fallback and freeze the published locale list so consumers cannot change it. |
| 7–11 | Index each locale by its language subtag so regional variants can share the available catalog. |
| 12–17 | Document the unknown input and canonical result, then expose the resolver. |
| 18–25 | Send non-string values to the fallback. Trim and lowercase strings before matching. |
| 26–30 | Recognize the legacy Catalan alias before the general Spanish-language lookup. |
| 31–36 | Use the Intl parser to validate the complete tag and look up the language, falling back for unsupported languages. |
| 37–45 | Convert invalid-tag range errors to English and propagate unexpected runtime errors. |

## `scripts/validate.js`

| Lines | Purpose |
| --- | --- |
| 1–5 | Import UTF-8 filesystem reading, process output, URL handling, and the shared locale contract. |
| 6–14 | Define dotted message keys, attribute keys with canonical English labels, and case-sensitive single-brace placeholders. |
| 15–25 | Document the reader inputs and output. Resolve the catalog path relative to the module, read it, and decode its JSON. |
| 26–41 | Require a nonempty flat object, allocate a map for the signatures, and choose the key syntax for this catalog. |
| 42–47 | Iterate over entries and reject invalid identifiers, non-string messages, and whitespace-only values. |
| 48–52 | Strip valid placeholders and reject leftover braces to catch malformed placeholders. |
| 53–61 | Extract names, deduplicate and sort them to ignore repeated occurrences and ordering, then return the comparison map. |
| 62–72 | Document the comparison parameters and initialize a list that can report several violations at once. |
| 73–79 | Check each English key. Report missing target keys and skip their placeholder comparison. |
| 80–85 | Compare signatures for existing translations and report any difference in placeholder names. |
| 86–95 | Flag target keys absent from English and return the complete diagnostic list. |
| 96–107 | Document the full validator and read the English baseline once for each of the UI, API, and attribute catalogs. |
| 108–113 | Visit every supported locale and skip the already validated English source. |
| 114–122 | Validate each remaining catalog, accumulate parity diagnostics, and return them to the caller. |
| 123–132 | Run validation for the command line. Report parity errors to stderr and return a failure status. |
| 133–137 | Print a success line to stdout and return status zero. |
| 138–148 | Run the CLI only when directly invoked. Assign the asynchronous exit status and handle unreadable or malformed catalogs. |

## `test/catalogs.test.js`

| Lines | Purpose |
| --- | --- |
| 1–7 | Import strict assertions, the test runner, file and URL helpers, and the validator and resolver under test. |
| 8–16 | Define successful locale cases covering case normalization, whitespace in the legacy alias, regional variants, and a language-only tag. |
| 17–20 | Assert that each input resolves to the published locale specified in its test case. |
| 21–27 | Verify that missing, non-string, unsupported, and malformed values switch to English. |
| 28–32 | Build comparison maps with a changed placeholder, a missing English key, and an unexpected translated key. |
| 33–39 | Assert the exact diagnostic for each of the three violations. |
| 40–44 | Validate the actual published UI, API, and attribute catalogs and require an empty diagnostic list. |
| 45–55 | Resolve a published catalog relative to the test module and decode its UTF-8 JSON. |
| 56–65 | Require a localized title and description for every menu mode in every supported locale. |
| 66–71 | Check that the Classic title remains distinct from its Character column and that the fan disclaimer names Kodansha. |
| 72–80 | Require each of the additional server prompt keys in every API catalog. |
| 81–97 | List the editor, audio, and release-note labels used by the character and gameplay variant changes. |
| 98–108 | Verify those labels in all three catalogs. Check the audio formats and upload limit and distinguish the Anime and Manga selectors. |
| 109–121 | Read each localized help catalog and require a mode introduction, a multiline procedure, and an example for all six games. |
| 122–128 | Check that the introductions differ by mode and verify the numerical order of the three Classic clue thresholds. |
| 129–135 | Verify the victory, navigation, settings, and credits labels in all supported locales. |
| 136–142 | Require the named attempt placeholder and the three mode, date, and attempt fields used in the share message. |

## `eslint.config.js`

| Lines | Purpose |
| --- | --- |
| 1–3 | Import ESLint's recommended JavaScript rules and flat configuration helpers. |
| 4–7 | Share one configuration across the repository, exclude generated cache and coverage files, and apply the recommended baseline. |
| 8–15 | Require strict equality, block `var`, and prefer `const` for bindings that are never reassigned. |
