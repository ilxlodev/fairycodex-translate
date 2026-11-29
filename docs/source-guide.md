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
| 6–11 | Define the dotted key syntax and the case-sensitive single-brace placeholder syntax. |
| 12–22 | Document the reader inputs and output. Resolve the catalog path relative to the module, read it, and decode its JSON. |
| 23–36 | Require a nonempty flat object and allocate a map to collect its validated message signatures. |
| 37–42 | Iterate over entries and reject invalid identifiers, non-string messages, and whitespace-only values. |
| 43–47 | Strip valid placeholders and reject leftover braces to catch malformed placeholders. |
| 48–56 | Extract names, deduplicate and sort them to ignore repeated occurrences and ordering, then return the comparison map. |
| 57–67 | Document the comparison parameters and initialize a list that can report several violations at once. |
| 68–74 | Check each English key. Report missing target keys and skip their placeholder comparison. |
| 75–80 | Compare signatures for existing translations and report any difference in placeholder names. |
| 81–90 | Flag target keys absent from English and return the complete diagnostic list. |
| 91–102 | Document the full validator and read the English baseline once for each of the UI and API catalogs. |
| 103–108 | Visit every supported locale and skip the already validated English source. |
| 109–117 | Validate each remaining catalog, accumulate parity diagnostics, and return them to the caller. |
| 118–127 | Run validation for the command line. Report parity errors to stderr and return a failure status. |
| 128–132 | Print a success line to stdout and return status zero. |
| 133–143 | Run the CLI only when directly invoked. Assign the asynchronous exit status and handle unreadable or malformed catalogs. |

## `test/catalogs.test.js`

| Lines | Purpose |
| --- | --- |
| 1–5 | Import Node's strict assertions and test runner along with the validator and resolver under test. |
| 6–14 | Define successful locale cases covering case normalization, whitespace in the legacy alias, regional variants, and a language-only tag. |
| 15–18 | Assert that each input resolves to the published locale specified in its test case. |
| 19–25 | Verify that missing, non-string, unsupported, and malformed values switch to English. |
| 26–30 | Build small comparison maps with a changed placeholder, a missing English key, and an unexpected translation key. |
| 31–37 | Assert the exact diagnostic for each of the three violations. |
| 38–41 | Validate the actual published UI and API catalogs and require an empty diagnostic list. |

## `eslint.config.js`

| Lines | Purpose |
| --- | --- |
| 1–3 | Import ESLint's recommended JavaScript rules and flat configuration helpers. |
| 4–7 | Share one configuration across the repository, exclude generated cache and coverage files, and apply the recommended baseline. |
| 8–15 | Require strict equality, block `var`, and prefer `const` for bindings that are never reassigned. |
