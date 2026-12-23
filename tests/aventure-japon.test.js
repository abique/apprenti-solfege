import { test } from 'node:test';
import assert from 'node:assert/strict';
import japon, { ride } from '../js/adventures/japon.js';
import { donkaSyllables, judgeDonka, judgeMa, maTolerance } from '../js/adventures/kits/japon.js';
import { modeTune, scoreBeats, tune } from '../js/adventures/score.js';
import { recipeScore } from '../js/adventures/challenges.js';
import { midiToNote, noteName } from '../js/music.js';

const step = (id) => japon.steps.find((s) => s.id === id);
const names = (mode, tonic, text) => modeTune(mode, tonic, text).map((n) => noteName(midiToNote(n.midi)));

test('japon : les gammes annoncées dans les textes sont bien celles qu’on joue', () => {
  assert.deepEqual(names('japonMiyako', 64, '1 2 3 4 5 6'), ['Mi', 'Fa', 'La', 'Si', 'Do', 'Mi']);
  assert.deepEqual(names('japonMinyo', 64, '1 2 3 4 5 6'), ['Mi', 'Sol', 'La', 'Si', 'Ré', 'Mi']);
  assert.deepEqual(names('japonMinyo', 62, '1 2 3 4 5 6'), ['Ré', 'Fa', 'Sol', 'La', 'Do', 'Ré'], 'les notes du shakuhachi');
  assert.deepEqual(names('japonRyukyu', 60, '1 2 3 4 5 6'), ['Do', 'Mi', 'Fa', 'Sol', 'Si', 'Do'], 'la gamme d’Okinawa');
  // Tous les airs de koto de l'étang (sauf la comparaison en min'yō) restent dans miyako-bushi, basse comprise.
  const [koto, miyako, minyo, sakura] = step('etang').discover.demos;
  const classes = (score) => [...new Set(score.parts.flatMap((p) => p.notes.map((n) => n.midi % 12)))].sort((a, b) => a - b);
  for (const d of [koto, miyako, sakura]) assert.deepEqual(classes(d.score), [0, 4, 5, 9, 11], d.label);
  assert.deepEqual(classes(minyo.score), [2, 4, 7, 9, 11]);
});

test('japon : la même mélodie dans deux gammes ne change que de couleur', () => {
  const [, miyako, minyo] = step('etang').discover.demos.map((d) => d.score.parts[0].notes);
  assert.equal(miyako.length, minyo.length);
  miyako.forEach((n, i) => { assert.equal(n.at, minyo[i].at); assert.ok(Math.abs(n.midi - minyo[i].midi) <= 2); });
  assert.ok(miyako.some((n, i) => n.midi !== minyo[i].midi));
});

test('japon : le quiz des gammes ne se devine jamais au hasard (chaque air contient les notes qui changent)', () => {
  const { challenge } = step('etang');
  for (const level of [0, 1, 2]) for (let i = 0; i < 150; i++) {
    const { answer, score } = challenge.question(level);
    const heard = new Set(score.parts[0].notes.map((n) => (n.midi - 64 + 24) % 12));
    const own = { japonMiyako: [1, 8], japonMinyo: [3, 10], japonRyukyu: [4, 11] };
    for (const [id, degrees] of Object.entries(own)) degrees.forEach((d) => assert.equal(heard.has(d), id === answer, `${answer} : degré ${d}`));
  }
});

test('japon : don, ka, doko, kara', () => {
  const say = (p) => donkaSyllables(p).map((s) => s?.say ?? '-').join(' ');
  assert.equal(say('D-DDD-K-'), 'don - do ko don - ka -');
  assert.equal(say('D-D-K-KK'), 'don - don - ka - ka ra');
  assert.equal(say('DDDDD-K-'), 'do ko do ko don - ka -');
  assert.equal(say('D-KKD-K-'), 'don - ka ra don - ka -');
  assert.deepEqual(step('pont').challenge.patterns[1].map((p) => p.name), ['don doko don', 'don don ka kara', 'don doko don ka', 'doko don ka ka']);
  for (const p of step('pont').challenge.patterns.flat()) assert.match(p.hits, /^D[DK-]{7}$/);
});

test('japon : au taiko, on juge le rythme et la place du coup, pas le retard du matériel', () => {
  const bar = [{ t: 0, kind: 'don' }, { t: 0.6, kind: 'don' }, { t: 1.2, kind: 'ka' }];
  const twice = [...bar, ...bar.map((x) => ({ ...x, t: x.t + 2.4 }))];
  const late = (list, dt) => list.map((x) => ({ ...x, t: x.t + dt }));
  assert.ok(judgeDonka(twice, twice, 0.13).ok);
  assert.ok(judgeDonka(twice, late(twice, 0.2), 0.13).ok, 'tablette avec 200 ms de retard');
  assert.ok(judgeDonka(twice, twice.map((x, i) => ({ ...x, t: x.t + (i % 2 ? 0.07 : -0.05) })), 0.13).ok);
  assert.ok(!judgeDonka(twice, [], 0.13).ok);
  const swapped = twice.map((x) => ({ ...x, kind: x.kind === 'don' ? 'ka' : 'don' }));
  assert.deepEqual(judgeDonka(twice, swapped, 0.13), { ok: false, rhythm: true }, 'bon rythme, mauvaise place');
  assert.ok(!judgeDonka(twice, twice.map((x) => ({ ...x, kind: 'don' })), 0.13).ok, 'tout au milieu');
  assert.ok(!judgeDonka([{ t: 0, kind: 'don' }], [{ t: 0, kind: 'don' }, { t: 0.6, kind: 'ka' }], 0.13).ok, 'un ka en trop');
});

test('japon : le ma, trop tôt, au bon moment, trop tard', () => {
  const { pulse, rounds, phrases } = step('bambous').challenge;
  [0, 1, 2].forEach((level) => rounds[level].forEach(({ beats, help }) => {
    const p = pulse[level];
    const target = 10;
    for (const dt of [-0.1, 0, 0.12, 0.3]) assert.equal(judgeMa(target, target + dt, beats, p), 0, `${beats} temps, ${dt} s`);
    assert.equal(judgeMa(target, target - p, beats, p), -1, 'un temps trop tôt');
    assert.equal(judgeMa(target, target + p * 1.4, beats, p), 1, 'plus d’un temps trop tard');
    assert.ok(maTolerance(beats, p, 9) <= p / 2, 'jamais assez large pour compter un temps de travers');
    assert.ok(help <= beats);
  }));
  phrases.forEach(({ lead, last }) => { assert.equal(lead.length, 3); assert.notEqual(last, lead.at(-1).midi); });
});

test('japon : jo-ha-kyū accélère sans marche, et chaque partie dure pareil', () => {
  const steady = tune('E4 F4 A4 B4 E4 F4 A4 B4');
  const fast = ride(steady, 1, 3);
  const gaps = fast.slice(1).map((n, i) => n.at - fast[i].at);
  gaps.slice(1).forEach((g, i) => assert.ok(g < gaps[i], 'toujours un peu plus vite'));
  assert.ok(Math.abs(fast.beats - 4) < 1e-9);
  assert.deepEqual(ride(steady, 2, 2).map((n) => n.at), steady.map((n) => n.at / 2));

  const { challenge: c } = step('fete');
  const score = recipeScore(c, ['lune', 'vent', 'carpe']);
  const kane = score.parts.find((p) => p.instrument === 'kane').notes;
  assert.ok(Math.abs(kane[0].at - c.cards[0].notes.beats) < 1e-9, 'ha commence quand la case « Ha » s’allume');
  const fue = score.parts.find((p) => p.instrument === 'japonFue').notes;
  assert.ok(Math.abs(fue[0].at - 2 * c.cards[0].notes.beats) < 1e-9, 'kyū commence quand la case « Kyū » s’allume');
  assert.ok(scoreBeats(score) * score.pulse < 16);
  // On peut éteindre tous les instruments : il reste toujours la mélodie.
  for (const layers of [[], ['taiko'], ['shamisen'], ['shakuhachi'], ['japonFue', 'kane']]) {
    const { parts } = c.arrange(c.cards.slice(0, 3).map((x) => x.notes), new Set(layers));
    assert.ok(parts.some((p) => p.notes.length > 5 && !['taiko', 'kane'].includes(p.instrument)), layers.join());
  }
});

test('japon : les mots japonais ne se coupent pas, et leurs dessins gardent leurs textes', () => {
  assert.ok(japon.steps[0].discover.text.includes('み\u2060や\u2060こ\u2060ぶ\u2060し'));
  for (const s of japon.steps) assert.ok(!s.scene.includes('\u2060') && !s.souvenir.icon.includes('\u2060'));
  assert.ok(!japon.map.includes('undefined') && !japon.steps.some((s) => s.scene.includes('undefined') || s.scene.includes('NaN')));
});
