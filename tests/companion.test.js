import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeProfile, normalizeProfile } from '../js/storage.js';
import { emptyTrack, record } from '../js/adaptive.js';
import { STAGES, POWERS } from '../js/avatars.js';
import { CATEGORIES } from '../js/exercises/index.js';
import { companionPowers, companionSVG, evolutionPending, evolutionPoints, evolutionProgress, nextEvolution, stageForPoints } from '../js/companion.js';

const profile = (progress = {}) => {
  const p = makeProfile({ name: 'Test', companion: 'mochi' });
  for (const [id, t] of Object.entries(progress)) p.progress[id] = { ...emptyTrack(), ...t };
  return p;
};

test('évolution : un nouveau joueur a un bébé sans pouvoir', () => {
  const p = profile();
  assert.equal(evolutionPoints(p), 0);
  assert.equal(evolutionPending(p), false);
  assert.deepEqual(nextEvolution(p), { stage: STAGES[1], missing: 5 });
  assert.ok(Object.values(companionPowers(p)).every((t) => t === 0));
  assert.match(companionSVG(p), /bébé/);
});

test('évolution : les niveaux réussis de tous les exercices s’additionnent', () => {
  const p = profile({ reading: { level: 3, best: 3 }, listening: { level: 1, best: 1 } });
  assert.equal(evolutionPoints(p), 4);
  assert.equal(evolutionPending(p), false);
  assert.equal(nextEvolution(p).missing, 1);
  p.progress.chords = { ...emptyTrack(), level: 1, best: 1 };
  assert.equal(evolutionPending(p), true);
  p.companionStage = 1; // cérémonie vue
  assert.equal(evolutionPending(p), false);
  assert.equal(evolutionProgress(p), 0);
});

test('évolution : redescendre d’un niveau ne fait jamais régresser le compagnon', () => {
  const p = profile({ reading: { level: 5, best: 5 } });
  const t = p.progress.reading;
  for (let i = 0; i < 10; i++) record(t, 'treble:C4', false, 8);
  assert.equal(t.level, 4);
  assert.equal(evolutionPoints(p), 5);
});

test('évolution : tout maîtriser donne le Maestro et tous les pouvoirs en diamant', () => {
  const p = profile(Object.fromEntries(CATEGORIES.map((c) => [c.id, { level: c.levels.length - 1, best: c.levels.length - 1, mastered: true }])));
  assert.equal(evolutionPoints(p), CATEGORIES.reduce((n, c) => n + c.levels.length, 0));
  assert.equal(nextEvolution(p), null);
  assert.equal(evolutionProgress(p), 1);
  assert.deepEqual(companionPowers(p), Object.fromEntries(CATEGORIES.map((c) => [c.id, 5])));
  // Le Maestro reste possible sans micro (donc sans chanter).
  assert.ok(evolutionPoints(p) - 7 >= STAGES[3].need);
});

test('évolution : paliers, un pouvoir par exercice, stade gardé dans la sauvegarde', () => {
  assert.deepEqual([0, 4, 5, 13, 14, 25, 26, 38].map(stageForPoints), [0, 0, 1, 1, 2, 2, 3, 3]);
  assert.deepEqual(POWERS.map((x) => x.id), CATEGORIES.map((c) => c.id));
  assert.equal(normalizeProfile({ name: 'A', companionStage: 2 }).companionStage, 2);
  for (const bad of [undefined, null, 'x', -1, NaN]) assert.equal(normalizeProfile({ name: 'A', companionStage: bad }).companionStage, 0);
  assert.equal(normalizeProfile({ name: 'A', companionStage: 99 }).companionStage, 3);
});
