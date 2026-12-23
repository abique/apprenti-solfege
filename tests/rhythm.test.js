import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judgeFree, judgeLap, rhythmKeys } from '../js/rhythmLoop.js';
import { digitOf } from '../js/ui.js';
import { ALL_RHYTHM_GAMES, RHYTHM_GAMES, RHYTHM_LEVELS, TRAVEL_GAMES, isRhythmOpen, recordRhythm, rhythmStars, rhythmTotal, starsFor } from '../js/rhythm.js';
import { CHALLENGES } from '../js/adventures/challenges.js';
import { completeStep } from '../js/adventures/index.js';
import { INSTRUMENTS } from '../js/instruments.js';
import { makeProfile, normalizeProfile } from '../js/storage.js';

const at = (times, kind) => times.map((t) => ({ t, ...(kind && { kind }) }));
const LAP = { length: 2.4 };
const beat = [0, 0.6, 0.9, 1.5, 1.8, 2.1];

test('boucle : un tour juste est accepté, même avec le retard d’une tablette', () => {
  assert.ok(judgeLap(at(beat), at(beat), LAP).ok);
  const late = judgeLap(at(beat), at(beat.map((t) => t + 0.2)), LAP);
  assert.ok(late.ok && Math.abs(late.offset - 0.2) < 0.01);
  assert.ok(judgeLap(at(beat), at(beat.map((t, i) => t + 0.1 + (i % 2 ? 0.06 : -0.05))), LAP).ok, 'petites irrégularités');
  assert.ok(judgeLap(at(beat), at(beat.slice(1)), LAP).ok, 'un oubli sur six');
  // Le tour est un cercle : le premier temps joué un rien trop tôt compte pour ce tour-ci.
  const early = judgeLap(at([0, 1.2]), at([-0.05, 1.17]), LAP);
  assert.ok(early.ok);
});

test('boucle : ce qui est faux est refusé, et on sait dire pourquoi', () => {
  assert.ok(!judgeLap(at(beat), [], LAP).ok);
  assert.ok(!judgeLap(at(beat), at(beat.slice(0, 3)), LAP).ok);
  assert.ok(!judgeLap(at(beat), at(Array.from({ length: 16 }, (_, i) => i * 0.15)), LAP).ok, 'taper partout ne suffit pas');
  const extra = judgeLap(at([0, 1.2]), at([0, 0.6, 1.2]), LAP);
  assert.deepEqual([extra.ok, extra.extra, extra.missed], [false, [1], []]);
  const missed = judgeLap(at([0, 0.6, 1.2]), at([0, 1.2]), LAP);
  assert.deepEqual([missed.ok, missed.extra, missed.missed], [false, [], [1]]);
  assert.deepEqual(missed.devs.map((d) => Math.abs(d) < 1e-9), [true, true]);
});

test('boucle : deux sons, on distingue la place du rythme', () => {
  const model = [{ t: 0, kind: 'don' }, { t: 0.6, kind: 'don' }, { t: 1.2, kind: 'ka' }];
  assert.ok(judgeLap(model, model.map((x) => ({ ...x, t: x.t + 0.2 })), LAP).ok);
  const swapped = judgeLap(model, model.map((x) => ({ ...x, kind: 'don' })), LAP);
  assert.deepEqual([swapped.ok, swapped.swapped, swapped.missed, swapped.extra], [false, [2], [], []], 'bon rythme, mauvais son');
});

test('mémoire de rythme : chacun sa vitesse, mais les silences comptent', () => {
  const model = [0, 2, 4, 8, 10, 11, 12, 16];
  const play = (step, list = model) => list.map((x) => 5 + x * step);
  for (const step of [0.18, 0.28, 0.4]) assert.ok(judgeFree(model, play(step), 0.28).ok, `croche de ${step} s`);
  // Une vitesse qui glisse de 15 % en route reste juste.
  assert.ok(judgeFree(model, model.map((x) => x * 0.28 * (1 + x * 0.009)), 0.28).ok);
  assert.ok(judgeFree(model, play(0.28).map((t, i) => t + (i % 2 ? 0.05 : -0.04)), 0.28).ok, 'petites irrégularités');
  assert.deepEqual([judgeFree(model, play(0.28).slice(1), 0.28).why, judgeFree(model, [...play(0.28), 11], 0.28).why], ['moins', 'plus']);
  assert.equal(judgeFree(model, play(0.12), 0.28).why, 'vite');
  assert.equal(judgeFree(model, play(0.6), 0.28).why, 'lent');
  const early = judgeFree(model, play(0.28, [0, 2, 4, 6, 8, 9, 10, 14]), 0.28);
  assert.equal(early.why, 'place', 'un silence avalé');
  assert.ok(early.wrong.includes(3) && early.places[3] < 8);
  assert.ok(!judgeFree(model, play(0.28, [0, 2, 4, 6, 8, 10, 12, 14]), 0.28).ok, 'tout pareil ne suffit pas');
});

test('jeux de rythme : chaque jeu est complet aux trois niveaux', () => {
  assert.equal(new Set(ALL_RHYTHM_GAMES.map((g) => g.id)).size, ALL_RHYTHM_GAMES.length);
  assert.ok(TRAVEL_GAMES.length >= 7);
  for (const g of ALL_RHYTHM_GAMES) assert.ok(CHALLENGES[g.challenge.type] && g.name && g.desc && g.icon.startsWith('<svg'), g.id);
  for (const { id, challenge: c } of RHYTHM_GAMES) {
    if (c.type === 'rhythm') assert.ok(INSTRUMENTS[c.instrument]);
    RHYTHM_LEVELS.forEach((_, level) => {
      assert.ok(c.pulse[level] > 0.2 && c.patterns[level].length >= c.draw, `${id}, niveau ${level}`);
      for (const { name, hits } of c.patterns[level]) {
        assert.match(hits, c.type === 'rhythm' ? /^X[Xx-]+$/ : /^D[DK-]+$/, name);
        assert.ok([8, 16].includes(hits.length) && hits.includes('-'), name);
      }
      assert.equal(new Set(c.patterns[level].map((x) => x.hits)).size, c.patterns[level].length, `${id} : deux fois le même rythme`);
    });
  }
});

test('jeux de rythme : étoiles, ♪ et sauvegarde ; les voyages se gagnent en aventure', () => {
  const p = makeProfile({ name: 'Test', companion: 'yuzu' });
  const [game] = RHYTHM_GAMES;
  assert.deepEqual([0, 1, 2, 5, 6, 40].map(starsFor), [3, 3, 2, 2, 1, 1]);
  assert.deepEqual(recordRhythm(p, game, 0, 9), { stars: 1, before: 0, better: true, bonus: 0 });
  assert.deepEqual(recordRhythm(p, game, 0, 0), { stars: 3, before: 1, better: true, bonus: 3 });
  recordRhythm(p, game, 0, 9);
  assert.equal(rhythmStars(p, game, 0), 3, 'une étoile gagnée ne se perd pas');
  assert.equal(p.notes, 3);
  assert.equal(rhythmTotal(p).won, 3);
  assert.deepEqual(normalizeProfile(JSON.parse(JSON.stringify(p))).rhythm, p.rhythm);
  assert.deepEqual(normalizeProfile({ name: 'Ancien' }).rhythm, {});
  assert.deepEqual(p.progress, {}, 'le jeu ne change pas les niveaux');
  const travel = TRAVEL_GAMES[0];
  assert.ok(!isRhythmOpen(p, travel) && isRhythmOpen(p, game));
  completeStep(p, travel.adv, travel.step);
  assert.ok(isRhythmOpen(p, travel));
});

test('boucle : les deux mains peuvent tomber ensemble, et chacune compte', () => {
  const model = [{ t: 0, kind: 'g' }, { t: 0, kind: 'd' }, { t: 0.8, kind: 'd' }, { t: 1.2, kind: 'g' }, { t: 1.6, kind: 'd' }];
  // La droite arrive un peu avant la gauche.
  const both = [{ t: 0.09, kind: 'd' }, { t: 0.12, kind: 'g' }, { t: 0.9, kind: 'd' }, { t: 1.31, kind: 'g' }, { t: 1.7, kind: 'd' }];
  const r = judgeLap(model, both, LAP);
  assert.deepEqual([r.ok, r.swapped, r.missed, r.extra], [true, [], [], []]);
  const one = judgeLap(model, both.slice(1), LAP);
  assert.deepEqual([one.ok, one.swapped, one.missed], [false, [], [1]], 'il manque la main droite');
});

test('rythme : fort ou léger, seul le moment compte ; mais on sait quel coup a changé de son', () => {
  const model = [{ t: 0, kind: 'fort' }, { t: 0.6, kind: 'leger' }, { t: 1.2, kind: 'fort' }];
  const same = model.map((x) => ({ ...x, kind: 'fort' }));
  const r = judgeLap(model, same, { ...LAP, anySound: true });
  assert.deepEqual([r.ok, r.swapped], [true, [1]]);
  assert.ok(!judgeLap(model, same.slice(1), { ...LAP, anySound: true }).ok, 'un oubli reste un oubli');
});

test('clavier : tout marche avec un son, une main par son quand il y en a deux', () => {
  const press = (keys, k, e = {}) => keys[k]?.(e);
  const one = {}, two = {}, heard = [];
  rhythmKeys((k, fn) => { one[k] = fn; }, () => heard.push('x'));
  rhythmKeys((k, fn) => { two[k] = fn; }, () => heard.push('fort'), () => heard.push('leger'));
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { assert.ok(one[`Key${letter}`], letter); assert.ok(two[`Key${letter}`], letter); }
  press(one, ' '); press(one, 'KeyP'); press(two, ' '); press(two, 'KeyF'); press(two, 'KeyJ');
  press(two, 'KeyJ', { repeat: true }); // une touche tenue ne tape qu'une fois
  assert.deepEqual(heard, ['x', 'x', 'fort', 'fort', 'leger']);
});

test('clavier : les chiffres marchent aussi sur un clavier français', () => {
  assert.deepEqual([{ key: '3', code: 'Digit3' }, { key: '"', code: 'Digit3' }, { key: '&', code: 'Digit1' }, { key: '7', code: 'Numpad7' }, { key: 'a', code: 'KeyQ' }, { key: '0', code: 'Digit0' }].map(digitOf), [3, 3, 1, 7, 0, 0]);
});
