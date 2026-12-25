import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FLOORS, FLOOR_BY_ID, GLOSSARY, QUARTERS, WINDOW_COUNT } from '../js/tower/index.js';
import { DOOR, FANFARE, RIDDLES } from '../js/tower/riddles.js';
import { doorOpen, finishTower, FLOOR_COUNT, gild, goodLeft, GOOD_PER_WINDOW, height, isBuilt, isGold, isLit, litCount, METERS_PER_FLOOR, RIDDLE_COUNT, rightAnswer, solveRiddle, summitOpen, TOWER_HAT, towerDone, towerOf } from '../js/tower/state.js';
import { chordOf, deg, harmony, mirror, backwards, stretch, SCALES, voicing, bend, tune } from '../js/tower/write.js';
import { kindOf, numberIn } from '../js/tower/questions.js';
import { TOYS } from '../js/tower/toys.js';
import { VALUES } from '../js/tower/figs.js';
import '../js/tower/colima.js';
import { ACCESSORIES } from '../js/avatars.js';
import { INSTRUMENTS } from '../js/instruments.js';
import { scoreBeats } from '../js/adventures/score.js';
import { ADVENTURE_BY_ID } from '../js/adventures/index.js';
import { CATEGORIES } from '../js/exercises/index.js';
import { makeProfile } from '../js/storage.js';

const TIMES = 40; // une question inventée au hasard est vérifiée plusieurs fois
const everySavoir = FLOORS.flatMap((f) => f.savoirs.map((s) => [f, s]));
const text = (x) => JSON.stringify(x);

function checkScore(score, where) {
  assert.ok(score && (score.parts.length || score.drone?.length), `${where} : rien à jouer`);
  const seconds = scoreBeats(score) * (score.pulse ?? 0.24);
  assert.ok(seconds > 0.8 && seconds < 17.5, `${where} : dure ${seconds.toFixed(1)} s`);
  for (const p of score.parts) {
    assert.ok(p.instrument in INSTRUMENTS, `${where} : instrument inconnu « ${p.instrument} »`);
    assert.ok(p.name, `${where} : une voix sans nom (${p.instrument})`);
    assert.ok(p.notes.length, `${where} : une voix sans notes (${p.name})`);
    for (const n of p.notes) {
      assert.ok(n.at >= 0 && n.len > 0, `${where} : note mal placée`);
      if (!p.drum) assert.ok(n.midi >= 24 && n.midi <= 100, `${where} : note hors du clavier (${n.midi}, ${p.name})`);
    }
  }
}

function checkQuestion(question, where) {
  for (let i = 0; i < (typeof question === 'function' ? TIMES : 1); i++) {
    const q = typeof question === 'function' ? question() : question;
    assert.ok(q.ask, `${where} : pas de question`);
    if (q.hear) checkScore(q.hear, where);
    switch (kindOf(q)) {
      case 'choix': {
        const all = [q.good, ...q.bad];
        assert.ok(all.length >= 2 && all.length <= 5, `${where} : ${all.length} réponses`);
        assert.equal(new Set(all).size, all.length, `${where} : deux réponses pareilles ${text(all)}`);
        assert.ok(all.every((x) => typeof x === 'string' && x.length && x.length < 90), `${where} : réponse vide ou trop longue ${text(all)}`);
        if (q.keep) assert.ok(all.every((x) => Number.isFinite(numberIn(x))), `${where} : « keep » range des nombres ${text(all)}`);
        break;
      }
      case 'ordre':
        assert.ok(q.order.length >= 3 && q.order.length <= 7, where);
        assert.equal(new Set(q.order).size, q.order.length, `${where} : deux cartes pareilles`);
        break;
      case 'jouer':
        assert.ok(q.instrument in INSTRUMENTS, where);
        assert.ok(q.want.every((m) => q.pads.includes(m)), `${where} : une note à jouer n’est pas proposée`);
        assert.deepEqual([...q.pads].sort((a, b) => a - b), q.pads, `${where} : touches en désordre`);
        break;
      case 'mesure': {
        const used = q.given.reduce((a, n) => a + VALUES[n], 0);
        assert.ok(used < q.beats, `${where} : la mesure est déjà pleine`);
        assert.equal(q.beats, Number(q.sign[0]) * (4 / Number(q.sign[1])), `${where} : le chiffre ne va pas avec la durée`);
        break;
      }
      default:
        assert.fail(`${where} : question inattendue`);
    }
  }
}

test('la tour a ses seize étages, ses quartiers et des adresses uniques', () => {
  assert.equal(FLOORS.length, FLOOR_COUNT);
  assert.equal(Object.keys(FLOOR_BY_ID).length, FLOOR_COUNT);
  for (const q of QUARTERS) assert.ok(FLOORS.some((f) => f.quarter === q.id), q.id);
  for (const f of FLOORS) {
    assert.ok(QUARTERS.some((q) => q.id === f.quarter), f.id);
    assert.ok(f.short && f.room && f.intro && /^#[0-9a-f]{6}$/.test(f.color), f.id);
    assert.ok(f.savoirs.length >= 4 && f.savoirs.length <= 6, `${f.id} : ${f.savoirs.length} savoirs`);
    assert.equal(new Set(f.savoirs.map((s) => s.id)).size, f.savoirs.length, f.id);
    assert.ok(!['mots', 'ronde', 'diplome', 'visite', 'sommet'].includes(f.id), `${f.id} : adresse réservée`);
    assert.ok(!f.savoirs.some((s) => s.id === 'epreuve'), f.id);
  }
  assert.ok(WINDOW_COUNT >= 70);
});

test('chaque savoir se lit, s’écoute et se vérifie', () => {
  for (const [f, s] of everySavoir) {
    const where = `${f.id}/${s.id}`;
    const words = s.text.join(' ').split(/\s+/).length;
    assert.ok(words >= 40 && words <= 100, `${where} : ${words} mots`);
    for (const t of [...s.text, s.more]) assert.equal(t.split('*').length % 2, 1, `${where} : une étoile sans sa jumelle`);
    assert.ok(s.more.length > 120, where);
    assert.ok(s.demos.length >= 1 && s.demos.length <= 6, where);
    s.demos.forEach((d) => { assert.ok(d.label, where); checkScore(d.score, `${where} « ${d.label} »`); });
    if (s.fig) assert.match(s.fig(), /<svg|class="grille"/, where);
    if (s.toy) assert.ok(s.toy.type in TOYS && s.toy.text, where);
    for (const l of s.toy?.loops || []) {
      assert.ok(l.instrument in INSTRUMENTS, `${where} : ${l.instrument}`);
      assert.ok(l.notes.length && l.notes.every((n) => Number.isInteger(n.at)) && Number.isInteger(l.notes.beats), `${where} : une boucle doit avancer pas à pas (${l.name})`);
    }
    if (s.toy?.instrument) assert.ok(s.toy.instrument in INSTRUMENTS, where);
    assert.ok(s.qs.length >= 3, `${where} : ${s.qs.length} questions`);
    s.qs.forEach((q, i) => { checkQuestion(q, `${where} question ${i + 1}`); assert.ok((typeof q === 'function' ? q() : q).why, `${where} : pas d’explication`); });
    assert.ok(s.words.length >= 1 && s.words.every(([w, sense]) => w && sense && !/[.!]$/.test(sense)), `${where} : mots`);
  }
});

test('les mots de la tour ne sont expliqués qu’une fois', () => {
  const words = GLOSSARY.map((g) => g.word);
  assert.deepEqual(words.filter((w, i) => words.indexOf(w) !== i), []);
  assert.ok(GLOSSARY.length >= 150);
});

test('la typographie et le ton : apostrophes courbes, pas de tutoiement oublié', () => {
  const walk = (x, where) => {
    if (typeof x === 'string') { assert.ok(!/[a-zà-ÿ]'[a-zà-ÿ]/i.test(x), `${where} : apostrophe droite dans « ${x} »`); assert.ok(!/\.\.\./.test(x), `${where} : trois points dans « ${x} »`); assert.ok(!/ \b(vous|votre|vos)\b /.test(x) || /visit|maman|dirai/.test(where + x), `${where} : vouvoiement « ${x} »`); } else if (Array.isArray(x)) x.forEach((y) => walk(y, where));
  };
  for (const f of FLOORS) {
    walk([f.name, f.room, f.intro, ...f.links.flat().filter((x) => !x.startsWith('#'))], f.id);
    walk([f.visit.say, f.visit.ask, f.visit.reply], 'visite');
    for (const s of f.savoirs) {
      walk([s.title, s.text, s.more, s.words.flat(), s.demos.map((d) => d.label), s.toy?.text || ''], `${f.id}/${s.id}`);
      for (const q of s.qs) { const x = typeof q === 'function' ? q() : q; walk([x.ask, x.good || '', x.bad || [], x.order || [], x.why], `${f.id}/${s.id}`); }
    }
  }
  for (const r of [...RIDDLES, DOOR]) walk([r.name, r.story, r.hints, r.after || ''], r.id);
});

test('les liens d’un étage mènent quelque part, et la visite a son extrait', () => {
  const pieces = readFileSync(new URL('../js/library/catalog.js', import.meta.url), 'utf8');
  for (const f of FLOORS) {
    assert.ok(f.links.length >= 1);
    for (const [to, label] of f.links) {
      const [route, arg] = to.replace('#/', '').split('/');
      assert.ok(label, to);
      if (route === 'adventure') assert.ok(ADVENTURE_BY_ID[arg], to);
      else if (route === 'play') assert.ok(CATEGORIES.some((c) => c.id === arg), to);
      else if (route === 'piece') assert.ok(pieces.includes(`'${arg}'`), to);
      else assert.ok(['piano', 'rhythm', 'memory', 'library'].includes(route), to);
    }
    const s = f.savoirs.find((x) => x.id === f.visit.hear[0]);
    assert.ok(s?.demos[f.visit.hear[1]], `${f.id} : extrait de la visite`);
    assert.ok(f.visit.say && f.visit.ask && f.visit.reply);
  }
});

test('une fenêtre s’allume après deux bonnes réponses, un étage se pose, le sommet s’ouvre', () => {
  const p = makeProfile({ name: 'Test' });
  const [first] = FLOORS;
  assert.equal(goodLeft(p, first, first.savoirs[0]), GOOD_PER_WINDOW);
  assert.deepEqual(rightAnswer(p, first, first.savoirs[0]), { window: false, floor: false, summit: false, notes: 0 });
  assert.equal(goodLeft(p, first, first.savoirs[0]), GOOD_PER_WINDOW - 1);
  assert.ok(rightAnswer(p, first, first.savoirs[0]).window);
  assert.ok(isLit(p, first, first.savoirs[0]));
  assert.equal(rightAnswer(p, first, first.savoirs[0]).notes, 0); // déjà allumée : rien de plus
  assert.equal(p.notes, 1);
  assert.equal(gild(p, first), 0); // pas encore construit
  let last;
  const order = [...FLOORS].reverse();
  for (const f of order) for (const s of f.savoirs) while (!isLit(p, f, s)) last = rightAnswer(p, f, s);
  assert.ok(last.floor && last.summit);
  assert.deepEqual(towerOf(p).floors, order.map((f) => f.id)); // l'ordre de l'enfant
  assert.equal(height(p), FLOOR_COUNT * METERS_PER_FLOOR);
  assert.equal(p.notes, WINDOW_COUNT + 5 * FLOOR_COUNT);
  assert.ok(summitOpen(p) && !doorOpen(p) && isBuilt(p, first) && litCount(p, first) === first.savoirs.length);
  assert.equal(gild(p, first), 3);
  assert.equal(gild(p, first), 0);
  assert.ok(isGold(p, first));
  RIDDLES.forEach((r) => { assert.equal(solveRiddle(p, r), 5); assert.equal(solveRiddle(p, r), 0); });
  assert.ok(doorOpen(p) && !towerDone(p));
  assert.equal(finishTower(p, 123), 50);
  assert.equal(finishTower(p, 456), 0);
  assert.ok(towerDone(p) && towerOf(p).done === 123);
});

test('un profil d’avant la tour démarre avec une tour vide', () => {
  const p = makeProfile({ name: 'Ancien' });
  assert.deepEqual(p.tower, {});
  assert.deepEqual(towerOf(p), { lit: {}, good: {}, floors: [], gold: [], riddles: [], done: 0 });
  assert.equal(towerDone(null), false);
  assert.ok(ACCESSORIES.find((a) => a.id === TOWER_HAT)?.tower);
});

test('le sommet : huit énigmes, trois indices, et une mélodie qui se retrouve dans les notes gagnées', () => {
  assert.equal(RIDDLES.length, RIDDLE_COUNT);
  for (const r of [...RIDDLES, DOOR]) {
    assert.equal(r.hints.length, 3, r.id);
    const q = typeof r.question === 'function' ? r.question() : r.question;
    if (q.code) {
      assert.match(q.code, /^\d+$/);
      assert.ok(q.clues.length === 1 || q.clues.length === q.code.length, r.id);
      q.clues.forEach((c) => c.hear && checkScore(c.hear, r.id));
    } else if (q.pairs) {
      assert.equal(new Set(q.pairs.map((x) => x[0])).size, q.pairs.length);
      q.pairs.forEach(([name, score]) => checkScore(score, `${r.id} ${name}`));
    } else checkQuestion(r.question, r.id);
    if (r !== DOOR) assert.ok(r.after || (typeof r.question === 'function' ? r.question() : r.question).why, r.id);
  }
  const won = RIDDLES.map((r) => r.gift[1]).sort((a, b) => a - b);
  assert.deepEqual([...DOOR.question.want].sort((a, b) => a - b), won);
  checkScore(FANFARE, 'fanfare');
});

test('les énigmes calculables tombent juste', () => {
  const q = (id) => RIDDLES.find((r) => r.id === id).question;
  // Le chemin : quinte juste, tierce mineure, quarte juste, seconde majeure, tierce majeure, demi-ton.
  assert.deepEqual(q('chemin').want.slice(1).map((m, i) => m - q('chemin').want[i]), [7, -3, 5, -2, 4, 1]);
  let n = 1;
  while (n % 4 || n % 6 || n % 9) n++;
  assert.equal(q('cloches').code, String(n));
  assert.equal(q('serrure').code, `${2 + 2 + 3}${9 - 4}${3 * 2}${3}`);
  // Le double miroir : autour de Ré, puis de la fin au début ; et tout tombe sur des touches blanches.
  const motif = [62, 64, 65, 69, 67, 62];
  assert.deepEqual(q('miroir').hear.parts[0].notes.map((x) => x.midi), motif);
  assert.deepEqual(q('miroir').want, motif.map((m) => 124 - m).reverse());
  // Le pont : la basse descend trois fois d'une tierce, puis monte deux fois d'une quarte.
  const bass = q('pont').hear.parts[1].notes.map((x) => x.midi);
  assert.deepEqual(bass.slice(1).map((m, i) => m - bass[i]), [-3, -4, -3, 5, 5]);
  // La porte : ce que disent les notes.
  const door = DOOR.question.want;
  assert.deepEqual(door, [60, 64, 67, 69, 67, 62, 71, 72]);
});

test('écrire la musique : degrés, accords, miroir, rétrograde', () => {
  assert.deepEqual(deg('majeur', 60, '1 3 5 8 0').map((n) => n.midi), [60, 64, 67, 72, 59]);
  assert.deepEqual(deg('penta', 60, '1 6').map((n) => n.midi), [60, 72]);
  assert.throws(() => deg('majeur', 60, 'x'));
  assert.deepEqual(chordOf('G7').tones, [7, 11, 2, 5]);
  assert.deepEqual(chordOf('C/E'), { root: 0, tones: [0, 4, 7], bass: 4 });
  assert.throws(() => chordOf('H'));
  assert.ok(voicing('F', 63).every((m) => m >= 57 && m < 69));
  const [up, bass] = harmony('C:2 G:2');
  assert.equal(up.notes.beats, 4);
  assert.equal(bass.notes.length, 2);
  const m = tune('C4 E4 G4:2');
  assert.deepEqual(mirror(m).map((n) => n.midi), [60, 56, 53]);
  assert.deepEqual(backwards(m).map((n) => [n.midi, n.at]), [[67, 0], [64, 2], [60, 3]]);
  assert.equal(stretch(m, 2).beats, 8);
  const slow = bend(m, 1, 2);
  assert.ok(Math.abs(slow.beats - 6) < 1e-9 && slow[1].at > 1);
  // Chaque mode, du plus clair au plus sombre, perd de la lumière : la somme de ses degrés baisse d'un demi-ton.
  const sums = ['lydien', 'majeur', 'mixolydien', 'dorien', 'mineur', 'phrygien', 'locrien'].map((k) => SCALES[k].reduce((a, b) => a + b, 0));
  assert.deepEqual(sums.slice(1).map((s, i) => s - sums[i]), [-1, -1, -1, -1, -1, -1]);
});
