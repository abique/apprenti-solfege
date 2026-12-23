import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectPitch } from '../js/pitch.js';
import { midiOfFreq } from '../js/music.js';
import { pluckSamples, STRINGS } from '../js/instruments.js';
import adventure from '../js/adventures/tibet.js';
import { CURVES, GUESTS, VOICE_LOW, arkaSteps, breathPlan, curveAt, curveGap, judgeEnd, longestHole, sung } from '../js/adventures/kits/tibet.js';

const step = (id) => adventure.steps.find((s) => s.id === id);
const demo = (id, i) => step(id).discover.demos[i].score;
const melody = (score, ...instruments) => score.parts.filter((p) => instruments.includes(p.instrument)).flatMap((p) => p.notes);
const CLOUDS = [2, 4, 7, 9, 0]; // Ré Mi Sol La Do
const floats = (notes, what) => { for (const n of notes) assert.ok(CLOUDS.includes(n.midi % 12), `${what} : la note ${n.midi} n’est pas dans la gamme des nuages`); };

test('dranyen : chaque corde sonne juste (à 8 centièmes de demi-ton près)', () => {
  for (const sr of [44100, 48000]) for (let midi = 50; midi <= 81; midi += 3) {
    const s = pluckSamples(sr, midi, STRINGS.dranyen);
    const start = Math.floor(sr * 0.2);
    const r = detectPitch(s.subarray(start, start + 4096), sr, { minRms: 0.0005 });
    assert.ok(r, `pas de hauteur trouvée pour ${midi}`);
    const cents = 100 * (midiOfFreq(typeof r === 'number' ? r : r.freq) - midi);
    assert.ok(Math.abs(cents) < 8, `corde ${midi} à ${sr} Hz : ${cents.toFixed(1)} cents`);
  }
});

test('mélodies : cinq notes, et les airs entiers finissent sur Ré', () => {
  const airs = { matin: melody(demo('trompes', 3), 'gyaling'), chantier: melody(demo('toit', 2), 'lingbu', 'dranyen'), pont: melody(demo('pont', 2), 'dranyen'), final: melody(demo('col', 1), 'lingbu') };
  for (const [name, notes] of Object.entries(airs)) {
    assert.ok(notes.length > 12, name);
    floats(notes, name);
    assert.equal(notes.reduce((a, b) => (b.at >= a.at ? b : a)).midi % 12, 2, `${name} finit sur Ré`);
  }
  // Le premier groupe s'arrête en l'air, le second ramène la mélodie à la maison.
  const [call, reply] = step('toit').challenge.song;
  assert.deepEqual([call.beats, reply.beats], [8, 8]);
  assert.notEqual(call.at(-1).midi % 12, 2);
  assert.equal(reply.at(-1).midi % 12, 2);
});

test('trompes : seul, il y a des trous ; en relais, jamais', () => {
  const holes = (score) => { const [first, ...rest] = melody(score, 'dungchen').map((n) => ({ from: n.at, to: n.at + n.len })); return longestHole(first.to, Math.max(...rest.map((n) => n.to)), rest); };
  assert.ok(holes(demo('trompes', 0)) >= 2);
  assert.equal(holes(demo('trompes', 1)), 0);
  assert.equal(longestHole(10, 12, []), 2);
  assert.equal(longestHole(10, 12, [{ from: 9.5, to: 12.4 }]), 0);
  assert.equal(longestHole(10, 12, [{ from: 9, to: 9.8 }, { from: 10.5, to: 11 }]), 1);
  assert.equal(longestHole(10, 12, [{ from: 10.25, to: 13 }]), 0.25);
  for (const l of step('trompes').challenge.levels) for (let i = 0; i < 40; i++) {
    const plan = breathPlan(12, l);
    plan.forEach((p, k) => {
      assert.ok(p.to - p.from >= l.hold[0]);
      if (!k) return;
      const rest = p.from - plan[k - 1].to;
      assert.ok(rest >= l.rest[0] - 1e-9 && rest <= l.rest[1] + 1e-9);
      // Un seul souffle de l'enfant couvre la respiration, avec de la marge des deux côtés ; et il a le temps de reprendre de l'air.
      assert.ok(l.air > rest + 1.5, 'son souffle est trop court');
      assert.ok(l.hold[0] > 2.2, 'il n’a pas le temps de respirer');
      assert.ok(rest > l.room * 2, 'ne rien faire ne doit pas suffire');
    });
  }
});

test('courbes : elles glissent sans marche, et se distinguent à l’oreille', () => {
  for (const [id, { points }] of Object.entries(CURVES)) {
    assert.deepEqual([points[0][0], points.at(-1)[0]], [0, 1], id);
    for (let i = 1; i <= 200; i++) {
      const [a, b] = [curveAt(points, (i - 1) / 200), curveAt(points, i / 200)];
      assert.ok(b >= 0 && b <= 14, id);
      assert.ok(Math.abs(b - a) < 1, `${id} saute à ${i / 200}`);
    }
    const [note] = sung(id);
    assert.equal(note.midi, VOICE_LOW + points[0][1]);
    assert.ok(Math.abs(note.to.at(-1) - VOICE_LOW - points.at(-1)[1]) < 1e-9);
  }
  const { levels } = step('courbes').challenge;
  for (const [level, l] of levels.entries()) {
    assert.ok(l.curves.length >= l.games.length, 'une courbe différente à chaque fois');
    // Il existe toujours assez de courbes nettement différentes pour remplir les réponses.
    for (const id of l.curves) {
      const picked = [];
      for (const k of Object.keys(CURVES)) if (k !== id && curveGap(id, k) >= l.apart && picked.every((q) => curveGap(k, q) >= l.apart * 0.8)) picked.push(k);
      assert.ok(picked.length >= (level ? 2 : 1), `${id}, niveau ${level} : ${picked}`);
    }
  }
});

test('fin de page : la vraie fin est acceptée, même tremblante ; une autre ne l’est pas', () => {
  const { levels } = step('courbes').challenge;
  for (const { curves, cut, room } of levels.slice(1)) for (const id of curves) {
    const { points } = CURVES[id];
    const draw = (f) => Array.from({ length: 30 }, (_, i) => { const x = cut + ((1 - cut) * i) / 29; return [x, f(x, curveAt(points, x), i)]; });
    assert.ok(judgeEnd(points, cut, draw((x, s) => s), room).ok, id);
    assert.ok(judgeEnd(points, cut, draw((x, s, i) => s + (i % 2 ? 1.4 : -1.4)), room).ok, `${id} en tremblant`);
    const wrong = judgeEnd(points, cut, draw((x, s) => 14 - s), room);
    if (Math.abs(curveAt(points, 1) - 7) > 3) { assert.ok(!wrong.ok, `${id} à l’envers`); assert.equal(wrong.higher, curveAt(points, 1) < 7); }
  }
});

test('le toit : huit temps, un bâton et un pied dans chaque rythme, et tout reste jouable', () => {
  const { patterns, pulse, draw } = step('toit').challenge;
  assert.equal(patterns.length, 3);
  patterns.forEach((list, level) => {
    assert.ok(list.length > draw - 1);
    assert.equal(new Set(list.map((p) => p.name)).size, list.length);
    for (const { name, hits } of list) {
      const steps = arkaSteps(hits);
      assert.equal(steps.length, 8, name);
      assert.ok(steps.some((s) => s?.kind === 'dame') && steps.some((s) => s?.kind === 'pas'), name);
      assert.ok(steps.some((s) => !s), `${name} : il faut un endroit où respirer`);
    }
    // Jamais plus vite que quatre coups par seconde environ.
    assert.ok(pulse[level] >= 0.24);
  });
});

test('écoute : le nuage vient toujours en dernier, et les visiteurs passent avant la fin du son', () => {
  for (const { rounds, guests, vel } of step('cour').challenge.levels) {
    assert.ok(rounds >= 3 && rounds <= 4);
    assert.equal(guests.at(-1), 'souffle');
    assert.ok(guests.every((g) => GUESTS[g]) && guests.length >= 4);
    assert.ok(vel > 0.2, 'le petit bruit doit rester audible');
  }
});

test('composition : départ, chemin, grand ciel, un vrai silence, puis le départ revient', () => {
  const c = step('col').challenge;
  const ids = c.layers.map((l) => l.id);
  assert.deepEqual(c.shape, [0, 1, 2, 0]);
  for (const card of c.cards) {
    floats(card.notes, card.name);
    assert.equal(card.notes.beats, 8);
    assert.equal(card.notes.at(-1).midi % 12 === c.tonic % 12, !!card.home, card.name);
  }
  assert.equal(new Set(c.cards.map((x) => JSON.stringify(x.notes))).size, c.cards.length);
  const phrases = ['aube', 'vent', 'oies', 'aube'].map((id) => c.cards.find((x) => x.id === id).notes);
  const full = c.arrange(phrases, new Set(ids));
  for (const id of ids) {
    assert.ok(full.parts.some((p) => p.instrument === id), id);
    const alone = c.arrange(phrases, new Set([id]));
    assert.ok(alone.parts.some((p) => p.instrument === 'lingbu'), 'il reste toujours la mélodie');
    assert.equal(alone.parts.length, 3, `${id} seul`);
  }
  // Pendant l'espace, rien ne commence, sauf la tingsha ; les trompes entrent juste avant le retour.
  const line = melody(full, 'lingbu');
  const back = 24 + 4;
  assert.ok(!line.some((n) => n.at >= 24 && n.at < back) && line.some((n) => n.at === back));
  assert.ok(!full.parts.filter((p) => !['tingsha', 'dungchen'].includes(p.instrument)).some((p) => p.notes.some((n) => n.at >= 24 && n.at < back)));
  assert.deepEqual(line.filter((n) => n.at >= back).map((n) => n.midi), phrases[0].map((n) => n.midi));
});

test('le nuage qui écoutait : étapes bien espacées, religion annoncée et jamais moquée', () => {
  const pos = adventure.steps.map((s) => [s.pos[0] * 6.8, s.pos[1] * 3.4]);
  pos.forEach((a, i) => pos.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 80)));
  assert.equal(new Set(adventure.steps.map((s) => s.who.creature.name)).size, 6);
  const holy = /Bouddha|Padmasambhava|bodhisattva|prière|dharma/i;
  for (const { id, discover: d } of adventure.steps) if (holy.test(d.legend)) assert.match(d.legendTitle, /bouddhisme|monastères/, id);
  // Le Bouddha et les maîtres ne sont ni des personnages, ni des dessins, ni des sujets de blague.
  const rest = JSON.stringify({ ...adventure, steps: adventure.steps.map((s) => ({ ...s, discover: { ...s.discover, legend: '' } })) });
  assert.doesNotMatch(rest, holy);
  // L'écoute ne promet rien pour la santé.
  assert.doesNotMatch(JSON.stringify(adventure), /santé|guéri|soigne|stress/i);
});
