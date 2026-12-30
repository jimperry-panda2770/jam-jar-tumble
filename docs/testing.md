# Testing

## The commands

| Command | What it checks | Time |
| --- | --- | --- |
| `npm run check:syntax` | Every JavaScript and JSON file can be read | Seconds |
| `npm run lint` | Common code mistakes and unsafe habits (ESLint) | Seconds |
| `npm run check:pwa` | Manifest, icons, offline list, links, version, security policy | Seconds |
| `npm run check:kit` | The shared kit wasn't changed inside this game | Seconds |
| `npm run check:production` | Secrets, leftovers and size | Seconds |
| `npm run test:unit` | That the checks themselves work | Seconds |
| `npm run checks` | All of the above | About ten seconds |
| `npm run test:browser` | Browser tests in Chromium, at computer and phone sizes | About 10 minutes |
| `npm test` | Everything | About 10 minutes |

Run one file with `npx playwright test data`. Watch it happen with `npx playwright test data --headed --project=chromium`. After a failure, `npx playwright show-report` shows pictures and steps if you ran it with `--reporter=html`.

There is no build, so "production build" means: serve the real files in a folder the way GitHub Pages does, open the app, then open it again without a signal. Every browser test runs that way, at an address like `/jam-jar-tumble/`. Nothing is served at the top address, so an app that only works there fails.

## What the browser tests cover

| File | Covers |
| --- | --- |
| `game.spec.js` | Moving, turning, melting, chains, levels, bombs, zigzags, paint, slow-mo, the end of a game, both speeds, pausing, the walkthrough, settings and sharing |
| `data.spec.js` | Saved jars, older jars, damage, backups, games brought over by a link, full storage |
| `feedback.spec.js` | Feedback, with a pretend answer, and exactly what is sent |
| `vote.spec.js` | Voting on ideas, with a pretend list |
| `injection.spec.js` | Harmful code in backups, links and messages. Also that the security policy blocks code that gets through |
| `offline.spec.js` | Offline files, opening without a signal, whether it can be installed |
| `update.spec.js` | Updates that wait, fail, or meet other apps' files |
| `layout.spec.js` | Five screen sizes, the largest text, accessibility in each theme, button size |

The tests never reach the real feedback or voting script. The clock is set to Wednesday, January 6, 2027, jars start from `tests/samples.js`, and chance always goes the same way, so the results don't depend on luck.

`tests/browser/site.js` helps: `site.open()` starts the game with something saved. With `{ still: true }` the clock stops, and pieces fall only during `wait()`. `now()` reads the jar, `site.publish('99.1.0')` releases a pretend update, and `site.broken.add('game.js')` makes a download fail.

A new screen that shows words from people, files or a service belongs in `injection.spec.js`. Nothing adds it by itself.

## Known and not fixed yet

The tests name each of these.

- **Help can't be searched.** The search box shares its name, `hs`, with the walkthrough's Skip button, so typing does nothing. The shared kit looks for the box only inside its own sheet, so moving to it fixes this.
- **A damaged jar can leave the game stuck.** If the jar on the device can still be read, but a piece has no drops, a row is empty, or a drop has an unknown flavor, the game stops drawing, even after a reload. The game never saves one like that by itself. A jar that can't be read at all is handled: it is put aside, and the person is told. Backup files and links are cleaned by `take()`. `start()` in `game.js` needs the same care, and `data.spec.js` has the examples.
- **Some buttons are a little small.** The read aloud button on the cards is 40 pixels, and headings that open are 43. Our rule is 44.
- On the smallest phones, and with a phone on its side, the cards in front of the jar scroll inside themselves. The jar never does.

## Which browser

The tests run in **Chromium**, the engine inside Chrome and Edge. It is the only engine our apps support. Each test runs twice: at a computer's size (`chromium`) and at a phone's size with touch (`phone`).

Firefox and Safari aren't tested, so they may break without anyone noticing. That includes every iPhone and iPad. If someone in the family uses an app there, try it by hand before a release.

## What automatic tests can't show

Try these on a real phone after changing `sw.js`, the manifest or icons:

- [ ] Android, Chrome: install it, and open it from its icon in airplane mode
- [ ] Computer, Chrome or Edge: install it, and open it from its icon
- [ ] Optional, if anyone uses an iPhone (not supported): Safari, **Add to Home Screen**, and open it from its icon in airplane mode
- [ ] The icon isn't cut off, and the name fits under it
- [ ] Publish a small update: the message shows, **Later** and **Update now** both work, and saved information is still there
- [ ] Save a backup file, and bring it back on another phone
- [ ] Swiping quickly, and holding Turn to drop
- [ ] Read aloud, with TalkBack turned on as well
- [ ] The phone's own largest text size

A phone-sized window on a computer isn't a phone. Never write that installing was tested on Android or iPhone unless someone did it.

## Good habits

- Fixing a bug? First write a test that fails because of it.
- After writing a test, break the app on purpose and see it fail.
- Never loosen a test just to make it pass. If it is wrong, say why in the pull request.
- Write down what wasn't tested.
