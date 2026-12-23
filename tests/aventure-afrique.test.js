import { test } from 'node:test';
import assert from 'node:assert/strict';
import adventure from '../js/adventures/afrique.js';
import { CLOCHE, CYCLE, DJEMBE, LINES, djembeNotes, djembeSteps, fitOf, shifted, troisSteps } from '../js/adventures/kits/afrique.js';

const step = (id) => adventure.steps.find((s) => s.id === id);
const demo = (id, i) => step(id).discover.demos[i].score;
const heights = (score, instrument) => score.parts.filter((p) => p.instrument === instrument).flatMap((p) => p.notes.map((n) => n.midi));
const onsets = (score, instrument, midi) => score.parts.filter((p) => p.instrument === instrument).flatMap((p) => p.notes).filter((n) => midi == null || n.midi === midi).map((n) => n.at);
const PENTA = [0, 2, 4, 7, 9];

test('chaque étape dit où l’on est, et chez qui', () => {
  const where = { fleuve: ['Gambie', 'Mandinka'], cour: ['Guinée', 'Malinkés'], lagune: ['Ghana', 'Togo', 'Éwé'], studio: ['Lagos', 'Nigeria', 'yoruba'], rochers: ['Zimbabwe', 'Shona'], clairiere: ['République centrafricaine', 'Congo', 'Aka'] };
  for (const [id, words] of Object.entries(where)) {
    const text = [...step(id).story, step(id).discover.text].join(' ');
    for (const w of words) assert.ok(text.includes(w), `${id} : ${w}`);
  }
});

test('pas de clichés dans les textes', () => {
  const texts = [];
  JSON.stringify(adventure, (k, v) => { if (typeof v === 'string' && !v.includes('<')) texts.push(v); return v; });
  const all = texts.join('\n').toLowerCase();
  for (const w of ['tribu', 'hutte', 'primitif', 'jungle', 'safari', 'sauvage', 'pygmée', 'dans le sang', 'exotique', 'ancestral']) assert.ok(!all.includes(w), w);
});

test('kora : le motif tourne sur seize pas, en Fa lydien', () => {
  const white = [0, 2, 4, 5, 7, 9, 11];
  for (let i = 0; i < 4; i++) for (const m of heights(demo('fleuve', i), 'kora')) assert.ok(white.includes(m % 12), `démo ${i} : ${m}`);
  const [low] = demo('fleuve', 0).parts;
  const turn = (k) => low.notes.filter((n) => n.at >= k * 16 && n.at < (k + 1) * 16).map((n) => [n.at - k * 16, n.midi]);
  assert.deepEqual(turn(0), turn(1));
  // Toutes les parties finissent ensemble.
  for (const i of [2, 3]) {
    const last = demo('fleuve', i).parts.filter((p) => p.notes.at(-1).at >= 64).map((p) => Math.floor(p.notes.at(-1).at / 16));
    assert.equal(new Set(last).size, 1, `démo ${i}`);
  }
  for (const pads of step('fleuve').challenge.pads) assert.equal(pads[0] % 12, 5, 'on part de Fa');
});

test('djembé : trois sons distincts, et la cour se remplit', () => {
  assert.ok(DJEMBE.basse < 50 && DJEMBE.ton >= 50 && DJEMBE.ton < 64 && DJEMBE.claque >= 64);
  assert.deepEqual(djembeSteps('b-tc').map((s) => s?.kind ?? null), ['basse', null, 'ton', 'claque']);
  assert.deepEqual(djembeNotes('b-tc').map((n) => [n.at, n.midi]), [[0, 43], [2, 55], [3, 67]]);
  const { rounds } = step('cour').challenge;
  assert.equal(rounds.length, 3);
  for (const [level, list] of rounds.entries()) {
    list.forEach((r, i) => {
      const beats = r.hits.length;
      assert.match(r.hits, /^[btc][btc-]+$/, r.name);
      assert.equal(beats % r.group, 0, r.name);
      assert.ok(r.pulse >= 0.18, `${r.name} trop rapide`);
      for (const b of r.band || []) assert.equal(b.notes.beats, beats, `${r.name} : ${b.instrument} ne tourne pas avec le djembé`);
      const friends = (r.band || []).length;
      if (i) assert.ok(friends > (list[i - 1].band || []).length, `${r.name} : un ami de plus à chaque manche`);
      if (level) assert.ok(friends >= 1);
    });
    assert.ok(new Set(list.map((r) => r.hits).join('').replace(/-/g, '')).size === 3, `niveau ${level} : les trois sons servent`);
  }
});

test('balafon : sept marches égales pour monter l’octave', () => {
  const notes = heights(demo('cour', 4), 'balafon').slice(-8);
  assert.equal(notes[0], 60);
  assert.equal(notes[7], 72);
  for (let i = 1; i < 8; i++) assert.ok(Math.abs(notes[i] - notes[i - 1] - 12 / 7) < 1e-9);
});

test('la cloche des Éwé : 2 + 2 + 1 + 2 + 2 + 2 + 1', () => {
  const gaps = CLOCHE.map((at, i) => (CLOCHE[i + 1] ?? CYCLE) - at);
  assert.deepEqual(gaps, [2, 2, 1, 2, 2, 2, 1]);
  const heard = onsets(demo('lagune', 3), 'gankogui').filter((t) => t < 24);
  assert.deepEqual(heard, [...CLOCHE, ...CLOCHE.map((t) => t + 12)]);
});

test('trois contre deux : même longueur, et on se retrouve à chaque moitié', () => {
  const both = LINES.deux.at.filter((t) => LINES.trois.at.includes(t));
  assert.deepEqual(both, [0, 6]);
  const score = demo('lagune', 2);
  assert.deepEqual(onsets(score, 'afriqueTambours', 45).filter((t) => t >= 12 && t < 18), [12, 15]);
  assert.deepEqual(onsets(score, 'afriqueTambours', 60).filter((t) => t >= 12 && t < 18), [12, 14, 16]);
  const kinds = (mine) => troisSteps(mine).map((s) => s?.kind[0] ?? '-').join('');
  assert.equal(kinds('deux'), 'd--d--d--d--');
  assert.equal(kinds('trois'), 't-t-t-t-t-t-');
  assert.equal(kinds('cloche'), 'c-c-cc-c-c-c');
  assert.equal(kinds('tour'), 'd--d--t-t-t-');
  assert.equal(kinds('mains'), 'd-tdt-d-tdt-');
  assert.deepEqual(troisSteps('mains').flatMap((s, i) => (s?.also === 'trois' ? [i] : [])), both, 'les deux mains tombent ensemble');
  const { rounds } = step('lagune').challenge;
  assert.ok(rounds.every((l) => l.length === 3));
  assert.ok(!rounds[0].some((r) => ['mains', 'tour', 'cloche'].includes(r.mine)), 'au début, une seule ligne simple');
  assert.equal(rounds[2].at(-1).mine, 'mains');
  for (const r of rounds.flat()) assert.ok(r.pulse >= 0.2 && r.listen, r.name);
});

test('tambour parlant : chaque mot a ses tons, et le bon se reconnaît', () => {
  const { choices, question } = step('studio').challenge;
  const TONES = { calebasse: [55, 60], corde: [55, 50], centaine: [55, 55], temps: [50, 50] };
  const melody = (score) => heights(score, 'dundun');
  for (const level of [0, 1]) {
    const seen = new Set();
    for (let i = 0; i < 200; i++) {
      const { answer, score } = question(level);
      seen.add(answer);
      // Trois hauteurs de repère, puis deux fois le mot.
      assert.deepEqual(melody(score), [50, 55, 60, ...TONES[answer], ...TONES[answer]]);
    }
    assert.deepEqual([...seen].sort(), choices(level).map((c) => c.id).sort());
  }
  const tunes = new Map();
  for (let i = 0; i < 200; i++) { const { answer, score } = question(2); tunes.set(answer, melody(score).join()); }
  assert.equal(new Set(tunes.values()).size, choices(2).length, 'aucune paire ne sonne comme une autre');
  // Les accents du yoruba : grave = bas, aigu = haut, rien = milieu.
  const mark = (word) => [...word.normalize('NFD').replace(/gb/, '')].join('').split(/(?=[ia])/).map((v) => (v.includes('\u0300') ? 50 : v.includes('\u0301') ? 60 : 55));
  for (const c of choices(1)) assert.deepEqual(mark(c.sub.split(' ')[0]), TONES[c.id], c.sub);
});

test('mbira : les deux parties ne s’emboîtent qu’à une seule place', () => {
  const { rounds, high } = step('rochers').challenge;
  assert.equal(rounds.length, 3);
  for (const { a, b, from, hide } of rounds.flat()) {
    assert.equal(a.length, CYCLE);
    assert.equal(b.length, CYCLE);
    const good = Array.from({ length: CYCLE }, (_, o) => o).filter((o) => { const f = fitOf(a, shifted(b, o)); return !f.trous.length && !f.bosses.length; });
    assert.deepEqual(good, [0]);
    assert.ok(from > 0 && from < CYCLE);
    // La mélodie cachée est vraiment partagée entre les deux.
    for (const part of [a, b]) assert.ok(part.filter((m) => m != null && m >= high).length >= 2);
    if (hide) assert.ok(fitOf(a, shifted(b, from)).trous.length >= 2, 'à l’oreille, le décalage doit s’entendre');
  }
  assert.ok(!rounds[0].some((r) => r.hide), 'au début, on voit les cases');
  // La démo « ensemble » : exactement une note par pas.
  const at = onsets(demo('rochers', 2), 'mbira').filter((t) => t >= 12 && t < 24).sort((x, y) => x - y);
  assert.deepEqual(at, Array.from({ length: 12 }, (_, i) => 12 + i));
});

test('voix : quatre boucles de la même longueur, qui entrent puis s’en vont', () => {
  const voices = (score, from, to) => score.parts.filter((p) => p.instrument === 'afriqueVoix' && p.notes.some((n) => n.at >= from && n.at < to)).length;
  const score = demo('clairiere', 3);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((k) => voices(score, k * 24, (k + 1) * 24)), [1, 2, 3, 4, 3, 1]);
  assert.equal(voices(demo('clairiere', 2), 24, 48), 4);
});

test('composition : des couches qui s’empilent puis se retirent, et une fin ensemble', () => {
  const c = step('clairiere').challenge;
  assert.deepEqual(c.shape, [0, 1, 2, 1, 0]);
  const all = c.layers.map((l) => l.id);
  const subsets = [all, ['kora'], ['balafon'], ['afriqueVoix'], ['djembe'], ['kora', 'balafon', 'afriqueVoix'], []];
  for (const home of c.cards.filter((k) => k.home)) for (const mid of c.cards) for (const ids of subsets) {
    const phrases = c.shape.map((s) => [home, mid, c.cards[(c.cards.indexOf(mid) + 2) % c.cards.length]][s].notes);
    const { parts, pulse } = c.arrange(phrases, new Set(ids));
    const T = phrases[0].beats;
    const lines = parts.slice(0, 3);
    const playing = (p, k) => p.notes.some((n) => n.at >= k * T && n.at < (k + 1) * T);
    assert.deepEqual([0, 1, 2, 3, 4].map((k) => lines.filter((p) => playing(p, k)).length), [1, 2, 3, 2, 1]);
    for (const p of parts) assert.ok(p.notes.some((n) => n.at === 5 * T), `${p.instrument} finit avec les autres`);
    for (const p of lines) for (const n of p.notes) assert.ok(PENTA.includes(n.midi % 12));
    if (ids.length) for (const p of parts) assert.ok(ids.includes(p.instrument) || p.instrument === 'kora', p.instrument);
    assert.ok(5 * T * pulse < 30, 'moins de trente secondes');
  }
});
