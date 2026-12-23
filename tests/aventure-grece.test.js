// Ce qui est propre à « La Grèce des Muses » : justesse des formes, des canons et du labyrinthe.
import test from 'node:test';
import assert from 'node:assert/strict';
import grece, { MUSIC } from '../js/adventures/grece.js';
import { contour, sayContour, wrongWays } from '../js/adventures/kits/grece.js';
import { join, modeTune } from '../js/adventures/score.js';

const step = (id) => grece.steps.find((s) => s.id === id);
const midis = (notes) => notes.map((n) => n.midi);
const leaps = (notes) => notes.slice(1).map((n, i) => Math.abs(n.midi - notes[i].midi));
/** Note tenue par une voix à cet instant (null pendant un silence). */
const sounding = (notes, at) => notes.find((n) => n.at <= at && at < n.at + n.len)?.midi ?? null;

test('Grèce : les deux tétracordes sont jumeaux, et font une octave de Mi à Mi', () => {
  const [low, high] = [[1, 2, 3, 4], [5, 6, 7, 8]].map((d) => midis(modeTune('greceDorien', 64, d.join(' '))));
  assert.deepEqual(low.map((m) => m + 7), high);
  assert.deepEqual([...low, ...high], step('tortue').discover.pads.midis);
  assert.deepEqual(leaps(MUSIC.TWINS.slice(0, 4)), [1, 2, 2]);
});

test('Grèce : une longue dure deux brèves, et chaque vers d’Homère a six pieds', () => {
  const lens = MUSIC.HOMER.map((n) => n.len);
  assert.equal(MUSIC.HOMER.beats, 2 * 6 * 4);
  for (let at = 0; at < MUSIC.HOMER.beats; at += 4) {
    const foot = MUSIC.HOMER.filter((n) => n.at >= at && n.at < at + 4).map((n) => n.len).join('');
    assert.ok(foot === '211' || foot === '22', `pied ${foot}`);
  }
  assert.ok(lens.every((l) => l === 1 || l === 2));
  for (let at = 0; at < MUSIC.GALLOP.beats; at += 4) assert.equal(MUSIC.GALLOP.filter((n) => n.at >= at && n.at < at + 4).map((n) => n.len).join(''), '112');
});

test('Grèce : dans les canons, les voix ne se heurtent jamais', () => {
  const HARSH = [1, 2, 6, 10, 11];
  MUSIC.ROUNDS.forEach((segments, k) => {
    assert.ok(segments.every((s) => s.beats === 8));
    for (const [a, x] of segments.entries()) {
      for (const y of segments.slice(a + 1)) {
        for (let at = 0; at < 8; at++) {
          const [m, n] = [sounding(x, at), sounding(y, at)];
          if (m === null || n === null) continue;
          assert.ok(!HARSH.includes(Math.abs(m - n) % 12), `canon ${k + 1}, pulsation ${at} : ${m} contre ${n}`);
        }
      }
    }
    // L'autre mélodie dure autant et s'accorde avec le canon à chaque début de mesure.
    const [whole, other] = [join(...segments), MUSIC.OTHERS[k]];
    assert.equal(other.beats, whole.beats);
    for (let at = 0; at < whole.beats; at += 4) assert.ok(!HARSH.includes(Math.abs(sounding(whole, at) - sounding(other, at)) % 12), `autre mélodie ${k + 1}, pulsation ${at}`);
    assert.notDeepEqual(midis(whole), midis(other));
  });
});

test('Grèce : pas, sauts, glissades et bonds se distinguent sans ambiguïté', () => {
  const { pas, sauts, glisse, mixte } = MUSIC.MOVES;
  for (const t of pas) assert.ok(leaps(t).every((d) => d <= 2) && t.every((n) => n.to == null));
  for (const t of sauts) assert.ok(leaps(t).every((d) => d >= 3) && leaps(t).filter((d) => d >= 5).length >= 3, midis(t));
  for (const t of glisse) assert.ok(t.filter((n) => n.to != null).length >= 2);
  for (const t of mixte) assert.ok(leaps(t)[0] >= 7 && leaps(t).slice(1).every((d) => d <= 2), midis(t));
});

test('Grèce : à chaque carrefour, un seul couloir a la forme de la mélodie', () => {
  const { songs, ways, pulse } = step('labyrinthe').challenge;
  assert.equal(songs.length, 3);
  songs.forEach((level, l) => level.forEach((song) => {
    assert.equal(song.at(-1).at(-1).midi, 64, 'le fil finit sur Mi');
    for (const phrase of song) {
      for (let i = 0; i < 40; i++) {
        const wrong = wrongWays(phrase, ways[l] - 1, l === 0);
        assert.equal(wrong.length, ways[l] - 1, contour(phrase));
        const shapes = [phrase, ...wrong].map(contour);
        assert.equal(new Set(shapes).size, ways[l], shapes.join(' '));
        // Un mauvais couloir a le même rythme : seule sa forme change.
        for (const w of wrong) assert.deepEqual(w.map((n) => [n.at, n.len]), phrase.map((n) => [n.at, n.len]));
      }
    }
    // On ne peut pas répondre toujours pareil.
    assert.ok(new Set(song.map(contour)).size > 1);
    const seconds = song.reduce((s, p) => s + p.beats, 0) * pulse[l];
    assert.ok(seconds >= 8 && seconds <= 20, `${seconds} s`);
  }));
});

test('Grèce : la forme d’un couloir se dit en mots', () => {
  assert.equal(sayContour('+++'), 'monte');
  assert.equal(sayContour('+--'), 'monte, puis descend');
  assert.equal(sayContour('--=+'), 'descend, reste sur la même note, puis monte');
});

test('Grèce : la chanson de Seikilos garde ses 8 mesures de 6 temps', () => {
  assert.equal(MUSIC.SEIKILOS.beats, 48);
  for (let at = 0; at < 48; at += 6) assert.equal(MUSIC.SEIKILOS.filter((n) => n.at >= at && n.at < at + 6).reduce((s, n) => s + n.len, 0), 6);
  assert.deepEqual([Math.min(...midis(MUSIC.SEIKILOS)), Math.max(...midis(MUSIC.SEIKILOS))], [64, 76]); // elle tient dans une octave
});

test('Grèce : le chant grandit, la strophe revient, et l’épode finit sur Mi', () => {
  const c = step('olympe').challenge;
  assert.deepEqual(c.shape, [0, 1, 0, 1, 2]);
  const phrases = c.shape.map((i) => c.cards.filter((x) => x.home)[i].notes);
  const score = c.arrange(phrases, new Set(c.layers.map((l) => l.id)));
  const first = (name) => Math.min(...score.parts.filter((p) => p.instrument === name).flatMap((p) => p.notes.map((n) => n.at)));
  assert.deepEqual([first('cithare'), first('aulos'), first('sirene')], [0, 32, 64]);
  for (const p of score.parts) assert.ok(p.notes.every((n) => n.at + n.len <= 80), p.instrument);
  // Un seul instrument choisi : il joue depuis le début.
  for (const only of ['aulos', 'sirene']) assert.equal(c.arrange(phrases, new Set([only])).parts[0].notes[0].at, 0);
});
