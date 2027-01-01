'use strict';
// How the game plays. Every jar starts from tests/samples.js and the clock is stopped, so nothing depends on luck or speed.
const { test, expect, raw, saved, sheet, feed, play, pause, wait, now, rows, more, spot } = require('./site.js'), { data, jar, piece } = require('../samples.js');
const open = async (page, site, game, extra) => { await site.open(page, data(game, extra), { still: true }); await play(page); };
const key = (page, k) => page.keyboard.press(k), score = page => page.locator('#score').innerText().then(Number);
// Lands the falling piece, and gives what melts time to finish.
const land = async (page, ms = 3000) => { await page.keyboard.down('ArrowDown'); await wait(page, 900); await page.keyboard.up('ArrowDown'); await wait(page, ms); };
const at = j => [j.piece.x, j.piece.y], shape = j => j.piece.cells.map(c => [c.x, c.y]);

test('a first visit shows the walkthrough, step by step, and then the game', async ({ page, site }) => {
  await site.open(page, null); const title = page.locator('#ksheet .step h3'), next = page.locator('#ksheet .foot .btn.main'); await expect(title).toHaveText('Match 4 to melt'); await expect(page.locator('#ksheet .foot .btn').first()).toBeDisabled(); expect(await raw(page, 'jamjar-tour')).toBeNull();
  for (const t of ['Steer the piece', 'Turn and drop']) { await next.click(); await expect(title).toHaveText(t); } await expect(page.locator('#ksheet .keys')).toContainText('Turn'); await page.locator('#ksheet .foot .btn').first().click(); await expect(title).toHaveText('Steer the piece'); await next.click();
  for (const t of ['Plan ahead', 'Slow things down', 'Tap the specials']) { await next.click(); await expect(title).toHaveText(t); } await expect(page.locator('#ksheet .foot p')).toHaveText('6 of 6'); await expect(page.locator('#ksheet .bar [data-do=close]')).toBeVisible(); await expect(next).toHaveText('Finish'); await next.click(); await expect(page.locator('#ksheet[data-walk]')).toBeHidden(); await expect(page.locator('#ot')).toHaveText('Fill the jar!'); expect(await raw(page, 'jamjar-tour')).toBe('seen');
  await play(page); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('p'); await page.reload(); await expect(page.locator('#ot')).toHaveText('Welcome back'); await expect(page.locator('#ksheet[data-walk]')).toBeHidden();
});
test('the walkthrough can be skipped, and seen again from the card and from Help', async ({ page, site }) => {
  await site.open(page, null); await page.locator('#ksheet .bar [data-do=close]').click(); await expect(page.locator('#ot')).toHaveText('Fill the jar!'); await page.locator('#help').click(); await expect(page.locator('#ksheet .step h3')).toHaveText('Match 4 to melt'); await page.locator('#ksheet .bar [data-do=close]').click(); await page.locator('header [data-do=help]').click(); await sheet(page).getByRole('button', { name: 'Show me around' }).click(); await expect(page.locator('#ksheet .step h3')).toBeVisible();
});

test('a piece falls by itself, and moves left and right as far as the glass', async ({ page, site }) => {
  await open(page, site, jar([])); expect(at(await now(page))).toEqual([4, 3]); await wait(page, 800); expect(at(await now(page))).toEqual([4, 4]); await key(page, 'ArrowLeft'); expect(at(await now(page))[0]).toBe(3); await page.locator('#right').click(); await page.locator('#right').click(); expect(at(await now(page))[0]).toBe(5);
  for (let i = 0; i < 12; i++) await key(page, 'ArrowRight'); expect(at(await now(page))[0]).toBe(7); for (let i = 0; i < 12; i++) await key(page, 'ArrowLeft'); expect(at(await now(page))[0]).toBe(0);
});
test('holding a button keeps moving the piece', async ({ page, site }) => { await open(page, site, jar([])); await page.locator('#left').hover(); await page.mouse.down(); await wait(page, 450); await page.mouse.up(); const x = at(await now(page))[0]; expect(x).toBeLessThanOrEqual(2); await wait(page, 500); expect(at(await now(page))[0], 'it stops when let go').toBe(x); });
test('turning goes all the way around, and never through the glass', async ({ page, site }) => {
  await open(page, site, jar([])); for (const s of [[0, 1], [-1, 0], [0, -1], [1, 0]]) { await key(page, 'ArrowUp'); expect(shape(await now(page)).map(c => c.map(n => n + 0))).toEqual([[0, 0], s]); } await page.locator('#turn').click(); expect(shape(await now(page))[1].map(n => n + 0)).toEqual([0, 1]);
  for (let i = 0; i < 12; i++) await key(page, 'ArrowLeft'); await key(page, 'ArrowUp'); const j = await now(page); for (const c of j.piece.cells) expect(j.piece.x + c.x).toBeGreaterThanOrEqual(0); expect(shape(j)[1]).toEqual([-1, 0]);
});
test('a piece that lands falls apart to fill gaps, and the next one comes', async ({ page, site }) => {
  await open(page, site, jar(['....2....'])); await land(page, 1200); const j = await now(page); expect(rows(j)).toEqual(['....0....', '....21...']); expect(j.piece.cells.map(c => c.c)).toEqual([2, 3, 2]); expect(j.piece.x).toBe(4); expect(j.next.length).toBeGreaterThan(0); expect(j.score).toBe(1200);
});

test('4 of a flavor melt, what is above falls, and the score counts the level', async ({ page, site }) => {
  await open(page, site, jar(['0..2.....', '000......'], { piece: piece(1, 1, { x: 7 }), level: 1, melted: 0, score: 0 })); await land(page); const j = await now(page); expect(rows(j)).toEqual(['...2...11']); expect([j.score, j.melted, j.level]).toEqual([40, 4, 1]); expect(await score(page)).toBe(40);
});
test('3 don’t melt, and corners don’t count as touching', async ({ page, site }) => { await open(page, site, jar(['1313.....', '3131000..'], { piece: piece(1, 2, { x: 7 }) })); await land(page); expect((await now(page)).score).toBe(1200); });
test('a chain reaction is worth more', async ({ page, site }) => {
  // The four 0s melt first, for 40. The 1 above them then falls beside its three friends, for 4 x 10 x 2.
  await open(page, site, jar(['1........', '0........', '0........', '0........', '0111.....'], { level: 1, melted: 0, score: 0, piece: piece(2, 3, { x: 7 }) })); await land(page); const j = await now(page); expect(rows(j)).toEqual(['.......23']); expect([j.score, j.melted]).toEqual([120, 8]);
});
test('every 30 melted raises the level and the speed, and a level counts in the score', async ({ page, site }) => { await open(page, site, jar(['0000.....'], { level: 2, melted: 58, pace: 2, score: 0, piece: piece(1, 2, { x: 7 }) })); await land(page); const j = await now(page); expect([j.score, j.melted, j.level, j.pace]).toEqual([80, 62, 3, 3]); await expect(page.locator('#level')).toHaveText('3'); });
test('7 of a flavor bring slow-mo for 15 seconds', async ({ page, site }) => {
  await open(page, site, jar(['0000000..'], { piece: piece(1, 2, { x: 7 }) })); await expect(page.locator('#slow')).toBeHidden(); await land(page, 1200); await expect(page.locator('#slow')).toBeVisible(); await expect(page.locator('#st')).toHaveText(/^0:1[3-5]$/); const y = at(await now(page))[1]; await wait(page, 1000); expect(at(await now(page))[1] - y, 'a piece falls half as fast').toBeLessThanOrEqual(1); await wait(page, 15000); await expect(page.locator('#slow')).toBeHidden();
});
test('emptying a full jar slows it down', async ({ page, site }) => { await open(page, site, jar(['1........', '000000000', '000000000'], { level: 5, melted: 120, pace: 5, full: true, piece: piece(1, 2, { x: 7 }) })); await land(page, 1500); expect((await now(page)).pace).toBe(3); });

test('a bomb melts what is around it, and sets off another bomb', async ({ page, site }) => {
  await open(page, site, jar(['12312....', '21553....', '12312....'], { score: 0, level: 1, melted: 0, piece: piece(3, 4, { x: 7 }) })); await key(page, 'b'); await wait(page, 1200); const j = await now(page); expect(j.grid.flat().filter(d => d?.c === 5)).toEqual([]); expect(j.score, 'two bombs side by side take out 12').toBe(120); expect(j.piece, 'the falling piece isn’t lost').not.toBeNull();
});
test('tapping a special sets it off, and tapping elsewhere turns the piece', async ({ page, site }) => {
  await open(page, site, jar(['1.......5'], { piece: piece(1, 2, { x: 1 }) })); let [x, y] = await spot(page, 4, 9); await page.mouse.click(x, y); expect(shape(await now(page))[1].map(n => n + 0)).toEqual([0, 1]); [x, y] = await spot(page, 8, 16); await page.mouse.click(x, y); await wait(page, 1000); expect(rows(await now(page))).toEqual(['1........']);
});
/* ---------- Tap or Hold for specials ---------- */
const HOLD = { 'jamjar-specials': 'hold' }, bombs = async page => rows(await now(page));
const down = async (page, x, y) => { const [a, b, u] = await spot(page, x, y); await page.mouse.move(a, b); await page.mouse.down(); return [a, b, u]; };
test('with Hold, a quick tap on a special only turns the piece, and holding sets it off', async ({ page, site }) => {
  await open(page, site, jar(['1.......5'], { piece: piece(1, 2, { x: 1 }) }), HOLD); await down(page, 8, 16); await wait(page, 100); await page.mouse.up(); await wait(page, 800); let j = await now(page); expect(rows(j)).toEqual(['1.......5']); expect(shape(j)[1].map(n => n + 0)).toEqual([0, 1]);
  await down(page, 8, 16); await wait(page, 300); expect(await page.locator('#over').isHidden()).toBe(true); await wait(page, 300); await page.mouse.up(); await wait(page, 1000); j = await now(page); expect(rows(j)).toEqual(['1........']); expect(shape(j)[1].map(n => n + 0), 'letting go doesn’t turn the piece too').toEqual([0, 1]);
});
test('with Hold, letting go early or sliding away cancels', async ({ page, site }) => {
  await open(page, site, jar(['1.......6'], { piece: piece(1, 2, { x: 1, y: 0 }) }), HOLD); await down(page, 8, 16); await wait(page, 350); await page.mouse.up(); await wait(page, 600); let j = await now(page); expect(rows(j)).toEqual(['1.......6']); expect(shape(j)[1].map(n => n + 0), 'an early let go turns nothing').toEqual([1, 0]);
  const [x, y, u] = await down(page, 8, 16); await wait(page, 200); await page.mouse.move(x - u * 1.2, y, { steps: 4 }); await wait(page, 900); await page.mouse.up(); j = await now(page); expect(rows(j)).toEqual(['1.......6']); expect(at(j)[0], 'the slide still moves the piece').toBeLessThan(1);
});
test('with Hold, pausing cancels, a tap elsewhere turns, and B still works', async ({ page, site }) => {
  await open(page, site, jar(['1.......5'], { piece: piece(1, 2, { x: 1, y: 0 }) }), HOLD); await down(page, 8, 16); await wait(page, 300); await pause(page); await page.mouse.up(); await play(page); await wait(page, 900); expect(await bombs(page)).toEqual(['1.......5']); const [x, y] = await spot(page, 5, 9); await page.mouse.click(x, y); expect(shape(await now(page))[1].map(n => n + 0)).toEqual([0, 1]); await key(page, 'b'); await wait(page, 1000); expect(await bombs(page)).toEqual(['1........']);
});
test('with Tap, a slow tap still sets a special off when the finger lifts', async ({ page, site }) => { await open(page, site, jar(['1.......5'])); await down(page, 8, 16); await wait(page, 700); expect((await saved(page)).grid[16][8]).toMatchObject({ c: 5 }); await page.mouse.up(); await wait(page, 1000); expect(await bombs(page)).toEqual(['1........']); });
test('Tap or Hold is chosen in Settings, works in the same jar, and is remembered', async ({ page, site }) => {
  await open(page, site, jar(['1.......5'], { piece: piece(1, 2, { x: 1 }) })); expect(await raw(page, 'jamjar-specials')).toBeNull(); await more(page, /^Settings/); await sheet(page).locator('summary', { hasText: 'Specials' }).click(); await expect(sheet(page).getByRole('radio', { name: 'Tap' })).toBeChecked(); await sheet(page).getByRole('radio', { name: 'Hold' }).check({ force: true }); expect(await raw(page, 'jamjar-specials')).toBe('hold'); await sheet(page).getByRole('button', { name: 'Done' }).click(); await play(page);
  const [x, y] = await spot(page, 8, 16); await page.mouse.click(x, y); await wait(page, 800); expect(await bombs(page)).toEqual(['1.......5']); await page.reload(); await more(page, /^Settings/); await sheet(page).locator('summary', { hasText: 'Specials' }).click(); await expect(sheet(page).getByRole('radio', { name: 'Hold' })).toBeChecked();
});
test('the first special to land says Hold when Hold is on', async ({ page, site }) => { await open(page, site, jar([], { piece: { x: 4, y: 3, cells: [{ x: 0, y: 0, c: 5 }] } }), HOLD); await land(page, 300); await expect(page.locator('#cheer')).toHaveText('Hold the bomb to set it off!'); });

test('a zigzag bounces through the jar and melts what it hits', async ({ page, site }) => { await open(page, site, jar(['123123123', '231231231', '312361312'], { score: 0, level: 1, melted: 0, piece: piece(1, 2, { y: 0 }) })); const before = 26; await key(page, 'b'); await wait(page, 3000); const j = await now(page), left = j.grid.flat().filter(Boolean).length; expect(j.grid.flat().some(d => d?.c === 6)).toBe(false); expect(left).toBeLessThan(before - 3); expect(j.melted).toBeGreaterThan(3); });
test('paint turns the 15 nearest drops into the flavor most of them have', async ({ page, site }) => { await open(page, site, jar(['1.2.3.1.2', '271323121'], { score: 0, level: 1, melted: 0, piece: piece(3, 3, { y: 0 }) })); await key(page, 'b'); await wait(page, 2500); const j = await now(page); expect(j.grid.flat().some(d => d?.c === 7)).toBe(false); expect(j.melted).toBeGreaterThanOrEqual(9); });
test('a special arrives after its own number of pieces', async ({ page, site }) => { await open(page, site, jar([], { since: 24, gap: 25 })); await land(page, 800); const j = await now(page); expect(j.next).toEqual([{ x: 0, y: 0, c: 5 }]); expect(j.since).toBe(0); expect(j.gap).toBeGreaterThanOrEqual(20); expect(j.gap).toBeLessThanOrEqual(40); });

const FULL = Array.from({ length: 14 }, (_, i) => (i % 2 ? '121212121' : '212121212'));
test('when the jar is full the game ends, a best score is kept, and a new jar can start', async ({ page, site }) => {
  await open(page, site, jar(FULL, { score: 6000, piece: piece(3, 3, { y: 2 }) })); await land(page, 1500); await expect(page.locator('#ot')).toHaveText('New best!'); await expect(page.locator('#op')).toHaveText('You scored 6,000 on level 2.'); await expect(page.locator('#brag')).toBeVisible(); expect(await raw(page, 'jamjar-best')).toBe('6000'); expect(await raw(page, 'jamjar-best-relaxed')).toBe('700'); expect(await raw(page, 'jamjar-game')).toBe('');
  await page.locator('#go').click(); const j = await now(page); expect([j.score, j.level, rows(j)]).toEqual([0, 1, []]); await expect(page.locator('#best')).toHaveText('6000');
});
test('a lower score leaves the best alone', async ({ page, site }) => { await open(page, site, jar(FULL, { piece: piece(3, 3, { y: 2 }) })); await land(page, 1500); await expect(page.locator('#ot')).toHaveText('Jar’s full!'); expect(await raw(page, 'jamjar-best')).toBe('5000'); });

test('Relaxed is slower, has its own best score, and Normal waits for the next jar', async ({ page, site }) => {
  await site.open(page, data(jar([])), { still: true }); await expect(page.locator('#best')).toHaveText('5000'); await page.locator('[data-speed=relaxed]').click(); await expect(page.locator('#best')).toHaveText('1200'); await expect(page.locator('#spn')).toContainText('Slower pieces'); await play(page); await wait(page, 850); expect(at(await now(page))[1], 'not yet').toBe(3); await wait(page, 200); expect(at(await now(page))[1]).toBe(4);
  await pause(page); await page.locator('[data-speed=normal]').click(); await expect(page.locator('#spn')).toHaveText('Normal starts with your next jar.'); expect((await saved(page)).easy).toBe(true); expect(await raw(page, 'jamjar-speed')).toBe('normal');
});

test('opening any menu, P, or leaving the app pauses the game and keeps it', async ({ page, site }) => {
  await open(page, site, jar([])); await key(page, 'ArrowLeft'); await page.locator('header [data-do=help]').click(); await expect(sheet(page)).toBeVisible(); expect(at(await saved(page))).toEqual([3, 3]); await wait(page, 3000); await key(page, 'Escape'); await expect(page.locator('#ot')).toHaveText('Paused'); expect(at(await now(page))).toEqual([3, 3]);
  await key(page, 'p'); await expect(page.locator('#ot')).toHaveText('Paused'); await play(page); await expect(page.locator('#over')).toBeHidden(); await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await expect(page.locator('#ot')).toHaveText('Paused');
});
test('typing in a form never plays the game', async ({ page, site }) => { await open(page, site, jar(['1.......5'])); await page.locator('header [data-do=feedback]').click(); const before = await saved(page); await feed(page).getByRole('textbox').pressSequentially('bp b'); for (const k of ['ArrowLeft', 'ArrowLeft']) await key(page, k); await page.keyboard.type('x'); await expect(feed(page).getByRole('textbox'), 'the arrows still move the cursor').toHaveValue('bpx b'); await key(page, 'Escape'); await page.getByRole('button', { name: 'Leave without saving' }).click(); expect(await saved(page)).toEqual(before); await expect(feed(page)).toBeHidden(); });

test('swipes: sideways carries the piece, down drops it', async ({ page, site }) => {
  await open(page, site, jar([])); const [x, y, u] = await spot(page, 4, 8); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x - u * 2.6, y, { steps: 8 }); await page.mouse.up(); expect(at(await now(page))[0]).toBe(1); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y + u * 2, { steps: 6 }); await page.mouse.up(); await wait(page, 1500); expect(rows(await now(page))).toEqual(['.01......']);
});
test('it works by touch', async ({ page, site, hasTouch }) => { test.skip(!hasTouch, 'Only on the phone size.'); await site.open(page, data(jar([])), { still: true }); await page.locator('#go').tap(); await page.locator('#left').tap(); expect(at(await now(page))[0]).toBe(3); const [x, y] = await spot(page, 7, 9); await page.touchscreen.tap(x, y); expect(shape(await now(page))[1].map(n => n + 0)).toEqual([0, 1]); });

test('settings are used right away and remembered', async ({ page, site }) => {
  await site.open(page, data(jar(), { 'jamjar-look': null })); const html = page.locator('html'); await expect(html).toHaveAttribute('data-look', 'picnic'); await more(page, /^Settings/); await sheet(page).getByRole('radio', { name: 'Fantastic' }).check({ force: true }); await sheet(page).locator('summary', { hasText: 'Text' }).click(); await sheet(page).getByRole('radio', { name: 'Largest' }).check({ force: true }); await sheet(page).getByRole('checkbox', { name: 'High contrast' }).check(); await sheet(page).locator('summary', { hasText: 'Sound' }).click(); await sheet(page).getByRole('checkbox', { name: 'Play sounds' }).check();
  await page.reload(); await expect(html).toHaveAttribute('data-look', 'fantastic'); await expect(html).toHaveAttribute('data-text', 'xxl'); await expect(html).toHaveAttribute('data-contrast', 'high'); await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'true');
});
test('sound starts off', async ({ page, site }) => { await site.open(page, null); await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false'); await page.locator('#ksheet .bar [data-do=close]').click(); await page.locator('#sound').click(); expect(await raw(page, 'jamjar-sound')).toBe('on'); });
test('the six themes include Fantastic', async ({ page, site }) => { await site.open(page); await more(page, /^Settings/); await expect(sheet(page).locator('.looks span')).toHaveText(['Picnic', 'Berry', 'Citrus', 'Midnight', 'Mint', 'Fantastic']); });

test('Help has the version at the top', async ({ page, site }) => { await site.open(page); await page.locator('header [data-do=help]').click(); await expect(sheet(page).locator('.ver')).toHaveText(`Version ${site.app.version}`); await expect(sheet(page).locator('#hl details').first()).toBeVisible(); });
test('Help can be searched', async ({ page, site }) => {
  await site.open(page); await page.locator('header [data-do=help]').click(); const box = sheet(page).getByRole('searchbox'); await box.fill('chain reactions'); await expect(sheet(page).locator('#hl h3').first()).toHaveText('Score, levels and slowing down', { timeout: 1500 }); await box.fill('qqqq'); await expect(sheet(page).locator('#hn')).toBeVisible(); await box.fill(''); await expect(sheet(page).locator('#hl details').first()).toBeVisible();
});
test('About this app thanks everyone, and never says where information is stored', async ({ page, site }) => { await site.open(page); await more(page, 'About this app'); await expect(sheet(page).locator('dt')).toHaveText(['Jim Perry', 'Claude']); await expect(sheet(page)).toContainText('Chango and Nunito'); await expect(sheet(page).getByRole('link', { name: 'See more of our apps' })).toHaveAttribute('href', 'https://jimperry-panda2770.github.io/app-list/'); expect(await sheet(page).innerText()).not.toMatch(/Google|Sheet|Script|storage/i); });
test('Share has a code to scan and a link, and the score can be shared', async ({ page, site }) => {
  await page.addInitScript(() => { self.shared = []; navigator.share = async x => { self.shared.push(x); }; }); await open(page, site, jar(FULL, { score: 6000, piece: piece(3, 3, { y: 2 }) })); await land(page, 1500); await page.locator('#brag').click(); await more(page, 'Share this app'); await expect(sheet(page).locator('img.qr')).toHaveJSProperty('complete', true); expect(await sheet(page).locator('img.qr').evaluate(i => i.naturalWidth)).toBeGreaterThan(0); await sheet(page).getByRole('button', { name: 'Send the link' }).click();
  const [score6, app] = await page.evaluate(() => self.shared); expect(score6.text).toContain('I scored 6,000 in Jam Jar Tumble'); expect(app).toMatchObject({ title: 'Jam Jar Tumble', url: site.app.url });
});
test('the read aloud button is the letter A with sound waves, never a speaker', async ({ page, site }) => { await site.open(page); await page.locator('header [data-do=help]').click(); const d = await sheet(page).locator('[data-do=read] path').getAttribute('d'); expect(d).toBe(await page.evaluate(() => Kit.ICONS.aloud)); expect(d).not.toBe(await page.evaluate(() => Kit.ICONS.speak)); });
