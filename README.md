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
| `index.html` | The game, walkthrough, Help and install steps |
| `version.js` | Version number and what's-new notes |
| `sw.js` | Offline play and updates |
| `manifest.webmanifest`, `icon-*.png` | Home screen name and icon |
| `font-*.woff2` | Fonts |

Fonts: Chango and Nunito, used under the SIL Open Font License.
