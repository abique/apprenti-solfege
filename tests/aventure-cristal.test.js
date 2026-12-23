// La grotte de cristal : gamme, défis inédits et variations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import adventure, { climb, inDrops, walk } from '../js/adventures/cristal.js';
import { beatLevel, pickStones, stackNotes, stoneSize } from '../js/adventures/kits/cristal.js';
import { MODES, modeTune, scoreBeats } from '../js/adventures/score.js';

const step = (id) => adventure.steps.find((s) => s.id === id);
const LYDIAN = new Set([0, 2, 4, 6, 7, 9, 11]);
const lyd = (text) => modeTune('cristalLydien', 60, text);

test('cristal : la gamme de cristal est la gamme de Do avec un Fa dièse', () => {
  assert.deepEqual(MODES.cristalLydien, [0, 2, 4, 6, 7, 9, 11]);
  assert.deepEqual(lyd('1 2 3 4 5 6 7 8').map((n) => n.midi), [60, 62, 64, 66, 67, 69, 71, 72]);
});

test('cristal : un motif monte et descend d’une marche sans quitter la gamme', () => {
  assert.equal(climb(60, 1), 62);
  assert.equal(climb(64, 1), 66);
  assert.equal(climb(71, 1), 72);
  assert.equal(climb(60, -1), 59);
  assert.equal(climb(60, 7), 72);
  const motif = lyd('1:2 3 2:3');
  const up = walk(motif, [0, 1, 2]);
  assert.deepEqual(up.map((n) => n.midi), [60, 64, 62, 62, 66, 64, 64, 67, 66]);
  assert.equal(up.beats, 18);
  assert.ok(up.every((n) => LYDIAN.has(n.midi % 12)));
});

test('cristal : les pierres à ranger sont dans l’ordre, assez espacées, et de tailles différentes', () => {
  const { scale, stones } = step('pierres').challenge;
  for (const { counts, gap } of stones) for (const count of counts) for (let k = 0; k < 40; k++) {
    const picked = pickStones(scale, count, gap);
    assert.equal(picked.length, count);
    picked.forEach((m, i) => assert.ok(!i || scale.indexOf(m) - scale.indexOf(picked[i - 1]) >= gap));
  }
  scale.forEach((m, i) => assert.ok(!i || stoneSize(scale, scale[i - 1]) - stoneSize(scale, m) > 0.05));
  assert.ok(stoneSize(scale, scale.at(-1)) > 0.4, 'la plus petite pierre reste facile à toucher');
});

test('cristal : chaque accord pousse sur les touches qui existent, une note sur deux', () => {
  const { rounds, midis } = step('geode').challenge;
  assert.deepEqual(stackNotes(midis, { root: 60, size: 4 }), [60, 64, 67, 71]);
  assert.deepEqual(stackNotes(midis, { root: 72, size: 4, down: true }), [72, 69, 65, 62]);
  for (const list of rounds) for (const r of list) {
    const notes = stackNotes(midis, r);
    assert.ok(notes.every((m) => midis.includes(m)), JSON.stringify(r));
    notes.slice(1).forEach((m, i) => assert.ok([3, 4].includes(Math.abs(m - notes[i])), 'des tierces'));
  }
  assert.ok(rounds[0].every((r) => !r.down && r.size === 3), 'au début, des accords de trois notes qui montent');
});

test('cristal : l’onde bat entre un creux et une bosse, et la zone de réussite se resserre', () => {
  assert.equal(beatLevel(0), 1.75);
  assert.ok(Math.abs(beatLevel(Math.PI) - 0.25) < 1e-9);
  const { rounds } = step('lac').challenge;
  const zones = rounds.map((list) => Math.max(...list.map((r) => r.zone)));
  assert.ok(zones[0] > zones[1] && zones[1] > zones[2]);
  assert.ok(rounds[0].every((r) => !r.blind), 'au début, on voit toujours l’onde');
  // Le curseur avance de 10 en 10 sur 1000 : la zone doit contenir plusieurs crans.
  for (const r of rounds.flat()) assert.ok((2 * r.zone * 1000) / r.span / 10 >= 6, JSON.stringify(r));
});

test('cristal : la variation en gouttes garde la longueur et les appuis du thème', () => {
  const theme = lyd('1:2 3:2 5:3 4 | 2:2 4:2 5:4');
  const drops = inDrops(theme);
  assert.equal(drops.beats, theme.beats);
  for (const n of theme) assert.ok(drops.some((d) => d.at === n.at && d.midi === n.midi), `la note du temps ${n.at} a disparu`);
  assert.ok(drops.every((d) => LYDIAN.has(d.midi % 12)));
  assert.equal(drops.at(-1).midi, theme.at(-1).midi);
  assert.equal(Math.max(...drops.map((d) => d.at + d.len)), theme.beats);
});

test('cristal : le morceau final dure trois fois le thème, avec ou sans tous les instruments', () => {
  const { cards, arrange, layers } = step('coeur').challenge;
  const [a, b] = [cards.find((c) => !c.home), cards.find((c) => c.home)].map((c) => c.notes);
  const theme = a.beats + b.beats;
  for (const on of [new Set(), new Set(['cristal']), new Set(layers.map((l) => l.id))]) {
    const score = arrange([a, b, a, b, a, b], on);
    assert.ok(Math.abs(scoreBeats(score) - 3 * theme) < 1e-9);
    assert.ok(score.parts.flatMap((p) => p.notes).every((n) => LYDIAN.has(n.midi % 12)));
  }
});

test('cristal : pas de pouvoirs magiques prêtés aux cristaux, et une vraie grotte se visite avec un adulte', () => {
  const words = JSON.stringify(adventure.steps.map((s) => [s.story, s.discover.truth, s.discover.legend, s.discover.text, s.souvenir.text, s.win]));
  assert.doesNotMatch(words, /guéri|soign|énergie|chakra|bienfait/i);
  assert.match(words, /avec un adulte/);
  assert.match(words, /sans les toucher/);
});

test('cristal : les étapes ne se chevauchent pas sur la carte', () => {
  const at = adventure.steps.map((s) => s.pos);
  at.forEach(([x, y], i) => at.slice(i + 1).forEach(([u, v]) => assert.ok(Math.hypot(x - u, (y - v) / 2) >= 12, `${x} ${y} et ${u} ${v}`)));
});
