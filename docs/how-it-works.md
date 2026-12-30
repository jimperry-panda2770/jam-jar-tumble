# How Jam Jar Tumble works

General guides, such as branches, versions, publishing and recovery, are in [PWA-Template](https://github.com/jimperry-panda2770/PWA-Template/tree/main/docs). This page covers only what is particular to this game.

## What is saved, and where

Everything is on this device. There are no accounts. **Only a backup file survives clearing the browser's data.**

| Name | Holds |
| --- | --- |
| `jamjar-game` | The jar in progress. Empty text when there is none |
| `jamjar-game.damaged` | A copy of a jar that couldn't be read, so it isn't lost |
| `jamjar-best`, `jamjar-best-relaxed` | The best score at each speed |
| `jamjar-speed`, `jamjar-sound`, `jamjar-look` | Settings: speed, sound, and theme with text size, contrast, and System, Light or Dark for menus (`mode`, new in 1.6.0) |
| `jamjar-specials` | `hold` or `tap`, for how a special is set off. Missing or empty means Tap. New in 1.7.0 |
| `jamjar-tour`, `jamjar-ver` | Whether the walkthrough was seen, and the version last opened |
| `jam-jar-tumble.version` | The version last opened, to say "Updated to version X" once |
| `jam-jar-tumble.stars`, `.phone`, `.outbox` | The last rating, a random number for this device, and feedback waiting to be sent |
| `jam-jar-tumble.voter`, `.votes`, `.votes.draft`, `.votes.wait`, `.ideas` | Voting |

**The game's own names start with `jamjar-`, and the shared parts' start with `jam-jar-tumble.`** Never "fix" this. A renamed place looks empty to the game.

All our apps share one web address and one storage area, so the beginning of each name keeps them apart.

### The shape of a jar

```
{ easy, grid, piece: { x, y, cells }, next, score, level, melted, pace, chain, turn, full, slow, hints, since, gap, zs, zg, ps, pg }
```

- `grid` is 17 rows of 9 places, from the top. The first 3 rows are above the glass. Each place is `null`, or `{ c, o }`.
- `c` is what it is: 0 to 4 are flavors, 5 a bomb, 6 a zigzag and 7 paint. `o` is only for the falling movement.
- `easy` means the jar was ever Relaxed. `pace` is the falling speed, 1 to 11.
- `since`, `zs` and `ps` count pieces since the last bomb, zigzag and paint. `gap`, `zg` and `pg` say when the next one comes.

The jar was once 7 places wide and 15 rows tall. `start()` makes an older jar bigger, and nothing in it is lost. Keep that.

### Changing it is high risk

Files and links are different from what is on the device: `take()` rebuilds them from known parts only, and never lowers a best score. Before any change:

1. Add a test that opens a jar saved by the published version, and see it fail.
2. Teach the game the new part, in `take()` and in the backup too. Keep reading the old one.
3. Compare the jar and every score afterward.

## What leaves the device

| To | When | What is sent |
| --- | --- | --- |
| The App Feedback script (Google) | When someone presses Send | Stars, kind, comment, the version and random numbers. Unless unticked, the screen, score, level, speed and settings. Only when ticked, a picture of the game |
| The App Feedback script (Google) | When someone opens or sends Vote on ideas | To open it, only the game's name. To vote, the thumbs and random numbers |

The tests check each of these. A new address needs Jim's approval, and goes in both `hosts` in `scripts/app-facts.js` and the policy in `index.html`.

## Offline use and updates

`sw.js` keeps a copy of every file under the game's version. A new version downloads in the background and waits for **Update now**. During a game, a gold dot on Pause waits instead. A download that fails is dropped, and the old version keeps working.

Any change to a file people download needs a higher version. Otherwise it never reaches their devices.

## How it differs from the template

- It has the shared kit, with `names.js` for the kit's names it uses, and `menus.css` for the colors of cards, menus and pop-ups.
- Its own saving code, with storage names that don't match its id.
- Most looks are inside `index.html`, so the security policy allows inline styles. It never allows inline code.
- The QR code is a picture, `qr.svg`. It has to be made again if the game's address ever changes.
