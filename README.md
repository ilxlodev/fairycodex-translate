# Fairy Codex translations

This repository is the source of truth for the text shown by the Fairy Codex
client and API. It starts at version `0.1.0` and uses [Semantic Versioning](https://semver.org/).

## Catalogs

| Locale | Language |
| --- | --- |
| `en-US` | English |
| `es-ES` | Spanish |
| `ca-ES` | Catalan |

Each locale provides `locales/<locale>/ui.json` for client text and
`locales/<locale>/api.json` for API error messages and game prompts. Both
catalogs contain flat objects with stable identifiers and UTF-8 text. The
English catalogs define the keys and any named placeholders. Keep these
names unchanged in other languages, even when words appear in a different
order. For example, `{playerName}` always refers to the same runtime value.

Pass an individual locale tag to `resolveLocale` to obtain the closest
published language. The function accepts `es-CA` as a compatibility alias
for `ca-ES` and falls back to `en-US` for unsupported or invalid tags.

## Use by the applications

The client and API keep copies of the catalogs they need so their builds
can run independently. After changing the source catalogs, run the
consumer's localization sync script with this checkout alongside the
consumer, then review and commit the resulting JSON changes there. Record
the translations revision used for the build when coordinating a release.

Node ESM consumers can load this package from a local checkout and import
its JSON and locale resolver directly.

```javascript
import { resolveLocale } from 'fairycodex-translate';
import catalan from 'fairycodex-translate/locales/ca-ES/ui.json' with { type: 'json' };

console.log(resolveLocale('es-CA'), catalan['daily.title']);
```

## Verify changes

See the [source guide](docs/source-guide.md) for the locale resolver,
catalog validator, test cases, and lint rules by line range.

With Node.js 22.13 or Node.js 24 and later, run the following in this repository.

```sh
npm ci
npm run check
npm pack --dry-run
```
