import { test } from 'node:test';
import assert from 'node:assert/strict';
import adventure from '../js/adventures/pirates.js';
import { SHANTY, STEP_OF, WORDS } from '../js/adventures/kits/pirates.js';

const step = (id) => adventure.steps.find((s) => s.id === id);
const part = (score, instrument) => score.parts.filter((p) => p.instrument === instrument).flatMap((p) => p.notes);
const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

test('pirates : ni arme, ni combat, ni alcool, dans aucun texte', () => {
  const forbidden = /\b(sabres?|épées?|canons?|boulets?|pistolets?|armes?|combats?|batailles?|abordages?|planches?|rhum|alcool|ivres?|tuer|tué|morts?|sang|crânes?|crochets?|noyés?|attaqu\w+|bagarres?|couteaux?|pendus?)\b/iu;
  // Les réglages de la musique ne sont pas lus par l'enfant (« canon » y est une façon de jouer à plusieurs voix).
  const texts = [...strings({ ...adventure, music: null }), ...Object.values(SHANTY).flatMap((s) => [s.name, s.call, s.reply]), ...Object.values(WORDS).map((w) => w.card)].filter((t) => !t.startsWith('<'));
  assert.ok(texts.length > 200);
  for (const t of texts) assert.doesNotMatch(t.normalize('NFC'), forbidden, t);
});

test('chants à hisser : on tire avec l’équipage, jamais pendant l’appel', () => {
  for (const [id, s] of Object.entries(SHANTY)) {
    const beats = s.pulls.length;
    assert.equal(s.lead.beats, beats, id);
    assert.equal(s.crew.beats, beats, id);
    const pulls = [...s.pulls].flatMap((c, i) => (c === 'X' ? [i] : []));
    assert.ok(pulls.length >= 2 && pulls[0] >= 2, `${id} : on a le temps d’écouter le meneur`);
    for (const i of pulls) {
      assert.ok(s.crew.some((n) => Math.abs(n.at - i) < 1e-6), `${id} : l’équipage chante sur la case ${i}`);
      assert.ok(!s.lead.some((n) => n.at < i + 1 && n.at + n.len > i + 1e-6), `${id} : le meneur se tait sur la case ${i}`);
    }
  }
  const { rounds, pulse } = step('pont').challenge;
  assert.equal(rounds.length, 3);
  assert.equal(pulse.length, 3);
  for (const r of rounds) assert.deepEqual([r.length, r.every((id) => SHANTY[id]), new Set(r).size], [3, true, 3]);
});

test('bouteilles : chaque lettre est bien le nom de sa note', () => {
  const CLASSES = [0, 2, 4, 5, 7, 9, 11];
  assert.deepEqual('ABCDEFG'.split('').map((l) => CLASSES[STEP_OF[l]]), [9, 11, 0, 2, 4, 5, 7]);
  for (const w of Object.values(WORDS)) {
    assert.deepEqual(w.notes.map((n) => n.midi % 12), w.letters.map((l) => CLASSES[STEP_OF[l]]), w.word);
    assert.equal(w.word.length, w.letters.length);
    // Une seule tessiture, facile à lire en clé de sol et à chanter.
    for (const n of w.notes) assert.ok(n.midi >= 60 && n.midi <= 76, w.word);
  }
  for (const r of step('plage').challenge.rounds.flat()) {
    assert.ok(['lire', 'ecrire'].includes(r.way) && r.from.length > 1);
    for (const id of r.from) assert.ok(WORDS[id], id);
  }
  // À l'oreille, deux mots proposés n'ont jamais la même mélodie.
  const heard = Object.values(WORDS).map((w) => w.notes.map((n) => n.midi).join());
  assert.equal(new Set(heard).size, heard.length);
});

test('la levée : autant de petites notes avant la vague que la réponse', () => {
  const { question } = step('baie').challenge;
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const { answer, score } = question(i % 3);
    const waves = part(score, 'pirateHoule').map((n) => n.at);
    const tune = score.parts[0].notes;
    const before = tune.filter((n) => n.at < 16).length;
    assert.equal(before, Number(answer));
    assert.ok(waves.includes(16) && tune.some((n) => n.at === 16), 'une note se pose sur la vague');
    assert.ok(waves.filter((w) => w < tune[0].at).length >= 1, 'on entend des vagues avant la mélodie');
    // Rien ne dépasse la case : la levée est serrée contre la vague.
    if (before) assert.ok(tune[before - 1].at + tune[before - 1].len > 15.99);
    seen.add(`${i % 3}${answer}`);
  }
  assert.equal(seen.size, 3 + 4 + 4);
});

test('changer de cap : même air si tous les pas sont les mêmes, et assez de place pour l’entendre', () => {
  const { question } = step('passe').challenge;
  const shape = (notes) => notes.slice(1).map((n, i) => [n.midi - notes[i].midi, n.at - notes[i].at].join('/')).join(' ');
  for (let i = 0; i < 300; i++) {
    const { answer, score } = question(i % 3);
    const [first, second] = [part(score, 'sifflet'), part(score, 'concertina')];
    assert.equal(shape(first) === shape(second), answer !== 'autre');
    const move = second[0].midi - first[0].midi;
    if (answer === 'haut') assert.ok(move > 0);
    if (answer === 'bas') assert.ok(move < 0);
    assert.notEqual(move, 0);
    for (const n of [...first, ...second]) assert.ok(n.midi >= 52 && n.midi <= 86, `note ${n.midi}`);
  }
});

test('hornpipe : pas balancés et trois coups pour finir', () => {
  const { patterns, bar } = step('ponton').challenge;
  const all = patterns.flat();
  assert.ok(all.some((p) => p.hits.startsWith('X--xX--x')) && all.some((p) => p.hits.startsWith('X-x-X-x-')));
  assert.equal(all.find((p) => p.name === 'Les trois coups').hits, 'X--xX---X---X---');
  for (const p of all) assert.equal(p.hits.length, bar);
  // Égale et balancée : les mêmes notes, dans le même ordre.
  const [even, swung] = step('ponton').discover.demos.slice(0, 2).map((d) => part(d.score, 'violon'));
  assert.deepEqual(even.map((n) => n.midi), swung.map((n) => n.midi));
  assert.notDeepEqual(even.map((n) => n.at), swung.map((n) => n.at));
});

test('la chanson de l’enfant : le meneur seul, puis l’équipage, et le refrain revient', () => {
  const spec = step('ile').challenge;
  const [a, b, c] = [spec.cards[3], spec.cards[1], spec.cards[4]];
  const phrases = spec.shape.map((i) => [a, b, c][i].notes);
  const score = spec.arrange(phrases, new Set(spec.layers.map((l) => l.id)));
  const crew = part(score, 'pirateChoeur');
  assert.deepEqual(spec.shape, [0, 1, 2, 1]);
  for (const from of [0, 32]) {
    assert.equal(crew.filter((n) => n.at >= from && n.at < from + 8).length, 0, 'le meneur commence seul');
    assert.ok(crew.some((n) => n.at >= from + 8 && n.at < from + 16), 'l’équipage répond');
  }
  const refrain = (from) => crew.filter((n) => n.at >= from && n.at < from + 16).map((n) => [n.midi, n.at - from]);
  assert.deepEqual(refrain(16), refrain(48));
  assert.ok(refrain(16).length > 8);
  for (const p of score.parts) assert.ok(p.notes.every((n) => n.at < 64) && p.notes.beats === 64, p.instrument);
  // Sans aucun instrument choisi, la concertina joue quand même toute la chanson.
  assert.equal(spec.arrange(phrases, new Set()).parts.length, 1);
});
