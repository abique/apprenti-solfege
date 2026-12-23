import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTO_SOUND, MEMORY_LEVELS, MEMORY_RHYTHMS, MEMORY_SOUNDS, MEMORY_STEPS, bestMemory, chosenSound, firstPart, isUnlocked, lengthText,
  memoryGifts, memoryRecord, memoryUnit, nextLength, recordKey, recordMemory, soundFor, unlockHint,
} from '../js/memory.js';
import { ADVENTURE_BY_ID, completeStep } from '../js/adventures/index.js';
import { makeTune } from '../js/melody.js';
import { INSTRUMENTS } from '../js/instruments.js';
import { makeProfile, normalizeProfile } from '../js/storage.js';

test('mémoire : la phrase garde son début et grandit, par notes ou par mesures', () => {
  for (const { midis, style } of MEMORY_LEVELS) for (const { id: step } of MEMORY_STEPS) {
    const tune = makeTune(midis, { bars: 32, style });
    let [size, before] = [0, []];
    for (let k = 0; k < 12; k++) {
      size = nextLength(step, size);
      const phrase = firstPart(tune, step, size);
      assert.deepEqual(phrase.slice(0, before.length), before);
      assert.ok(phrase.length > before.length);
      if (step === 'note') assert.equal(phrase.length, size); else assert.equal(phrase.at(-1).bar, size - 1);
      before = phrase;
    }
  }
});

test('mémoire : une partie ne recommence pas dix fois le même début', () => {
  const rounds = (step, best) => { const out = []; let n = 0; while (n <= best) { n = nextLength(step, n, best); out.push(n); } return out; };
  assert.deepEqual(rounds('note', 0), [2]);
  assert.deepEqual(rounds('note', 10), [5, 7, 9, 11]);
  assert.deepEqual(rounds('mesure', 0), [1]);
  assert.deepEqual(rounds('mesure', 4), [2, 3, 4, 5]);
  for (const best of [6, 12, 20, 30]) assert.ok(rounds('note', best).length <= 12, `record ${best}`);
  assert.ok(memoryUnit('simple', 2) > memoryUnit('simple', 10) && memoryUnit('vif', 60) >= 0.2);
});

test('mémoire : l’instrument « Automatique » suit la gamme', () => {
  const p = makeProfile({ name: 'Test', companion: 'yuzu' });
  assert.equal(chosenSound(p), AUTO_SOUND);
  for (const level of MEMORY_LEVELS) { assert.ok(MEMORY_SOUNDS.some((s) => s.id === level.sound), level.id); assert.equal(soundFor(p, level).id, level.sound); }
  assert.ok(new Set(MEMORY_LEVELS.map((l) => l.sound)).size >= 9);
  p.settings.memorySound = 'harpe';
  assert.equal(chosenSound(p), AUTO_SOUND, 'pas encore gagnée : on reste en automatique');
  p.settings.memorySound = 'piano';
  assert.ok(MEMORY_LEVELS.every((l) => soundFor(p, l).id === 'piano'));
});

test('mémoire : record par niveau, bonus seulement quand on le bat, sauvegarde conservée', () => {
  const p = makeProfile({ name: 'Test', companion: 'yuzu' });
  assert.equal(bestMemory(p), null);
  assert.deepEqual(recordMemory(p, 'lumiere', 0), { best: 0, prevBest: 0, isRecord: false, bonus: 0 });
  assert.deepEqual(recordMemory(p, 'lumiere', 5), { best: 5, prevBest: 0, isRecord: true, bonus: 0 });
  assert.deepEqual(recordMemory(p, 'lumiere', 4), { best: 5, prevBest: 5, isRecord: false, bonus: 0 });
  assert.deepEqual(recordMemory(p, 'lumiere', 7), { best: 7, prevBest: 5, isRecord: true, bonus: 3 });
  recordMemory(p, 'gamme', 6);
  assert.equal(p.notes, 3);
  assert.deepEqual([bestMemory(p).level.id, bestMemory(p).best], ['lumiere', 7]);
  // Les mesures ont leur propre record, et ne remplacent pas celui des notes.
  recordMemory(p, recordKey(MEMORY_LEVELS[0], 'mesure'), 3);
  assert.deepEqual([memoryRecord(p, MEMORY_LEVELS[0], 'note'), memoryRecord(p, MEMORY_LEVELS[0], 'mesure')], [7, 3]);
  assert.deepEqual([bestMemory(p).level.id, bestMemory(p).step], ['lumiere', 'note']);
  assert.deepEqual([lengthText(MEMORY_LEVELS[0], 'note', 7), lengthText(MEMORY_LEVELS[0], 'mesure', 1), lengthText(MEMORY_RHYTHMS[0], 'note', 4)], ['7 notes', '1 mesure', '4 coups']);
  assert.equal(normalizeProfile(JSON.parse(JSON.stringify(p))).memory.lumiere.best, 7);
  assert.deepEqual(normalizeProfile({ name: 'Ancien' }).memory, {});
  assert.deepEqual(p.progress, {}, 'le jeu ne change pas les niveaux');
});

test('mémoire : les sons et la gamme mystérieuse se gagnent en aventure', () => {
  const p = makeProfile({ name: 'Test', companion: 'yuzu' });
  assert.ok(MEMORY_SOUNDS.every((s) => INSTRUMENTS[s.id]));
  assert.deepEqual(MEMORY_SOUNDS.filter((s) => isUnlocked(p, s)).map((s) => s.id), ['piano']);
  for (const x of [...MEMORY_SOUNDS, ...MEMORY_LEVELS].filter((y) => y.unlock)) {
    const adv = ADVENTURE_BY_ID[x.unlock[0]];
    assert.ok(!isUnlocked(p, x));
    assert.match(unlockHint(x), /^avec .+, dans « .+ »$/);
    assert.ok(memoryGifts(...x.unlock).includes(x.name));
    const done = structuredClone(p);
    completeStep(done, adv, adv.steps.find((s) => s.id === x.unlock[1]));
    assert.ok(isUnlocked(done, x));
  }
});
