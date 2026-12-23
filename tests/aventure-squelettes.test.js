import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ADVENTURE_BY_ID } from '../js/adventures/index.js';
import { balLesson, balLock, balRubs } from '../js/adventures/kits/squelettes.js';
import { modeTune, scoreBeats } from '../js/adventures/score.js';
import { midiToNote, noteName } from '../js/music.js';

const adv = ADVENTURE_BY_ID.squelettes;
const step = (id) => adv.steps.find((s) => s.id === id);
const names = (midis) => midis.map((m) => noteName(midiToNote(m)));
const pc = (m) => ((m % 12) + 12) % 12;

test('bal : les deux gammes mineures', () => {
  assert.deepEqual(names(modeTune('balNaturel', 57, '1 2 3 4 5 6 7 8').map((n) => n.midi)), ['La', 'Si', 'Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La']);
  assert.deepEqual(names(modeTune('balMineur', 57, '0 1 6').map((n) => n.midi)), ['Sol♯', 'La', 'Fa']);
});

test('bal, la porte : une seule clé pose l’accord, toutes les autres grincent', () => {
  assert.equal(balRubs([48, 64, 67, 72]), 0, 'Do majeur est calme');
  assert.equal(balRubs([65, 71]), 1, 'Fa et Si : le triton');
  const seen = [new Set(), new Set(), new Set()];
  for (const level of [0, 1, 2]) for (let round = 0; round < 4; round++) for (let i = 0; i < 300; i++) {
    const lock = balLock(level, round, { not: 60 });
    assert.notEqual(lock.home, 60, 'on change de tonalité d’un verrou à l’autre');
    assert.ok(balRubs(lock.tense) >= 1);
    // L'accord tendu contient toujours le triton : la note sous la tonique, et la quarte.
    assert.ok(lock.tense.some((m) => pc(m - lock.home) === 11) && lock.tense.some((m) => pc(m - lock.home) === 5));
    const calm = lock.keys.filter((k) => balRubs(k.midis) === 0);
    assert.deepEqual(calm.map((k) => k.kind), ['calme'], JSON.stringify(lock));
    assert.deepEqual([...new Set(calm[0].midis.map((m) => pc(m - lock.home)))].sort((a, b) => a - b), [0, lock.minor ? 3 : 4, 7]);
    assert.equal(new Set(lock.keys.map((k) => k.kind)).size, lock.keys.length, 'des clés toutes différentes');
    for (const m of [...lock.tense, ...lock.keys.flatMap((k) => k.midis)]) assert.ok(m >= 36 && m <= 96);
    lock.keys.forEach((k) => seen[level].add(k.kind));
  }
  assert.deepEqual([...seen[0]].sort(), ['ailleurs', 'calme', 'cogne'], 'le plus subtil attend le niveau 2');
  assert.equal(seen[2].size, 4);
  const { hints } = step('porte').challenge;
  for (const kind of ['ailleurs', 'cogne', 'presque']) assert.ok(hints[kind], `conseil pour « ${kind} »`);
  assert.match(balLesson({ home: 60, minor: false }), /^Si monte sur Do, Fa descend sur Mi…$/);
  assert.match(balLesson({ home: 60, minor: true }), /Fa descend sur Mi♭/);
  assert.match(balLesson({ home: 57, minor: false }), /^Sol♯ monte sur La, Ré descend sur Do♯…$/);
});

test('bal, l’orgue : la basse est vraiment obstinée, sauf quand la réponse est « elle change »', () => {
  const quiz = step('orgue').challenge;
  for (let i = 0; i < 300; i++) {
    const { answer, score } = quiz.question(2);
    const bass = score.parts[0].notes.map((n) => n.midi);
    const turns = [bass.slice(0, 4), bass.slice(4, 8), bass.slice(8, 12)];
    const same = turns.every((t) => t.join() === turns[0].join());
    assert.equal(same, answer !== 'change');
    if (answer === 'descend') assert.ok(turns[0].every((m, k) => !k || m < turns[0][k - 1]));
    if (answer === 'monte') assert.ok(turns[0].every((m, k) => !k || m > turns[0][k - 1]));
    for (const m of score.parts[2].notes) for (const b of score.parts[1].notes) {
      if (b.at < m.at + m.len && m.at < b.at + b.len) assert.ok(m.midi > b.midi, 'la mélodie ne cache jamais la basse');
    }
  }
});

test('bal, l’escalier : chaque air fait entendre la tierce qui change la couleur', () => {
  const quiz = step('escalier').challenge;
  for (let i = 0; i < 300; i++) {
    const { answer, score } = quiz.question(2);
    const notes = score.parts[0].notes;
    const half = score.parts[0].notes.beats / 2;
    const tonic = pc(notes.at(-1).midi);
    const color = (part) => {
      const steps = new Set(part.map((n) => pc(n.midi - tonic)));
      assert.ok(steps.has(3) !== steps.has(4), 'une tierce, et une seule');
      return steps.has(4) ? 'majeur' : 'mineur';
    };
    const heard = [color(notes.filter((n) => n.at < half)), color(notes.filter((n) => n.at >= half))].join('-');
    assert.equal(heard, { majeur: 'majeur-majeur', mineur: 'mineur-mineur', tombe: 'majeur-mineur', leve: 'mineur-majeur' }[answer]);
  }
});

test('bal, la valse : trois temps, l’harmonie suit chaque phrase, et tout finit en majeur', () => {
  const { cards, arrange, layers, shape } = step('bal').challenge;
  const home = cards.filter((c) => c.home), away = cards.filter((c) => !c.home);
  for (const c of cards) {
    assert.equal(c.notes.beats, 24, 'quatre mesures de trois temps');
    assert.equal(c.notes.chords.length, 4);
    assert.equal(c.notes.voice.beats, 24);
  }
  for (const refrain of home) for (const a of away) for (const b of away) {
    const phrases = shape.map((i) => [refrain, a, b][i].notes);
    for (const on of [layers.map((l) => l.id), [], ['os'], ['spectre', 'glas']]) {
      const score = arrange(phrases, new Set(on));
      assert.ok(scoreBeats(score) <= 132.001 && score.parts.length >= 1);
      const end = score.parts.flatMap((p) => p.notes.filter((n) => n.at >= 120).map((n) => pc(n.to ?? n.midi)));
      assert.ok(end.every((m) => [9, 1, 4].includes(m)) && end.includes(1), 'accord final de La majeur (Do♯)');
    }
  }
});
