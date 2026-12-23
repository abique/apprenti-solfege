// Shakuhachi et shinobue : la note est juste, et le souffle et le son viennent de la même pression d'air.
import test from 'node:test';
import assert from 'node:assert/strict';
import { colorOf, fluteSamples, FLUTES, gestures, HARMONICS } from '../js/adventures/kits/japon-flutes.js';
import { freqOfMidi } from '../js/music.js';
import { detectPitch } from '../js/pitch.js';

const SR = 24000;
/** Un hasard qui se répète, pour que le test donne toujours le même résultat. */
const dice = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const play = (note, name = 'shakuhachi', seed = 1) => fluteSamples(note, FLUTES[name], dice(seed));
const cents = (x, t, midi) => { const s = Math.round(t * SR); const r = detectPitch(x.slice(s, s + 2048), SR); return 1200 * Math.log2((r?.freq ?? r) / freqOfMidi(midi)); };
const level = (x, from, to) => { const part = x.slice(Math.round(from * SR), Math.round(to * SR)); return 10 * Math.log10(part.reduce((s, v) => s + v * v, 0) / part.length + 1e-12); };
/** Force d'une fréquence (dB), entre deux instants. */
const partial = (x, hz, from, to) => {
  const [a, b] = [Math.round(from * SR), Math.round(to * SR)];
  let [c, s] = [0, 0];
  for (let i = a; i < b; i++) { const w = 1 - Math.cos((2 * Math.PI * (i - a)) / (b - a)); c += w * x[i] * Math.cos((2 * Math.PI * hz * i) / SR); s += w * x[i] * Math.sin((2 * Math.PI * hz * i) / SR); }
  return 20 * Math.log10((2 * Math.hypot(c, s)) / (b - a) + 1e-9);
};

test('une note tenue est juste, puis s’éteint sans claquement', () => {
  // Au-dessus, c'est le détecteur (fait pour la voix) qui se trompe d'octave.
  for (const [name, low, high] of [['shakuhachi', 62, 86], ['japonFue', 69, 84]]) for (let midi = low; midi <= high; midi += 3) {
    const x = play({ midi, dur: 1.6 }, name, midi);
    assert.ok(x.every(Number.isFinite));
    for (const t of [0.4, 0.8, 1.2]) assert.ok(Math.abs(cents(x, t, midi)) < 8, `${name} ${midi} à ${t} s : ${cents(x, t, midi)} centièmes`);
    assert.ok(Math.abs(x[0]) < 0.01 && Math.abs(x.at(-1)) < 0.001, `${name} ${midi}`);
  }
});

test('toutes les notes ont à peu près la même force', () => {
  for (const name of Object.keys(FLUTES)) {
    const all = [62, 65, 67, 69, 72, 74, 79, 84].map((midi) => level(play({ midi, dur: 1 }, name, midi), 0.3, 0.8));
    assert.ok(Math.max(...all) - Math.min(...all) < 6, `${name} : ${all.map((v) => v.toFixed(1))}`);
  }
});

test('la couleur suit les notes mesurées, et se mélange entre deux repères', () => {
  for (const [name, marks] of Object.entries(HARMONICS)) for (const { midi, dB, drop } of marks) {
    assert.equal(dB.length, drop.length, `${name} ${midi}`);
    const color = colorOf(name, midi);
    assert.ok(Math.abs((color[1].dB - color[0].dB) - (dB[1] - dB[0])) < 1e-9);
    assert.ok(Math.abs(10 * Math.log10(color.reduce((s, h) => s + 10 ** (h.dB / 10), 0))) < 3, `${name} ${midi}`);
  }
  // Ré grave : les harmoniques 2 à 4 passent devant la fondamentale. Ré aigu : presque pur.
  const [low, high] = [colorOf('shakuhachi', 62), colorOf('shakuhachi', 74)];
  assert.ok(low[1].dB > low[0].dB && low[2].dB > low[0].dB && high[1].dB < high[0].dB - 5);
});

test('souffler moins fort adoucit le timbre et le souffle, ensemble', () => {
  const [f, x] = [freqOfMidi(62), play({ midi: 62, dur: 2.4, vel: 0.9 })];
  const soft = play({ midi: 62, dur: 2.4, vel: 0.3 });
  const mean = (y, k) => [0.8, 1, 1.2, 1.4].reduce((s, t) => s + partial(y, k * f, t, t + 0.25), 0) / 4;
  const bright = (y) => mean(y, 4) - mean(y, 1);
  const breath = (y) => [10.5, 12.5, 14.5].reduce((s, k) => s + mean(y, k), 0) / 3 - mean(y, 1);
  assert.ok(bright(soft) < bright(x) - 5, `${bright(soft)} contre ${bright(x)}`);
  assert.ok(breath(soft) < breath(x) - 5, `${breath(soft)} contre ${breath(x)}`);
});

test('le souffle bat au rythme de la note', () => {
  const midi = 67;
  const x = play({ midi, dur: 2, vel: 0.9 });
  // Ce qui reste au-dessus de 5 kHz, c'est presque seulement de l'air : on suit sa force dans le temps.
  const f = freqOfMidi(midi);
  const high = x.map((v, i) => (i > 7 ? v - 4 * x[i - 1] + 6 * x[i - 2] - 4 * x[i - 3] + x[i - 4] : 0));
  const pulse = (hz) => { let [c, s, all] = [0, 0, 0]; for (let i = SR / 2; i < 1.5 * SR; i++) { const e = high[i] ** 2; all += e; c += e * Math.cos((2 * Math.PI * hz * i) / SR); s += e * Math.sin((2 * Math.PI * hz * i) / SR); } return (2 * Math.hypot(c, s)) / all; };
  assert.ok(pulse(f) > 0.35, `à la hauteur de la note : ${pulse(f)}`);
  assert.ok(pulse(f * 1.37) < 0.15, `ailleurs : ${pulse(f * 1.37)}`);
});

test('la note s’installe par le bas, et part d’un peu en dessous', () => {
  const style = FLUTES.shakuhachi;
  const move = gestures({ dur: 1 }, style, dice(3));
  assert.ok(move(0).pitch < -25 && Math.abs(move(0.3).pitch) < 4);
  const f = freqOfMidi(65);
  let early = 0;
  for (let seed = 1; seed <= 8; seed++) { const x = play({ midi: 65, dur: 1.5 }, 'shakuhachi', seed); early += partial(x, f, 0.02, 0.1) - partial(x, f, 0.5, 0.58) - (partial(x, 3 * f, 0.02, 0.1) - partial(x, 3 * f, 0.5, 0.58)); }
  assert.ok(early / 8 > 4, `avance de la fondamentale : ${early / 8} dB`);
});

test('dans une phrase, les notes s’enchaînent sans nouveau départ', () => {
  const alone = play({ midi: 67, dur: 0.8 });
  const linked = play({ midi: 67, dur: 0.8, from: 2 });
  assert.ok(level(linked, 0.01, 0.05) > level(alone, 0.01, 0.05) + 6);
  // La même note deux fois : un doigt frappe un trou, et la hauteur plonge un instant.
  assert.ok(gestures({ dur: 0.8, from: 0 }, FLUTES.shakuhachi, dice(1))(0.025).pitch < -90);
});

test('une glissade arrive sur l’autre note', () => {
  const x = play({ midi: 67, dur: 1.2, slide: 2 });
  assert.ok(Math.abs(cents(x, 0.95, 69)) < 15);
});
