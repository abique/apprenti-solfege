import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MEMORY_LEVELS, MEMORY_SOUNDS, bestMemory, isUnlocked, memoryBeat, memoryGifts, recordMemory, unlockHint } from '../js/memory.js';
import { ADVENTURE_BY_ID, completeStep } from '../js/adventures/index.js';
import { growPhrase } from '../js/adventures/challenges.js';
import { INSTRUMENTS } from '../js/instruments.js';
import { makeProfile, normalizeProfile } from '../js/storage.js';

test('mémoire : la phrase garde son début et gagne une note voisine', () => {
  for (const { midis } of MEMORY_LEVELS) for (let k = 0; k < 50; k++) {
    let phrase = [];
    for (let n = 1; n <= 20; n++) {
      const next = growPhrase(midis, phrase);
      assert.equal(next.length, n);
      assert.deepEqual(next.slice(0, -1), phrase);
      assert.ok(midis.includes(next.at(-1)) && next.at(-1) !== phrase.at(-1));
      phrase = next;
    }
  }
  assert.ok(memoryBeat(2) > memoryBeat(10) && memoryBeat(50) >= 0.35);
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
