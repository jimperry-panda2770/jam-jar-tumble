# Jam Jar Tumble

A free falling-piece puzzle game for phones, tablets and computers. Match 4 or more jelly drops to melt them, set off bombs, zigzags and paint, and keep the jar from filling up.

**Play:** https://jimperry-panda2770.github.io/jam-jar-tumble/

It installs to the home screen and works offline. There are no accounts, no ads and no tracking. Scores, the game in progress and settings are saved only on the player's own device.

## Changing the game

`main` is what people play, so nothing goes there directly. Each change gets its own branch and pull request, and merging publishes it. When a file people download changes, raise the version in `version.js` and `CHANGELOG.md`, or players won't get it. Players see what's new and install it when they tap **Update now**.

`npm ci`, then `npm run checks` for the quick checks, or `npm test` for everything. [docs/testing.md](docs/testing.md) explains them, and [docs/how-it-works.md](docs/how-it-works.md) says what is saved and what is sent.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The screens and their looks |
| `game.js` | Playing, saving, themes and backups |
| `menus.css` | The light and dark colors of cards, menus and pop-ups |
| `kit.js`, `kit.css`, `working.js`, `working.css` | The shared kit from PWA-Template, the same in every app: menus, help, feedback, updates, sharing, read aloud and messages |
| `back.js`, `back.css`, `snapshot.js` | Also from the shared kit: the phone's Back button, and the picture for feedback |
| `names.js` | The names from the shared kit that the game uses |
| `version.js` | Version number, what's-new notes and web addresses |
| `saves.js` | Warns when saving fails, and keeps a copy of a damaged save. The same in every app that has it |
| `vote.js`, `vote.css` | Vote on ideas. The list comes from the App Feedback script. The same in every app that has it |
| `sw.js` | Offline play and updates |
| `CLAUDE.md`, `.claude/`, `.github/`, `docs/`, `scripts/`, `tests/` | Rules, checks, tests and guides. Never downloaded by players |
| `manifest.webmanifest`, `icon-*.png` | Home screen name and icon |
| `qr.svg` | The code people scan to open the game |
| `font-*.woff2`, `fonts-license.txt` | Fonts and their license |

## Credits

Made by Jim Perry and Claude, an AI made by Anthropic. With thanks to the makers of the Chango and Nunito fonts (SIL Open Font License).
