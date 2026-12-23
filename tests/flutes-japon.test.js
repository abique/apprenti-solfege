// Shakuhachi et shinobue : la note est juste une fois posée, elle vit, et le souffle part avant la voix.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bambooCurves, FLUTES, jetCurve } from '../js/adventures/kits/japon-flutes.js';

const at = (curve, t, seconds) => curve[Math.round((t / seconds) * (curve.length - 1))];
const mean = (curve, from, to, seconds) => { const part = curve.slice(Math.round((from / seconds) * curve.length), Math.round((to / seconds) * curve.length)); return part.reduce((s, v) => s + v, 0) / part.length; };

test('une note tenue est juste, balance autour de sa hauteur, puis s’éteint', () => {
  for (const [name, style] of Object.entries(FLUTES)) for (let i = 0; i < 30; i++) {
    const { pitch, force, breath, seconds } = bambooCurves({ dur: 3 }, style);
    assert.ok(Math.abs(mean(pitch, 0.25, 2.9, seconds)) < 8, `${name} : ${mean(pitch, 0.25, 2.9, seconds)} centièmes`);
    assert.ok(Math.max(...pitch.slice(40, -90)) < 60 && Math.min(...pitch.slice(40, -90)) > -60, name);
    assert.equal(force.at(-1), 0);
    assert.equal(breath.at(-1), 0);
    for (const c of [pitch, force, breath]) assert.ok(c.every(Number.isFinite));
    assert.ok(Math.max(...force) < 1.45 && Math.min(...force) >= 0);
  }
});

test('l’air part avant la voix, et la note monte à sa place', () => {
  const { pitch, force, breath, seconds } = bambooCurves({ dur: 1 }, FLUTES.shakuhachi);
  assert.ok(at(breath, 0.02, seconds) > 0.8 && at(force, 0.02, seconds) < 0.2);
  assert.ok(at(pitch, 0, seconds) < -45 && Math.abs(at(pitch, 0.2, seconds)) < 8);
});

test('les notes courtes restent simples et justes', () => {
  for (let i = 0; i < 30; i++) {
    const { pitch, seconds } = bambooCurves({ dur: 0.4 }, FLUTES.shakuhachi);
    assert.ok(Math.abs(mean(pitch, 0.18, 0.4, seconds)) < 6);
  }
});

test('dans une phrase, les notes s’enchaînent sans nouveau départ d’air', () => {
  const alone = bambooCurves({ dur: 0.8 }, FLUTES.shakuhachi);
  const linked = bambooCurves({ dur: 0.8, from: 2 }, FLUTES.shakuhachi);
  assert.ok(linked.force[0] > 0.3 && alone.force[0] === 0);
  assert.ok(Math.max(...linked.breath.slice(0, 12)) < 0.5 * Math.max(...alone.breath.slice(0, 12)));
  // La même note deux fois : un doigt frappe, et la hauteur saute un instant.
  assert.ok(bambooCurves({ dur: 0.8, from: 0 }, FLUTES.shakuhachi).pitch[0] > 150);
});

test('une glissade arrive sur l’autre note', () => {
  const { pitch, seconds } = bambooCurves({ dur: 1.2, slide: 2 }, FLUTES.shakuhachi);
  assert.ok(Math.abs(at(pitch, 1, seconds) - 200) < 20);
});

test('le grave est riche, l’aigu presque pur ; souffler moins fort adoucit le timbre', () => {
  const harmonics = (midi, amp) => {
    const curve = jetCurve(midi);
    const N = 2048;
    return [1, 2, 3, 4].map((k) => {
      let [a, b] = [0, 0];
      for (let i = 0; i < N; i++) {
        const y = curve[Math.round(((amp * Math.cos((2 * Math.PI * i) / N)) / 1.4 + 1) / 2 * (curve.length - 1))];
        a += y * Math.cos((2 * Math.PI * k * i) / N); b += y * Math.sin((2 * Math.PI * k * i) / N);
      }
      return Math.hypot(a, b);
    });
  };
  const level = (h, k) => 20 * Math.log10(h[k - 1] / h[0]);
  assert.ok(level(harmonics(62, 1), 2) > -7 && level(harmonics(76, 1), 2) < -10);
  assert.ok(level(harmonics(62, 0.5), 3) < level(harmonics(62, 1), 3) - 4);
});
