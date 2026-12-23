import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectPitch } from '../js/pitch.js';
import { midiOfFreq } from '../js/music.js';
import adventure from '../js/adventures/inde.js';
import { BUZZ, CYCLE, STROKES, TALAS, buzzSamples, partStarts, theka, tihaiStart } from '../js/adventures/kits/inde.js';

const step = (id) => adventure.steps.find((s) => s.id === id);
const demo = (id, i) => step(id).discover.demos[i].score;
/** Les notes jouées par un instrument (arrivées des glissements comprises, balancements mis à part). */
const melody = (score, instrument) => score.parts.filter((p) => p.instrument === instrument).flatMap((p) => p.notes);
const heights = (notes) => notes.flatMap((n) => [n.midi, ...(typeof n.to === 'number' ? [n.to] : [])]);
const RAGAS = { bhairav: [0, 1, 4, 5, 7, 8, 11], sarang: [0, 2, 5, 7, 10, 11], yaman: [0, 2, 4, 6, 7, 9, 11], bhupali: [0, 2, 4, 7, 9] };
const fits = (notes, raga, what) => {
  assert.ok(notes.length > 6, what);
  for (const m of heights(notes)) assert.ok(RAGAS[raga].includes(m % 12), `${what} : la note ${m} n’est pas dans ${raga}`);
};

test('sitar et tanpura : chaque corde sonne juste (à 8 centièmes de demi-ton près)', () => {
  for (const [name, string] of Object.entries(BUZZ)) for (const sr of [44100, 48000]) for (let midi = 48; midi <= 84; midi += 3) {
    const s = buzzSamples(sr, midi, string);
    const start = Math.floor(sr * 0.3);
    const r = detectPitch(s.subarray(start, start + 4096), sr, { minRms: 0.0005 });
    assert.ok(r, `${name} : pas de hauteur trouvée pour ${midi}`);
    const cents = 100 * (midiOfFreq(typeof r === 'number' ? r : r.freq) - midi);
    assert.ok(Math.abs(cents) < 8, `${name}, corde ${midi} à ${sr} Hz : ${cents.toFixed(1)} cents`);
    assert.ok(s.every((v) => Number.isFinite(v) && Math.abs(v) <= 1));
  }
});

test('ragas : chaque mélodie garde les notes de son raga et finit sur Sa', () => {
  const airs = [['bhairav', demo('jardin', 1), 'bansuri'], ['sarang', demo('jardin', 2), 'bansuri'], ['yaman', demo('jardin', 3), 'bansuri'], ['bhupali', demo('mur', 2), 'sitar'], ['bhupali', demo('mur', 3), 'sitar'], ['bhupali', demo('cour', 3), 'sitar']];
  const { question } = step('jardin').challenge;
  for (let i = 0; i < 60; i++) { const q = question(i % 3); airs.push([q.answer, q.score, q.score.parts[0].instrument]); }
  for (const [raga, score, instrument] of airs) {
    const notes = melody(score, instrument);
    fits(notes, raga, raga);
    assert.equal(notes.at(-1).midi % 12, 0, `${raga} finit sur Sa`);
    // Bhairav : Ré♭ et La♭ se balancent dès qu'ils durent, et eux seuls.
    for (const n of notes) assert.equal(Array.isArray(n.to), raga === 'bhairav' && [1, 8].includes(n.midi % 12) && n.len > 2);
    // Sarang : Si en montant, Si♭ en descendant.
    if (raga === 'sarang') notes.forEach((n, k) => { if (n.midi % 12 === 11) assert.ok(notes[k + 1].midi > n.midi); if (n.midi % 12 === 10) assert.ok(notes[k + 1].midi < n.midi); });
  }
});

test('talas : seize, dix et sept temps, et le gros tambour se tait au bon endroit', () => {
  assert.deepEqual(Object.values(TALAS).map((t) => t.bols.length), [16, 10, 7]);
  for (const t of Object.values(TALAS)) {
    assert.equal(t.parts.reduce((a, b) => a + b, 0), t.bols.length);
    assert.equal(t.gestures.length, t.parts.length);
    assert.equal(t.gestures.filter((g) => g === 'vide').length, 1);
  }
  assert.deepEqual(partStarts(TALAS.teental.parts), [0, 4, 8, 12]);
  assert.equal(TALAS.teental.gestures.indexOf('vide'), 2);
  assert.equal(TALAS.rupak.gestures[0], 'vide');
  // Teental : la main gauche ne résonne pas du temps 10 au temps 13.
  assert.deepEqual(theka('teental').filter((n) => n.midi >= 49).map((n) => n.at + 1), [10, 11, 12, 13]);
  const { rounds } = step('cour').challenge;
  assert.equal(rounds.length, 3);
  for (const r of rounds.flat()) {
    assert.ok(TALAS[r.tala] && r.pulse >= 0.3 && r.turns >= 1);
    // Au moins une seconde entre deux gestes : on a le temps de choisir.
    assert.ok(Math.min(...TALAS[r.tala].parts) * r.pulse > 0.7, `${r.tala} trop rapide`);
    if (r.tune) assert.equal(r.tune.beats, TALAS[r.tala].bols.length);
  }
});

test('tihai : une seule case de départ mène sur le premier temps', () => {
  const { rounds } = step('banian').challenge;
  assert.equal(rounds.length, 3);
  for (const r of rounds.flat()) {
    assert.equal(r.words.length, r.midis.length);
    assert.equal(r.words.at(-1), 'DHA');
    const period = r.words.length + r.gap;
    const good = Array.from({ length: CYCLE }, (_, from) => from).filter((from) => from + 2 * period + r.words.length - 1 === CYCLE);
    assert.deepEqual(good, [tihaiStart(r)]);
    assert.equal(r.midis.at(-1) % 12, 0, 'la dernière note est Sa');
  }
  const last = (i) => melody(demo('banian', i), 'sitar').at(-1).at;
  assert.deepEqual([last(2), last(3)], [16, 17]);
});

test('composition : raga du matin, tihai pile sur le premier temps, chaque instrument se choisit', () => {
  const c = step('cadran').challenge;
  const ids = c.layers.map((l) => l.id);
  for (const card of c.cards) {
    fits(card.notes, 'bhupali', card.name);
    assert.ok(card.notes.every((n) => n.at + n.len <= 16));
  }
  for (const end of c.cards) {
    const score = c.arrange([c.cards[3].notes, c.cards[4].notes, end.notes], new Set(ids));
    assert.deepEqual([...new Set(score.parts.map((p) => p.instrument))].sort(), [...ids].sort());
    for (const lead of ['sitar', 'bansuri']) {
      const line = melody(score, lead);
      fits(line, 'bhupali', lead);
      assert.equal(line.at(-1).at % 16, 0, 'la dernière note tombe sur le sam');
      assert.equal(line.at(-1).midi, end.notes.at(-1).midi);
    }
    // L'alap n'a pas de tambour.
    assert.ok(melody(score, 'tabla').every((n) => n.at >= 32));
  }
  for (const id of ids) {
    const alone = c.arrange(c.cards.slice(0, 3).map((x) => x.notes), new Set([id]));
    assert.ok(alone.parts.some((p) => p.instrument === id), id);
    assert.ok(alone.parts.some((p) => ['sitar', 'bansuri'].includes(p.instrument)), 'il reste toujours une mélodie');
  }
});

test('notes qui glissent : la réponse dit bien ce que fait la dernière note', () => {
  const { question } = step('mur').challenge;
  for (let i = 0; i < 200; i++) {
    const { answer, score } = question(i % 3);
    const n = score.parts[0].notes.at(-1);
    const way = n.to == null ? 'droite' : Array.isArray(n.to) ? 'boucle' : n.to > n.midi ? 'haut' : 'bas';
    assert.ok(answer === way || (answer === 'glisse' && ['haut', 'bas'].includes(way)), `${answer} / ${way}`);
    if (Array.isArray(n.to)) assert.equal(n.to.at(-1), n.midi, 'elle revient au départ');
  }
});

test('le palais des ragas : étapes bien espacées, récits religieux annoncés comme tels', () => {
  const pos = adventure.steps.map((s) => [s.pos[0] * 6.8, s.pos[1] * 3.4]);
  pos.forEach((a, i) => pos.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 80)));
  assert.equal(new Set(adventure.steps.map((s) => s.who.creature.name)).size, 6);
  for (const { discover: d, id } of adventure.steps) {
    if (/Shiva|Parvati|Ganesh|Krishna|Sarasvati/.test(d.legend)) assert.match(d.legendTitle, /religion hindoue/, id);
  }
  // Les dieux et les déesses ne sont ni des personnages, ni des sujets de blague : seulement dans « legend ».
  const rest = JSON.stringify({ ...adventure, steps: adventure.steps.map((s) => ({ ...s, discover: { ...s.discover, legend: '' } })) });
  assert.doesNotMatch(rest, /Shiva|Parvati|Ganesh|Krishna|Sarasvati/);
  assert.equal(new Set(Object.values(STROKES)).size, 7);
});
