# Fairy Codex translations

This repository is the source of truth for the text shown by the Fairy Codex
client and API. It uses [Semantic Versioning](https://semver.org/).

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

Version `0.2.0` adds `locales/<locale>/attributes.json` for Classic feedback.
Keys pair a game field with its canonical English database value, such as
`status.Alive` or `arc.Galuna Island`. The client displays the translated
label. The backend uses the canonical values and numeric debut-arc order
to compare guesses.

Version `0.3.0` adds the six mode names and instructions under `mode.*`.
Use `mode.character` for the Classic entry on the mode menu and retain
`daily.character` for the Character column. The API provides separate
prompts for Image, Missing, and Hint Ladder. The UI also carries localized
legend labels, release notes, and the fan-project attribution statement.

Version `0.4.0` adds character editor labels for linked content, audio
uploads and playback, and field-level manga overrides. The daily board uses
separate Anime and Manga labels for the two progress variants. Add new
editor labels and API messages to all three locale catalogs before syncing
either consumer.

Version `0.5.0` adds a help panel for each game, the credits and contact
copy, and the daily victory and sharing labels. The help catalog stores
each list of steps as a multiline string so the application can render
one item per line. Keep the Classic clue thresholds aligned with the API
and preserve the named attempt, mode, and date placeholders shared by
the victory and share templates.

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
