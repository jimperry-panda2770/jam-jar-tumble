'use strict';
// Made-up jars for the tests. Never use a real person's. The day is Wednesday, January 6, 2027.
const NOON = '2027-01-06T08:00:00', { version } = require('../scripts/project.js').readApp(require('node:path').join(__dirname, '..'));
// Flavors are 0 to 4. 5 is a bomb, 6 a zigzag and 7 paint. A dot is empty.
const WIDE = 9, TALL = 17;
// A jar from its bottom rows, written from top to bottom. Nine marks in each: '..00....5'
const grid = (rows, wide = WIDE, tall = TALL) => { for (const r of rows) if (r.length !== wide) throw new Error(`A row needs ${wide} marks: ${r}`); return [...Array(tall - rows.length).fill('.'.repeat(wide)), ...rows].map(r => [...r].map(m => (m === '.' ? null : { c: Number(m), o: 0 }))); };
const piece = (a, b, more = {}) => ({ x: 4, y: 3, cells: [{ x: 0, y: 0, c: a }, { x: 1, y: 0, c: b }], ...more });
// Exactly what version 1.5.0 keeps while a jar is being played.
const jar = (rows = ['..0.1.2..', '.01.2.33.'], more = {}) => ({ easy: false, grid: grid(rows), score: 1200, level: 2, melted: 34, chain: 0, piece: piece(0, 1), next: [{ x: 0, y: 0, c: 2 }, { x: -1, y: 0, c: 3 }, { x: 1, y: 0, c: 2 }], since: 3, gap: 25, zg: 40, pg: 50, zs: 3, ps: 3, turn: [], pace: 2, hints: {}, ...more });
// Everything on a device that has played before.
const data = (game = jar(), more = {}) => ({ 'jamjar-game': game && JSON.stringify(game), 'jamjar-best': '5000', 'jamjar-best-relaxed': '700', 'jamjar-sound': 'off', 'jamjar-speed': 'normal', 'jamjar-tour': 'seen', 'jamjar-ver': version, 'jamjar-look': '{"look":"berry","text":"normal","contrast":false}', ...more });
// What a backup file holds, as version 1.5.0 writes it.
const backup = (more = {}) => ({ best: 5000, bestRelaxed: 700, speed: 'normal', sound: 'off', tour: 1, look: { look: 'berry', text: 'normal', contrast: false }, game: { easy: false, grid: jar().grid.flat().map(d => (d ? d.c : '.')).join(''), score: 1200, level: 2, melted: 34, pace: 2, full: false, piece: piece(0, 1), next: jar().next, since: 3, zs: 3, ps: 3 }, ...more });
const ideas = () => ({ ok: true, ideas: { limit: 2, week: '2027-01-03', now: [{ id: 'a', idea: 'A louder chime', group: 'Sounds' }, { id: 'b', idea: 'A bigger clock', more: 'For reading across the room.', group: 'Screens' }, { id: 'c', idea: 'More pictures', group: 'Screens' }], planned: [{ id: 'd', idea: 'A weekly look back', version: '9.0.0' }], live: [{ id: 'e', idea: 'A plain comment choice', version: '1.2.0' }] } });

module.exports = { NOON, version, WIDE, TALL, grid, piece, jar, data, backup, ideas };
