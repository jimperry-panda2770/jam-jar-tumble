'use strict';
/* Gives every test its own copy of the app, on its own address, in a folder like GitHub Pages uses.
   The copy can be changed while the app is open, which is how a published update looks to a phone. */
const base = require('@playwright/test'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { serve } = require('../../scripts/serve.js'), { readApp } = require('../../scripts/project.js');
const ROOT = path.join(__dirname, '..', '..'), APP = readApp(ROOT), FOLDER = 'jam-jar-tumble', KEY = 'jamjar-game';
const { NOON, data, WIDE } = require('../samples.js');
const SKIP = /^(node_modules|\.git|test-results|playwright-report|docs)([\\/]|$)/;

const test = base.test.extend({
  // Every page is watched for errors and blocked content. A test that expects some can empty the list.
  errors: [async ({ context }, use) => {
    const errors = [];
    const watch = page => { page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); };
    context.on('page', watch);
    await use(errors);
    base.expect(errors, 'errors in the page').toEqual([]);
  }, { auto: true }],

  site: async ({ context, errors }, use) => {
    void errors;
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-site-')), broken = new Set(), outside = [];
    fs.cpSync(ROOT, root, { recursive: true, filter: from => !SKIP.test(path.relative(ROOT, from)) });
    const server = await serve({ getRoot: () => root, folder: FOLDER, answer: name => (broken.has(name) ? 500 : 0) });
    // Nothing in a test may reach the internet. Any attempt is written down.
    // The app's own security policy stops outside requests too, and a blocked one shows up as an error.
    await context.route(url => url.origin !== new URL(server.url).origin && /^https?:/.test(url.href), route => { outside.push({ url: route.request().url(), body: route.request().postData() }); return route.abort(); });

    const site = {
      url: server.url, root, broken, outside, app: APP,
      edit(name, from, to) { const file = path.join(root, name), text = fs.readFileSync(file, 'utf8'), next = text.replace(from, to); if (next === text) throw new Error(`Nothing changed in ${name}`); fs.writeFileSync(file, next); },
      // Publishes a new version, the way a release would.
      publish(version, main = 'Something new.') {
        site.edit('version.js', /\n {2}version: '[^']+'/, `\n  version: '${version}'`);
        site.edit('version.js', 'notes: [', `notes: [\n    { version: '${version}', date: 'January 1, 2027', main: '${main}', items: ['${main}'] },`);
      },
      // Opens the game at a fixed day and time, with what was already saved. Use null for a brand new device.
      // Chance always goes the same way, and still: true stops the clock, so a piece falls only when wait() lets it.
      async open(page, start = data(), { more = {}, still = false } = {}) {
        await page.addInitScript(() => { let n = 7; Math.random = () => { n = n * 16807 % 2147483647; return n / 2147483647; }; });
        await page.clock.install({ time: new Date(NOON) }); await page.goto(`${server.url}icon-192.png`);
        await page.evaluate(all => { for (const [k, v] of Object.entries(all)) if (v !== null) localStorage.setItem(k, v); }, { ...start, ...more });
        await page.goto(server.url); await page.locator('#over').first().waitFor({ state: 'attached' }); await page.waitForTimeout(100); if (still) await page.clock.pauseAt(new Date(Date.parse(NOON) + 60_000));
      },
      // Waits until the app is saved on the device and in charge of its own page.
      ready: page => page.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(done => navigator.serviceWorker.addEventListener('controllerchange', done, { once: true })); }),
      key: KEY
    };
    await use(site);
    base.expect(outside, 'requests to other websites').toEqual([]);
    await server.close(); fs.rmSync(root, { recursive: true, force: true });
  }
});

const raw = (page, key) => page.evaluate(k => localStorage.getItem(k), key), saved = async (page, key = KEY) => JSON.parse(await raw(page, key));
const everything = page => page.evaluate(() => ({ ...localStorage }));
const sheet = page => page.locator('#ksheet'), feed = page => page.locator('#kfeed'); // Feedback has its own window, on top of any other
// play starts or goes on with a jar. pause stops it, which also saves it.
const play = page => page.locator('#go').click(), pause = async page => { if (await page.locator('#over').isHidden()) await page.keyboard.press('p'); };
const wait = (page, ms) => page.clock.runFor(ms);
// The jar as it is now. It pauses to look, then goes on.
const now = async page => { await pause(page); const j = await saved(page); if (await page.locator('#go').innerText() === 'Keep playing') await play(page); return j; };
// The jar's rows that hold something, as marks. The same writing as in samples.js.
const rows = j => j.grid.map(r => r.map(d => (d ? d.c : '.')).join('')).filter(r => r !== '.'.repeat(WIDE));
// Opens something from the More menu.
const more = async (page, name) => { if (await page.locator('#ksheet[data-walk]').isVisible()) await page.locator('#ksheet .bar [data-do=close]').click(); await pause(page); await page.locator('#over [data-do=more]').click(); await sheet(page).locator('.menu').getByRole('button', { name }).click(); };
// The middle of one place in the jar, on the screen. Row 16 is the bottom.
const spot = async (page, x, y) => { const b = await page.locator('#jar').boundingBox(), u = (b.width - 30) / WIDE; return [b.x + 15 + (x + .5) * u, b.y + Math.round(u * .9) + 4 + (y - 3 + .5) * u, u]; };
// Answers from outside services, made up here. Nothing in a test reaches the real ones.
const answer = async (page, address, reply) => { const got = []; await page.context().route(`${address}**`, route => { got.push({ url: route.request().url(), body: route.request().postData() }); const r = reply(got.length); return r === 'offline' ? route.abort() : route.fulfill({ json: r, headers: { 'Access-Control-Allow-Origin': '*' } }); }); return got; };

module.exports = { test, expect: base.expect, APP, ROOT, FOLDER, KEY, raw, saved, everything, sheet, feed, play, pause, wait, now, rows, more, spot, answer };
