# Changelog

What changed in each version, for developers. People playing the game see the notes in `version.js` instead.
The newest version is first, and must match `version` in `version.js`. The checks fail if it doesn't.

Use these headings when they apply: Added, Changed, Fixed, Removed, Security, **Saved data** (any change to what is stored, and how it is upgraded).

Versions up to 1.5.0 were copied from `version.js` when this file was started.

## [1.9.0] - 2027-01-01

### Added
- `npm run check:standards`, with `scripts/standards.json`, `scripts/standards-here.json` and `docs/standards.md`. It says which of our standards the game doesn't have yet. It warns, and never stops a merge.

### Changed
- **Shared kit 2.3.0**, from 2.2.3. The walkthrough uses `Kit.walk()` instead of its own card, buttons and styles. The moving pictures are the same.
- The steps about Left, Right and Turn show those buttons, because the sheet covers the real ones.
- The phone's Back button closes the walkthrough, as in every app with the kit. Before, it went back a step.
- Two of the game's own rules in `menus.css` stay on top of the kit's. Short messages show over the score, because above the playing buttons they cover How to play and More on the card. The walkthrough's title and icons stay on one line with the largest text, where the kit starts a second one.
- A newer shared kit shows as a warning on a pull request.

### Saved data
- No change.

## [1.8.0] - 2027-01-01

### Changed
- **Shared kit 2.2.3**, from 2.2.1: `kit.js`, `kit.css` and `snapshot.js`. Messages close with a tap or Escape and can be read aloud, and the picture for feedback shows theme swatches and checkboxes.
- The walkthrough follows the shared standard: title and icons on one line, Read aloud, Feedback and an X inside it, and Back, "3 of 6" and Next fixed at the bottom. Only the step scrolls. The last button is Finish, and goes back to the card instead of starting a game.
- `#ktoast` sits over the score, in `menus.css`, because messages can now be tapped and would have covered the buttons for playing.
- **Show me the walkthrough** in Help is now **Show me around**, as in our other apps.

### Saved data
- No change.

## [1.7.0] - 2026-12-30

### Added
- **Use specials with: Tap or Hold**, in Settings. Tap is the standard, and works as before. With Hold, `step()` counts 450 ms while the finger stays on a special, and `draw()` fills a ring around it.
- Tests for holding, canceling, the setting, and backups with and without it.

### Saved data
- New name `jamjar-specials`, `tap` or `hold`. A missing, empty or odd value means Tap.
- A backup has `specials: 'hold'` only when Hold is on. Backups without it bring back Tap, and older versions ignore it.

## [1.6.0] - 2026-12-30

### Added
- PWA-Template's shared kit 2.2.1: `kit.js` and `kit.css` in place of the game's older ones, with `back.js`, `back.css` and `snapshot.js`. `names.js` holds the kit's names that the game uses.
- The phone's Back button, in `goBack()` and `depth()` in `game.js`.
- System, Light and Dark for cards, menus and pop-ups, in `menus.css`. The kitchen and the jar keep their theme.
- Feedback sends `details`: the screen, score, level, speed and settings. People see it and can untick it. It can also send a picture. `pictures: 'open'`, because the game never shows anything personal.
- Tests for all of it, and accessibility tests with dark menus.

### Changed
- The game's dialog is `#ksheet`, and the walkthrough's buttons are `wskip`, `wback` and `wnext`. The kit uses `hn` and `hs` itself.
- The read aloud button on the cards is 44 pixels, not 40.

### Fixed
- Help can be searched. The search box shared its name with a walkthrough button.

### Saved data
- `jamjar-look` has a new part, `mode`: `auto`, `light` or `dark`. Without it, or in an older backup, it is `auto`. Everything else is the same.

## [1.5.0] - 2026-12-30

### Changed
- Vote on ideas, under More: give a thumbs up or a thumbs down to ideas for the game. You have only a few thumbs up, so pick the ones you want most.
- The same screen shows what’s planned and what’s already here. The list can change every Sunday.
- Votes send your thumbs and a random number for your phone, so each phone counts once. No name or email.
- For developers: rules, automatic checks and tests. No file that people download changed for this.

## [1.4.0] - 2026-12-29

### Changed
- Under Feedback, choose Comment when it isn’t an idea, a problem or a question.

## [1.3.2] - 2026-12-29

### Changed
- The game rests while it’s paused or on the start screen, so it uses less battery.
- A warning shows if your phone can’t save. Before, you weren’t told.
- If a save is ever damaged, a copy is put aside and a message tells you.
- The feedback screen and Help now say that feedback includes a random number for your phone. It always did, and it isn’t your name or email.

## [1.3.1] - 2026-12-26

### Changed
- Sending feedback and checking for updates show a message until they’re finished.
- A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.

## [1.3.0] - 2026-12-26

### Changed
- Choose Relaxed or Normal on the start screen, when you pause, or in Settings. Relaxed drops pieces more slowly and never gets very fast.
- Relaxed also gives you longer to slide a piece after it lands.
- Feeling rushed? Switch to Relaxed in the middle of a jar.
- Each speed keeps its own best score. The best score you have now is your Normal one.
- At either speed, swipe down to land a piece right away.
- More of our apps is now its own choice in the menu. It opens the list of all our apps.
- Credits is now called About this app. It still shows who made it.

## [1.2.1] - 2026-12-26

### Changed
- The read aloud button is now a letter A with sound waves, so it doesn’t look like a volume switch.

## [1.2.0] - 2026-12-26

### Changed
- Six themes for the kitchen, tablecloth and buttons: Picnic, Berry, Citrus, Midnight, Mint and Fantastic. Jelly colors stay the same.
- Feedback and Help are now at the top, beside Sound. Feedback also takes a star rating. No name or email needed.
- Share the game with a link or a code to scan, and share your score when the jar fills up.
- Save a backup of your best score, unfinished jar and settings, and bring it back on any phone.
- Four text sizes and high contrast for menus and messages, in Settings.
- Help has a search box and fits on one screen, and any screen can read itself aloud.
- Credits, with a link to all of our apps.
- The update message now shows which version you have and which one is ready.

## [1.1.0] - 2026-12-25

### Changed
- Played the old Claude version? Follow the link on its “We’ve moved” page and your best score and unfinished game come with you.

## [1.0.0] - 2026-12-25

### Added
- Jam Jar Tumble has its own home on the web. Put it on your phone and play without a signal.
- Step-by-step help for installing it on Android, iPhone or a computer.
- A new Help menu covers the controls, scoring, specials and saving.
- When the game is updated, you’ll see what changed and choose when to install it.
