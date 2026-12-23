// Kotsuzumi : le « pon » est une vraie note, qui descend juste après le coup ; le « ta » est plus aigu et plus sec.
import test from 'node:test';
import assert from 'node:assert/strict';
import { strokeSamples, STROKES } from '../js/adventures/kits/japon-tsuzumi.js';

const SR = 24000;
const dice = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
/** Force d'une fréquence (dB) dans une fenêtre de 60 ms. */
function partial(x, hz, from) {
  const [a, n] = [Math.round(from * SR), Math.round(0.06 * SR)];
  let [c, s] = [0, 0];
  for (let i = 0; i < n; i++) { const w = 1 - Math.cos((2 * Math.PI * i) / n); c += w * x[a + i] * Math.cos((2 * Math.PI * hz * i) / SR); s += w * x[a + i] * Math.sin((2 * Math.PI * hz * i) / SR); }
  return 20 * Math.log10((2 * Math.hypot(c, s)) / n + 1e-9);
}
/** La fréquence la plus forte entre deux bornes. */
const strongest = (x, from, low, high) => Array.from({ length: high - low }, (_, i) => low + i).reduce((best, hz) => (partial(x, hz, from) > partial(x, best, from) ? hz : best), low);

test('chaque coup part de zéro, sans saturer, et s’éteint', () => {
  for (const name of Object.keys(STROKES)) for (const vel of [0.1, 0.5, 1]) for (let seed = 1; seed < 6; seed++) {
    const x = strokeSamples(name, vel, dice(seed));
    assert.ok(x.every(Number.isFinite));
    assert.ok(Math.abs(x[0]) < 1e-6 && Math.abs(x.at(-1)) < 1e-3, name);
    assert.ok(x.reduce((m, v) => Math.max(m, Math.abs(v)), 0) < 1.26, name);
  }
});

test('le « pon » descend d’environ deux demi-tons et demi', () => {
  const x = strokeSamples('pon', 0.9, dice(2));
  const [first, last] = [strongest(x, 0.02, 230, 340), strongest(x, 0.25, 230, 340)];
  const fall = 12 * Math.log2(first / last);
  assert.ok(fall > 2 && fall < 3.2, `${first} Hz puis ${last} Hz`);
});

test('le « pon » a la couleur mesurée : harmoniques 1 et 3 en tête, et l’aigu qui s’éteint avant le grave', () => {
  const x = strokeSamples('pon', 0.9, dice(3));
  const at = (k, t) => partial(x, k * STROKES.pon.pitch(t + 0.03), t);
  assert.ok(at(3, 0.02) > at(2, 0.02) + 6 && at(1, 0.02) > at(2, 0.02) + 4);
  assert.ok(at(3, 0.2) < at(1, 0.2) - 10);
});

test('le « ta » est plus aigu et bien plus court', () => {
  const [pon, ta] = ['pon', 'ta'].map((name) => strokeSamples(name, 0.9, dice(4)));
  assert.ok(strongest(ta, 0, 200, 1200) > 900);
  const power = (x, a, b) => x.slice(a * SR, b * SR).reduce((s, v) => s + v * v, 0) / x.length;
  assert.ok(power(ta, 0.09, 0.15) < 0.01 * power(pon, 0.09, 0.15));
});

test('un coup doux est plus rond', () => {
  const bright = (vel) => { const x = strokeSamples('pon', vel, dice(5)); return partial(x, 8 * STROKES.pon.pitch(0.04), 0.01) - partial(x, STROKES.pon.pitch(0.04), 0.01); };
  assert.ok(bright(0.3) < bright(0.9) - 4);
});
