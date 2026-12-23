import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BAR, makeRhythm, makeTune, restsOf, shortPhrase, strongSteps } from '../js/melody.js';
import { MEMORY_LEVELS } from '../js/memory.js';
import { ADVENTURES } from '../js/adventures/index.js';

const each = (fn, times = 60) => { for (const level of MEMORY_LEVELS) for (const style of ['simple', 'vif']) for (let k = 0; k < times; k++) fn(level.midis, style, `${level.id}, ${style}`); };

test('mélodie : des notes de la gamme, bien rangées dans les mesures', () => {
  each((midis, style, where) => {
    const tune = makeTune(midis, { bars: 8, style });
    assert.equal(tune.at(-1).bar, 7);
    tune.forEach((n, i) => {
      assert.ok(midis.includes(n.midi), where);
      assert.equal(n.bar, Math.floor(n.at / BAR));
      assert.ok(n.len >= 1 && n.at + n.len <= (n.bar + 1) * BAR, 'une note ne déborde pas de sa mesure');
      if (i) assert.ok(n.at >= tune[i - 1].at + tune[i - 1].len);
    });
  });
});

test('mélodie : pas de sur-place, peu d’allers-retours, jamais deux mesures pareilles à la suite', () => {
  let [notes, back, leaps] = [0, 0, 0];
  each((midis, style, where) => {
    const tune = makeTune(midis, { bars: 8, style });
    const steps = tune.map((n) => midis.indexOf(n.midi));
    const bars = Array.from({ length: 8 }, (_, b) => tune.filter((n) => n.bar === b).map((n) => `${n.midi}@${n.at % BAR}`).join());
    bars.forEach((b, i) => assert.notEqual(b, bars[i - 1], `${where} : mesures ${i} et ${i + 1}`));
    steps.forEach((s, i) => {
      if (i) assert.notEqual(s, steps[i - 1], `${where} : deux fois la même note`);
      notes++;
      if (i > 2 && s === steps[i - 2] && steps[i - 1] === steps[i - 3]) back++;
      if (i && Math.abs(s - steps[i - 1]) > 3) leaps++;
    });
  });
  assert.ok(back / notes < 0.03, `allers-retours : ${((100 * back) / notes).toFixed(1)} %`);
  assert.ok(leaps / notes < 0.03, `grands sauts : ${((100 * leaps) / notes).toFixed(1)} %`);
});

test('mélodie : la phrase finit à la maison, et se pose en l’air au milieu', () => {
  each((midis, style, where) => {
    const tune = makeTune(midis, { bars: 8, style });
    const lastOf = (bar) => tune.filter((n) => n.bar === bar).at(-1).midi;
    assert.equal((lastOf(7) - midis[0]) % 12, 0, where);
    assert.notEqual((lastOf(3) - midis[0]) % 12, 0, where);
    assert.ok(strongSteps(midis).map((i) => midis[i]).includes(lastOf(3)), where);
  });
});

test('mélodie : la deuxième mesure répond à la première, sur le même rythme', () => {
  each((midis, style) => {
    const tune = makeTune(midis, { bars: 4, style });
    const beat = (bar) => tune.filter((n) => n.bar === bar).map((n) => `${n.at % BAR}:${n.len}`).join();
    assert.equal(beat(0), beat(1));
    assert.notEqual(beat(1), beat(2));
  }, 20);
});

test('silences : au moins un par groupe de quatre mesures ; ils sont comptés à la bonne place', () => {
  each((midis, style, where) => {
    const tune = makeTune(midis, { bars: 9, style });
    for (const from of [0, 4]) assert.ok(restsOf(tune).some((r) => r.at >= from * BAR && r.at < (from + 4) * BAR), `${where} : pas de silence`);
  });
  assert.deepEqual(restsOf([{ at: 0, len: 2 }, { at: 4, len: 1 }, { at: 5, len: 3 }]), [{ at: 2, len: 2, after: 0 }]);
});

test('rythme seul et phrases courtes', () => {
  assert.ok(makeRhythm({ bars: 4 }).every((n) => n.midi === null && n.at % 2 === 0), 'le style simple n’a pas de croches');
  assert.ok(makeRhythm({ bars: 8, style: 'vif' }).some((n) => n.at % 2 === 1));
  for (let n = 1; n <= 8; n++) assert.equal(shortPhrase([60, 62, 64], n).length, n);
});

test('écho : les pads de chaque aventure donnent de vraies phrases, de la bonne longueur', () => {
  for (const adv of ADVENTURES) for (const { id, challenge: c } of adv.steps) {
    if (c.type !== 'echo') continue;
    c.pads.forEach((midis, level) => {
      for (const length of c.lengths[level]) for (let k = 0; k < 40; k++) {
        const phrase = shortPhrase(midis, length);
        assert.equal(phrase.length, length, `${adv.id}/${id}`);
        phrase.forEach((n, i) => assert.ok(midis.includes(n.midi) && n.midi !== phrase[i - 1]?.midi, `${adv.id}/${id}`));
      }
    });
  }
});
