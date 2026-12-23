// Musique et bruits d'ambiance : ils changent tout le temps, restent dans la gamme du lieu, et laissent du silence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ADVENTURES } from '../js/adventures/index.js';
import { INSTRUMENTS } from '../js/instruments.js';
import { MODES } from '../js/adventures/score.js';
import { eventWait } from '../js/ambience.js';
import { ambientSpec, composeChapter, degreeToMidi, endsHome, KINDS, PAD_KINDS, readCell } from '../js/ambientMusic.js';

/** Hasard reproductible. */
function seeded(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
}
const steps = ADVENTURES.flatMap((adv) => adv.steps.map((step) => ({ name: `${adv.id}/${step.id}`, adv, spec: ambientSpec(adv, step) })));

test('chaque étape a une musique d’ambiance bien décrite', () => {
  for (const { adv, name, spec } of steps) {
    assert.ok(spec, `${name} : pas de musique`);
    for (const id of Object.keys(adv.music.steps || {})) assert.ok(adv.steps.some((s) => s.id === id), `${adv.id} : étape ${id} inconnue`);
    assert.ok(MODES[spec.mode], `${name} : gamme ${spec.mode}`);
    for (const [id] of spec.leads) assert.ok(INSTRUMENTS[id], `${name} : instrument ${id}`);
    for (const o of spec.ostinato) {
      assert.ok(INSTRUMENTS[o.instrument], `${name} : instrument ${o.instrument}`);
      const beats = o.hits ? o.hits.length : readCell(o.cell).beats;
      assert.equal(beats % spec.bar, 0, `${name} : l’accompagnement ${o.hits || o.cell} ne tombe pas sur la mesure`);
    }
    for (const k of spec.kinds) assert.ok(KINDS.includes(k), `${name} : manière ${k}`);
    if (spec.kinds.includes('berce')) assert.ok(spec.ostinato.length, `${name} : rien pour bercer`);
    if (spec.pad) assert.ok(PAD_KINDS.includes(spec.pad.kind), `${name} : fond ${spec.pad.kind}`);
    assert.ok(new Set(spec.cells).size >= 5, `${name} : au moins cinq phrases différentes`);
    assert.ok(spec.cells.some((x) => endsHome(x, spec.mode)) && spec.cells.some((x) => !endsHome(x, spec.mode)), `${name} : des phrases qui finissent et d’autres qui attendent`);
    assert.ok(spec.rest[0] >= 4, `${name} : des silences entre les chapitres`);
  }
});

test('la musique d’ambiance reste dans sa gamme et finit chez elle', () => {
  for (const { name, spec } of steps) {
    const scale = new Set(MODES[spec.mode].map((s) => (spec.tonic + s) % 12));
    const pitched = new Set([...spec.leads.map(([id]) => id), ...spec.ostinato.filter((o) => o.cell).map((o) => o.instrument)]);
    let last = null;
    for (let seed = 1; seed <= 40; seed++) {
      const ch = composeChapter(spec, seeded(seed * 7919), last);
      assert.ok(ch.seconds >= 4 && ch.seconds <= 75, `${name} (${ch.kind}) : ${ch.seconds.toFixed(0)} s`);
      const voices = ch.notes.filter((n) => n.voice);
      assert.ok(voices.length >= 2, `${name} (${ch.kind}) : trop vide`);
      for (const n of ch.notes) {
        assert.ok(n.at >= 0 && n.at < ch.seconds && n.dur > 0 && n.vel > 0 && n.vel < 0.75, `${name} : note mal placée`);
        if (pitched.has(n.instrument)) assert.ok(scale.has(n.midi % 12), `${name} : ${n.midi} hors de la gamme`);
        assert.ok(n.midi >= 33 && n.midi <= 96, `${name} : ${n.instrument} ${n.midi} trop loin`);
      }
      last = ch;
    }
  }
});

test('deux chapitres de suite ne se ressemblent pas', () => {
  for (const { name, spec } of steps) {
    const rnd = seeded(42);
    const seen = new Set();
    let last = null;
    for (let i = 0; i < 12; i++) {
      const ch = composeChapter(spec, rnd, last);
      if (last) assert.ok(ch.kind !== last.kind || ch.lead !== last.lead || ch.cells.join() !== last.cells.join(), name);
      seen.add(ch.notes.filter((n) => n.voice).map((n) => n.midi).join());
      last = ch;
    }
    assert.ok(seen.size >= 9, `${name} : ${seen.size} mélodies différentes sur 12`);
  }
});

test('les degrés, dans les gammes de cinq, six ou sept notes', () => {
  assert.equal(degreeToMidi('do', 60, 8), 72);
  assert.equal(degreeToMidi('do', 60, 0), 59);
  assert.equal(degreeToMidi('do', 60, -2), 55);
  assert.equal(endsHome('3 2:2 1:4', 'do'), true);
  assert.equal(endsHome('6 7 8:4', 'do'), true);
  assert.equal(endsHome('3 2~1:4', 'do'), true);
  assert.equal(endsHome('3 4 5:4', 'do'), false);
  assert.throws(() => readCell('1 x 3'));
});

test('les petits bruits sont rares, et le deviennent encore plus', () => {
  assert.ok(eventWait(0.3, 1, 0, () => 0) >= 6);
  assert.ok(eventWait(0.3, 1, 0, () => 1) >= 12);
  assert.ok(eventWait(4, 9, 180, () => 0.5) > 2 * eventWait(4, 9, 0, () => 0.5));
});
