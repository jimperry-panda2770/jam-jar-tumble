# Jam Jar Tumble

A free falling-piece puzzle game for phones, tablets and computers. Match 4 or more jelly drops to melt them, set off bombs, zigzags and paint, and keep the jar from filling up.

**Play:** https://jimperry-panda2770.github.io/jam-jar-tumble/

It installs to the home screen and works offline. There are no accounts, no ads and no tracking. Scores, the game in progress and settings are saved only on the player's own device.

## Turning on the website (once)

1. In this repository, open **Settings > Pages**.
2. Under **Build and deployment**, set Source to **Deploy from a branch**.
3. Choose the **main** branch and the **/ (root)** folder, then **Save**. The address above usually works within a few minutes.

## Publishing an update

1. Open `version.js`. Raise the version number (for example `1.0.0` to `1.1.0`) and add a note at the top of the list saying what changed.
2. Choose **Add file > Upload files**, add every changed file **together with `version.js`**, and commit once.
3. Players see "An update is ready" with your notes the next time they open the game online. It installs when they tap **Update now**.

If `version.js` is not changed, players do not see an update message.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The screens and their looks |
| `game.js` | Playing, saving, themes and backups |
| `kit.js`, `kit.css` | Parts shared with the other apps: help, feedback, updates, sharing, read aloud |
| `version.js` | Version number, what's-new notes and web addresses |
| `saves.js` | Warns when saving fails, and keeps a copy of a damaged save. The same in every app that has it |
| `vote.js`, `vote.css` | Vote on ideas. The list comes from the App Feedback script. The same in every app that has it |
| `sw.js` | Offline play and updates |
| `manifest.webmanifest`, `icon-*.png` | Home screen name and icon |
| `qr.svg` | The code people scan to open the game |
| `font-*.woff2`, `fonts-license.txt` | Fonts and their license |

## Credits

Made by Jim Perry and Claude, an AI made by Anthropic. With thanks to the makers of the Chango and Nunito fonts (SIL Open Font License).
