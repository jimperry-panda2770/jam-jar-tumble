'use strict';
// Fits every screen, and can be used by everyone. The automatic check finds many problems, but not all of them.
const { AxeBuilder } = require('@axe-core/playwright'), { test, expect, sheet, play, more, wait, answer } = require('./site.js'), { data, jar, piece, ideas } = require('../samples.js');
const SCREENS = [[320, 568, 'small phone'], [390, 844, 'phone'], [844, 390, 'phone on its side'], [820, 1180, 'tablet'], [1440, 900, 'computer']];
const look = change => ({ 'jamjar-look': JSON.stringify({ look: 'picnic', text: 'normal', contrast: false, ...change }) }), FULL = Array.from({ length: 14 }, (_, i) => (i % 2 ? '121212121' : '212121212'));
// Anything past the edge of the screen, sideways scrolling, and words cut off inside a button.
const tooWide = page => page.evaluate(() => {
  const box = [...document.querySelectorAll('dialog[open]')].pop() || document.body, sides = [...box.querySelectorAll('*')].filter(e => !e.closest('.sr, svg, #cheer, #update') && !e.matches('input') && e.getClientRects().length && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map(e => e.outerHTML.slice(0, 90));
  const cut = [...box.querySelectorAll('button, .btn, .seg span, .looks span, .tab, .stats div')].filter(e => { if (!e.getClientRects().length || e.classList.contains('sr') || !e.innerText.trim()) return false; const words = document.createRange(), b = e.getBoundingClientRect(), walk = document.createTreeWalker(e, 4); while (walk.nextNode()) { if (walk.currentNode.parentElement.closest('.sr, svg')) continue; words.selectNodeContents(walk.currentNode); const w = words.getBoundingClientRect(); if (w.width && (w.left < b.left - 1 || w.right > b.right + 1)) return true; } return false; }).map(e => `cut off: ${e.innerText}`);
  return sides.concat(cut, [...box.querySelectorAll('.body, .card')].some(e => e.scrollWidth > e.clientWidth + 1) ? ['sideways scrolling'] : []);
});
// On the smallest phone and with a phone on its side, a card with words may scroll inside itself. It may not get worse. The jar never scrolls.
const CARD = (width, height, text) => height < 500 ? 360 : width === 320 ? (text === 'xxl' ? 215 : 80) : 0;
// How far the card in front of the jar scrolls, and whether the jar and its buttons fit the screen.
const cardScrolls = page => page.evaluate(() => { const c = [...document.querySelectorAll('.card')].find(e => e.getClientRects().length); return c ? c.scrollHeight - c.clientHeight : 0; });
const fits = page => page.evaluate(() => { const at = s => document.querySelector(s).getBoundingClientRect(), top = at('header').bottom, foot = at('footer'), pot = at('#jar'); return { below: Math.max(0, Math.round(foot.bottom - innerHeight)), over: Math.max(0, Math.round(top - pot.top), Math.round(pot.bottom - foot.top)), drop: Math.round((pot.width - 30) / 9) }; });
// A row can be half hidden behind a pop-up's bottom bar just because of where the list is scrolled. Those are scrolled into view and measured again. One that is really too small still fails.
async function axe(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze(), left = [], line = (v, nodes) => `${v.id}: ${nodes.map(n => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`;
  for (const v of violations) {
    if (v.id !== 'target-size') { left.push(line(v, v.nodes)); continue; }
    for (const n of v.nodes) { const spot = String(n.target[0]); await page.locator(spot).first().evaluate(e => e.scrollIntoView({ block: 'center' })); const again = await new AxeBuilder({ page }).include(spot).withRules(['target-size']).analyze(); for (const a of again.violations) left.push(line(a, a.nodes)); }
  }
  return left;
}
// Visits every screen, and runs a check on each.
// The accessibility tool needs a running clock, so only the other checks stop it.
async function everywhere(page, site, start, check, still = true) {
  await answer(page, 'https://script.google.com/', () => ideas()); await site.open(page, start, { still }); await check('the welcome card'); await play(page); await check('playing'); await page.keyboard.press('p'); await check('paused');
  await page.locator('#help').click(); for (let i = 0; i < 6; i++) { await check(`walkthrough ${i + 1}`); if (i < 5) await page.locator('#ksheet .foot .btn.main').click(); else await page.locator('#ksheet .foot .btn').first().click(); } await page.locator('#ksheet .bar [data-do=close]').click();
  for (const name of ['Help', 'Share this app', 'Feedback and rating', 'Vote on ideas', 'Put it on your phone', /^What’s new/, 'About this app']) { await more(page, name); if (name === 'Vote on ideas') await expect(page.locator('.idea')).toHaveCount(3); await check(String(name)); await page.keyboard.press('Escape'); if (name === 'Feedback and rating') await page.keyboard.press('Escape'); }
  await page.locator('#over [data-do=more]').click(); await check('More'); await page.keyboard.press('Escape'); await more(page, /^Settings/); await check('Settings, Colors'); for (const part of ['Speed', 'Specials', 'Text', 'Sound', 'Backup']) { await sheet(page).locator('summary', { hasText: part }).click(); await check(`Settings, ${part}`); }
}
const OVER = (page, site, extra, still = true) => site.open(page, data(jar(FULL, { score: 1234567, level: 12, piece: piece(3, 3, { y: 2 }) }), extra), { still }).then(() => play(page)).then(() => page.keyboard.down('ArrowDown')).then(() => wait(page, 2000)).then(() => page.keyboard.up('ArrowDown')).then(() => expect(page.locator('#ot')).toHaveText('New best!'));

for (const [width, height, name] of SCREENS) for (const text of ['normal', 'xxl']) test(`nothing is cut off on a ${name}, with ${text === 'xxl' ? 'the largest' : 'standard'} text`, async ({ page, site }) => { test.setTimeout(120_000); await page.setViewportSize({ width, height }); const check = async where => { expect(await tooWide(page), where).toEqual([]); expect(await fits(page), where).toMatchObject({ below: 0, over: 0 }); expect(await cardScrolls(page), where).toBeLessThanOrEqual(CARD(width, height, text)); }; await everywhere(page, site, data(jar(), look({ text })), check); await OVER(page, site, look({ text })); await check('the game is over'); });

for (const color of ['picnic', 'berry', 'citrus', 'midnight', 'mint', 'fantastic', 'high contrast']) for (const mode of ['light', 'dark']) test(`accessibility: ${color}, ${mode} menus`, async ({ page, site }) => { test.setTimeout(120_000); await page.emulateMedia({ reducedMotion: 'reduce' }); const how = look(color === 'high contrast' ? { contrast: true, mode } : { look: color, mode }); await everywhere(page, site, data(jar(), how), async where => { expect(await axe(page), where).toEqual([]); }, false); await OVER(page, site, how, false); expect(await axe(page), 'the game is over').toEqual([]); });

test('buttons are big enough for a finger', async ({ page, site }) => {
  // Some buttons are easier to tap than they look, so this asks what is under a finger 22 pixels from the middle.
  test.setTimeout(120_000); const small = () => page.evaluate(() => [...([...document.querySelectorAll('dialog[open]')].pop() || document.body).querySelectorAll('button, .btn, select, summary, .seg label, .looks label, .stars label, input:not([type=radio],[type=checkbox],[type=file])')].filter(e => { const r = e.getBoundingClientRect(); const least = 43.5; if (!e.getClientRects().length || (r.height >= least && r.width >= least)) return false; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; if (!e.contains(document.elementFromPoint(x, y))) return false; return ![[-21.5, 0], [21.5, 0], [0, -21.5], [0, 21.5]].every(([i, j]) => e.contains(document.elementFromPoint(x + i, y + j))); }).map(e => `${e.outerHTML.slice(0, 70)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`)); await everywhere(page, site, data(), async where => { expect(await small(), where).toEqual([]); });
});
