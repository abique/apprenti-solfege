import { test } from 'node:test';
import assert from 'node:assert/strict';
import amerique from '../js/adventures/amerique.js';
import { pickTuning, sungTogether, turnTolerance } from '../js/adventures/kits/amerique.js';
import { judgeLap } from '../js/rhythmLoop.js';
import { MODES, scoreBeats } from '../js/adventures/score.js';

const step = (id) => amerique.steps.find((s) => s.id === id);
const FLUTE = [64, 67, 69, 71, 74, 76];
const PENTA = new Set([4, 7, 9, 11, 2]); // Mi, Sol, La, Si, Ré

test('amérique : la gamme de la flûte est une pentatonique mineure, et les airs y restent', () => {
  assert.deepEqual(MODES.sentierPenta, [0, 3, 5, 7, 10]);
  assert.deepEqual(step('canyon').discover.pads.midis, FLUTE);
  assert.deepEqual(step('canyon').challenge.pads.at(-1), FLUTE);
  const inScale = (score, what) => score.parts.filter((p) => ['cedre', 'harpe', 'sentierVoix', 'sentierChoeur'].includes(p.instrument))
    .forEach((p) => p.notes.forEach((n) => assert.ok(PENTA.has(n.midi % 12), `${what} : la note ${n.midi} sort de la gamme`)));
  for (const s of amerique.steps) for (const d of s.discover.demos) if (d.label !== 'Sept notes') inScale(d.score, d.label);
  const wind = step('aurore').challenge;
  // L'air du vent se joue sur la même flûte : six notes, et le Sol aigu en soufflant un peu plus fort.
  for (const c of wind.cards) for (const n of c.notes) assert.ok([...FLUTE, 79].includes(n.midi), `carte ${c.name} : ${n.midi}`);
});

test('amérique : l’air du vent descend, et ses phrases vont ensemble dans tous les ordres', () => {
  const { cards, slots, shape, arrange, layers } = step('aurore').challenge;
  assert.equal(shape.length, slots);
  const mean = (c) => c.notes.reduce((a, n) => a + n.midi * n.len, 0) / c.notes.reduce((a, n) => a + n.len, 0);
  const homes = cards.filter((c) => c.home);
  for (const c of cards) assert.equal(c.notes.beats, 16, c.name);
  for (const c of homes) assert.equal(c.notes.at(-1).midi, 64, `${c.name} doit se poser sur le Mi grave`);
  assert.ok(mean(cards[0]) > mean(cards.find((c) => c.id === 'feuille')) && mean(cards.find((c) => c.id === 'feuille')) > mean(homes.at(-1)), 'du ciel à la racine, les cartes descendent');
  const all = arrange([cards[0], cards[2], cards[3], homes[0]].map((c) => c.notes), new Set(layers.map((l) => l.id)));
  assert.equal(all.parts.length, layers.length + 1, 'chaque voix retrouvée ajoute sa partie');
  assert.ok(scoreBeats(all) >= 64);
});

test('amérique : dans « chacun son tour », les deux voix ne se marchent jamais dessus', () => {
  for (const { rounds } of step('neige').challenge.levels) for (const r of rounds) {
    assert.equal(r.elle.length, 8, r.name);
    assert.equal(r.toi.length, 8, r.name);
    assert.equal(r.elle[0], 'X', `${r.name} : Pouffine commence`);
    [...r.elle].forEach((c, i) => assert.ok(!(c === 'X' && r.toi[i] === 'X'), `${r.name}, case ${i + 1}`));
    assert.ok(/X/.test(r.toi));
  }
});

test('amérique : chanter dans les silences est accepté, même un peu en retard', () => {
  for (const { pulse, rounds } of step('neige').challenge.levels) for (const r of rounds) {
    const at = (part) => [...r[part]].flatMap((x, i) => (x === 'X' ? [i * pulse] : []));
    const [mine, theirs] = [at('toi'), at('elle')];
    const [length, tolerance] = [r.elle.length * pulse, turnTolerance(pulse)];
    const tap = (times) => times.map((t) => ({ t }));
    const judge = (times) => judgeLap(tap(mine), tap(times), { length, tolerance });
    assert.ok(judge(mine).ok, r.name);
    assert.ok(judge(mine.map((t, i) => t + 0.09 + (i % 2 ? 0.04 : -0.04))).ok, `${r.name}, avec le retard d’une tablette`);
    assert.ok(!judge([]).ok, 'ne rien jouer ne compte pas');
    // L'appareil est réglé dès le premier tour réussi : chanter avec elle ne peut plus passer pour du retard.
    const known = (times) => judgeLap(tap(mine), tap(times), { length, tolerance, range: [-0.11, 0.11] });
    const together = known(theirs);
    assert.ok(!together.ok, `${r.name} : chanter en même temps qu’elle ne compte pas`);
    assert.equal(sungTogether(theirs, tap(theirs), known(theirs), length, tolerance), together.extra.length);
    assert.ok(!known([...mine, ...theirs].sort((a, b) => a - b)).ok, 'taper tout le temps ne compte pas');
    assert.ok(!judge(mine.slice(0, Math.floor(mine.length / 2))).ok, 'la moitié ne suffit pas');
  }
});

test('amérique : on part toujours du bon nombre de crans pour accorder le tambour d’eau', () => {
  for (const { notes, gaps } of step('lac').challenge.levels) {
    assert.deepEqual(notes, [...new Set(notes)].sort((a, b) => a - b), 'du plus grave au plus aigu');
    for (const gap of gaps) for (let i = 0; i < 40; i++) for (const last of [-1, 0, 2]) {
      const { target, start } = pickTuning(notes.length, gap, () => i / 40, last);
      assert.equal(Math.abs(target - start), gap);
      assert.ok(target >= 0 && target < notes.length && start >= 0 && start < notes.length && target !== last);
    }
  }
});

test('amérique : chaque étape nomme un peuple, et dit que nos airs sont inventés', () => {
  const people = { baie: /Tulalip.*quileutes/s, canyon: /lakota.*Diné/s, plaine: /peuples des Plaines/, lac: /Haudenosaunee.*onondaga/s, neige: /inuit/, aurore: /Wabanakis.*Mi’kmaq/s };
  for (const s of amerique.steps) {
    const { truth, legend, legendTitle } = s.discover;
    assert.match(`${truth} ${legend}`, people[s.id], s.id);
    assert.match(`${truth} ${legend}`, /inventée?s? pour/, `${s.id} : dire ce qui est inventé`);
    assert.ok(legendTitle, `${s.id} : aucun récit raconté, donc un titre à soi`);
  }
});
