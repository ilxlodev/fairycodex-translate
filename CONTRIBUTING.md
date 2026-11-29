# Contributing to Fairy Codex translations

Open an issue for substantial wording or catalog changes. Include the
locale, message key, and screen or API response so maintainers can reproduce
the problem. Base a focused pull request on the default branch, reference
the issue when applicable, and list the checks you ran.

Add or remove a message in all three locales in the same change. Preserve
the English catalog's placeholders and keep JSON keys stable. In
`attributes.json`, keep both the field prefix and canonical English value
in every locale key. Review new copy in the appropriate application and use English for source comments,
documentation, and review descriptions. Document new functions with JSDoc.
Run `npm run check` before committing.

## Commit messages

Use the [Angular commit convention](https://github.com/angular/angular/blob/main/contributing-docs/commit-message-guidelines.md).

```text
feat(translate): add shared localization catalogs

Provide English, Spanish, and Catalan copy for both Fairy Codex applications.
```

Use `build`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, or `test`.
The scope is optional. Use `translate` for changes to this package. Start
the summary with a lowercase imperative verb and omit terminal punctuation.
Separate the body with a blank line. For commits other than `docs`, include
a body of at least 20 characters explaining the motivation. Put applicable
issue references and migration notes in the footer. Use a `BREAKING CHANGE:`
footer for incompatible changes.

## Versioning

Update the package version and lockfile together in release changes.
Follow [Semantic Versioning](https://semver.org/). Treat message keys,
placeholder names, locale identifiers, and exported paths as the public
contract. Wording corrections are patch changes and compatible additions
are minor changes. During development under `0.x`, coordinate incompatible
catalog changes with both consumers and record the migration. From `1.0.0`
onward, incompatible changes require a major release.
