import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectPitch } from '../js/pitch.js';
import { midiOfFreq } from '../js/music.js';
import adventure, { JASMINE } from '../js/adventures/chine.js';
import { bloom, FLOWERS, luoguSteps, path, petals, PRESS, readJianpu, rung, midiOfRung, SILK, silkSamples, singBranch } from '../js/adventures/kits/chine.js';

const step = (id) => adventure.steps.find((s) => s.id === id);
const FIVE = [0, 2, 4, 7, 9];

test('guzheng, guqin et pipa : chaque corde sonne juste (à 8 centièmes de demi-ton près)', () => {
  for (const [name, string] of Object.entries(SILK)) for (const sr of [44100, 48000]) for (let midi = 45; midi <= 84; midi += 3) {
    const s = silkSamples(sr, midi, string);
    const start = Math.floor(sr * 0.2);
    const r = detectPitch(s.subarray(start, start + 4096), sr, { minRms: 0.0005 });
    assert.ok(r, `${name} : pas de hauteur trouvée pour ${midi}`);
    const cents = 100 * (midiOfFreq(typeof r === 'number' ? r : r.freq) - midi);
    assert.ok(Math.abs(cents) < 8, `${name}, corde ${midi} à ${sr} Hz : ${cents.toFixed(1)} cents`);
    assert.ok(s.every((v) => Number.isFinite(v) && Math.abs(v) <= 1.0001));
  }
});

test('main gauche : la note part de la corde pincée et arrive sur la note voulue', () => {
  for (const [from, to] of [[64, 65], [69, 71], [62, 64]]) {
    const curve = path(from, to, 1.2);
    assert.ok(Math.abs(12 * Math.log2(curve[0])) < 0.01 && Math.abs(12 * Math.log2(curve.at(-1)) - (to - from)) < 0.01);
  }
  assert.equal(PRESS[3], 1, 'du 3 au 4 : un demi-ton');
  assert.equal(PRESS[6], 2, 'du 6 au 7 : un ton');
});

test('jianpu : les chiffres, les points, les croches et les tirets se lisent bien', () => {
  const line = readJianpu('3 5_ 6_ 1\' - 6, 4');
  assert.deepEqual(line.map((n) => n.midi), [64, 67, 69, 72, 57, 65]);
  assert.deepEqual(line.map((n) => n.len), [2, 1, 1, 4, 2, 2]);
  assert.deepEqual(line.map((n) => n.at), [0, 2, 3, 4, 8, 10]);
  assert.throws(() => readJianpu('8'));
  assert.throws(() => readJianpu('Do'));
});

test('jianpu : chaque mélodie se joue avec les cordes proposées, et finit sur un temps', () => {
  const c = step('murier').challenge;
  c.lines.forEach((lines, level) => {
    assert.ok(lines.length > c.goal && new Set(lines).size === lines.length);
    for (const line of lines) {
      const notes = readJianpu(line);
      assert.equal(notes.beats % 2, 0, line);
      for (const n of notes) {
        const string = { 4: n.midi - PRESS[3], 7: n.midi - PRESS[6] }[n.digit] ?? n.midi;
        assert.ok(c.strings[level].includes(string), `niveau ${level}, ${line} : pas de corde pour ${n.digit}`);
        if ([4, 7].includes(n.digit)) assert.equal(level, 2, 'la main gauche est pour les grands');
      }
    }
  });
});

test('fleurs : la mélodie nue reste toujours dessous, et chaque fleur a son nombre de notes', () => {
  assert.deepEqual([-5, 0, 3, 5, 7].map((r) => rung(midiOfRung(r))), [-5, 0, 3, 5, 7]);
  for (const from of [57, 60, 62, 64, 67, 69, 72]) for (const to of [57, 60, 62, 64, 67, 69, 72, 65]) for (const [kind, { notes }] of Object.entries(FLOWERS)) {
    const p = petals(kind, from, to);
    assert.equal(p.length, notes, kind);
    assert.equal(p[0][0], from, 'une fleur commence par sa note');
    assert.equal(p.reduce((s, [, len]) => s + len, 0), 4, 'toutes les fleurs durent pareil');
    for (const [m] of p) assert.ok(FIVE.includes(m % 12) && m >= 48 && m <= 88);
    // La dernière petite note n'est pas déjà la suivante : on entendrait mal où commence le bouton d'après.
    if (kind === 'prunier') assert.notEqual(p.at(-1)[0], to);
  }
});

test('fleurs : chaque branche est chantable, finit sur Do, et a la place pour ses fleurs', () => {
  const c = step('the').challenge;
  c.branches.forEach((branches, level) => {
    const { flowers, kinds } = c.levels[level];
    assert.ok(branches.length >= flowers.length && kinds[0] === 'bouton');
    for (const buds of branches) {
      assert.ok(Math.max(...flowers) < buds.length, 'le dernier bouton ne fleurit pas');
      assert.equal(buds.at(-1) % 12, 0);
      buds.forEach((m, i) => { assert.ok(FIVE.includes(m % 12)); if (i) assert.ok(m !== buds[i - 1] && Math.abs(m - buds[i - 1]) <= 7, buds.join()); });
      const notes = singBranch(buds, buds.map((_, i) => (i < buds.length - 1 ? kinds[i % kinds.length] : 'bouton')));
      assert.deepEqual(notes.filter((n) => n.first).map((n) => n.midi), buds);
    }
  });
});

test('hétérophonie : la mélodie fleurie dure autant que la mélodie nue et repasse par ses notes', () => {
  for (const { notes, name } of step('pavillon').challenge.cards) for (const much of [0, 1, 2]) {
    const flowered = bloom(notes, much);
    assert.equal(flowered.beats, notes.beats);
    for (const n of notes) assert.ok(flowered.some((x) => Math.abs(x.at - n.at) < 1e-9 && x.midi === n.midi), `${name}, ${much}`);
    flowered.forEach((x, i) => { if (i) assert.ok(Math.abs(x.at - flowered[i - 1].at - flowered[i - 1].len) < 1e-9, `${name} : ni trou ni chevauchement`); });
    if (much) assert.ok(flowered.length >= bloom(notes, much - 1).length);
  }
});

test('« Mo Li Hua » : l’air traditionnel est entier, sur les cinq notes, quatorze mesures à quatre temps', () => {
  assert.equal(JASMINE.beats, 14 * 8);
  assert.ok(JASMINE.every((n) => FIVE.includes(n.midi % 12)));
  assert.deepEqual(JASMINE.slice(0, 7).map((n) => n.midi), [64, 64, 67, 69, 72, 72, 69]);
  assert.deepEqual(JASMINE.slice(11, 22).map((n) => n.midi), JASMINE.slice(0, 11).map((n) => n.midi), 'la première phrase se dit deux fois');
  assert.equal(JASMINE.at(-1).midi, 55);
});

test('gongs : huit pas, les deux sons à chaque fois, et des rythmes tous différents', () => {
  const c = step('theatre').challenge;
  assert.equal(new Set(c.patterns.flat().map((p) => p.hits)).size, c.patterns.flat().length);
  assert.equal(new Set(c.patterns.flat().map((p) => p.name)).size, c.patterns.flat().length);
  for (const list of c.patterns) {
    assert.ok(list.length > c.draw - 1);
    for (const { hits, name } of list) {
      assert.match(hits, /^[CT][CT-]{7}$/, name);
      assert.deepEqual([...new Set(luoguSteps(hits).filter(Boolean).map((s) => s.kind))].sort(), ['cang', 'tai'], name);
    }
  }
});

test('la montagne qui écoute : la réponse correspond bien à ce qu’on entend', () => {
  const { question, choices } = step('cascade').challenge;
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  for (let i = 0; i < 200; i++) {
    const level = i % 3;
    const q = question(level);
    assert.ok(choices(level).some((c) => c.id === q.answer));
    if (level === 2) { assert.equal(q.score.parts.length, 2); assert.ok(q.score.parts[1].notes[0].at > q.score.parts[0].notes.at(-1).at); continue; }
    const { instrument, notes } = q.score.parts[0];
    const seconds = mean(notes.map((n) => n.len)) * q.score.pulse;
    if (q.answer === 'montagne') assert.ok(mean(notes.map((n) => n.midi)) < 56 && seconds > 1);
    if (q.answer === 'riviere') assert.ok(seconds < 0.3 && notes.every((n, k) => !k || Math.abs(n.midi - notes[k - 1].midi) <= 3));
    if (q.answer === 'pluie') assert.ok(notes.filter((n, k) => k && n.midi === notes[k - 1].midi).length >= 5);
    assert.equal(instrument === 'chinePerle', q.answer === 'lune');
  }
});

test('composition : la mélodie de l’enfant reste dessous à chaque tour, avec ou sans les autres musiciens', () => {
  const c = step('pavillon').challenge;
  const ids = c.layers.map((l) => l.id);
  const pick = ['matin', 'pont', 'vent', 'lampe'].map((id) => c.cards.find((x) => x.id === id).notes);
  const beats = pick.reduce((s, p) => s + p.beats, 0);
  for (const layers of [[], ...ids.map((id) => [id]), ids]) {
    const score = c.arrange(pick, new Set(layers));
    const tune = score.parts.find((p) => p.instrument === 'erhu').notes;
    assert.equal(tune.length, 3 * pick.flat().length);
    assert.equal(tune.at(-1).midi % 12, 0);
    for (const p of score.parts) for (const n of p.notes) assert.ok(n.at >= 0 && n.at <= 3 * beats + 4 && Number.isFinite(n.midi), p.instrument);
    // De plus en plus de fleurs.
    const flute = score.parts.find((p) => p.instrument === 'dizi')?.notes;
    if (flute) assert.ok(flute.filter((n) => n.at < 2 * beats).length < flute.filter((n) => n.at >= 2 * beats).length);
  }
});

test('le rouleau : on avance de droite à gauche, sans que les étapes se touchent', () => {
  const pos = adventure.steps.map((s) => s.pos);
  pos.forEach(([x, y], i) => { assert.ok(x >= 7 && x <= 93 && y >= 20 && y <= 82); if (i) assert.ok(x < pos[i - 1][0] - 11.9); });
  for (let i = 1; i <= 6; i++) assert.ok(adventure.map.includes(`chine-t${i}`), `l’étape ${i} rend ses couleurs`);
});
