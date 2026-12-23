import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectPitch } from '../js/pitch.js';
import { freqOfMidi, midiOfFreq, midiToFlat, noteName, noteToMidi } from '../js/music.js';
import { pluckSamples, STRINGS } from '../js/instruments.js';
import { readFileSync, readdirSync } from 'node:fs';
import { INSTRUMENTS } from '../js/instruments.js';
import { MODES, tune, modeTune, hits, join, loop, scoreBeats, swell } from '../js/adventures/score.js';
import { ADVENTURES, adventureState, canEnter, completeStep, currentStep, isAdventureDone } from '../js/adventures/index.js';
import { CHALLENGES, judgeTaps, randomPhrase, recipeScore, signLine } from '../js/adventures/challenges.js';
import { CATEGORIES } from '../js/exercises/index.js';
import { ACCESSORIES, creatureSVG } from '../js/avatars.js';
import { makeProfile } from '../js/storage.js';
import { EVENTS, PLACES } from '../js/ambience.js';
import { MEMORY_LEVELS, MEMORY_SOUNDS } from '../js/memory.js';

test('lyre, harpe et luth : chaque corde sonne juste (à 8 centièmes de demi-ton près)', () => {
  for (const [name, string] of Object.entries(STRINGS)) for (const sr of [44100, 48000]) {
    for (let midi = 48; midi <= 79; midi++) {
      const s = pluckSamples(sr, midi, string);
      const start = Math.floor(sr * 0.25);
      const r = detectPitch(s.subarray(start, start + 4096), sr, { minRms: 0.0005 });
      assert.ok(r, `${name} : pas de hauteur trouvée pour ${midi}`);
      const f = typeof r === 'number' ? r : r.freq;
      const cents = 100 * (midiOfFreq(f) - midi);
      assert.ok(Math.abs(cents) < 8, `${name}, corde ${midi} à ${sr} Hz : ${cents.toFixed(1)} cents (${f.toFixed(1)} au lieu de ${freqOfMidi(midi).toFixed(1)})`);
    }
  }
});

test('partitions d’aventure : notes, modes, percussions', () => {
  const t = tune('D4:2 F4 | - G4:3');
  assert.deepEqual([...t], [{ midi: 62, at: 0, len: 2 }, { midi: 65, at: 2, len: 1 }, { midi: 67, at: 4, len: 3 }]);
  assert.equal(t.beats, 7);
  assert.deepEqual(modeTune('re', 62, '1 2 3 4 5 6 7 8 0').map((n) => n.midi), [62, 64, 65, 67, 69, 71, 72, 74, 60]);
  assert.deepEqual(modeTune('sol', 67, '1 3 7').map((n) => n.midi), [67, 71, 77]);
  const d = hits('X-x');
  assert.deepEqual([d.length, d.beats, d[1].at], [2, 3, 2]);
  assert.equal(join(t, d)[3].at, 7);
  assert.equal(loop(d, 12).beats, 12);
  assert.equal(scoreBeats({ parts: [{ instrument: 'lyre', notes: t }], drone: [{ midis: [50], to: 9 }] }), 9);
  assert.throws(() => tune('H4'));
  const louder = swell(t, 0.2, 1);
  assert.deepEqual([louder[0].vel, louder.at(-1).vel, louder.beats], [0.2, 1, 7]);
});

test('gamme mystérieuse : deux notes baissées, écrites avec des bémols', () => {
  const scale = modeTune('mystere', 60, '1 2 3 4 5 6 7 8').map((n) => n.midi);
  assert.deepEqual(scale.map((m) => noteName(midiToFlat(m))), ['Do', 'Ré♭', 'Mi', 'Fa', 'Sol', 'La♭', 'Si', 'Do']);
  for (let m = 48; m < 84; m++) assert.equal(noteToMidi(midiToFlat(m)), m);
});

test('signes : toujours un animal pour montrer le sens, jamais deux fois le même signe de suite', () => {
  for (const adv of ADVENTURES) for (const { challenge: c } of adv.steps) {
    if (c.type !== 'signs') continue;
    [0, 1, 2].forEach((level) => {
      const known = c.signs.slice(0, c.count[level]);
      assert.equal(new Set(known.map((s) => s.midi)).size, known.length, 'une note par signe');
      assert.ok(known.some((s) => s.animal));
      const { lengths, reversed } = c.lines[level];
      assert.equal(lengths.length, reversed.length);
      for (const n of lengths) for (let k = 0; k < 100; k++) {
        const line = signLine(known, n);
        assert.equal(line.length, n);
        assert.ok(line.some((s) => s.animal));
        line.forEach((s, i) => assert.ok(s && s !== line[i - 1]));
      }
    });
  }
});

test('rythme : on juge la régularité, pas le retard du matériel', () => {
  const beat = [0, 0.6, 0.9, 1.5, 1.8, 2.4, 2.7, 3.3];
  assert.ok(judgeTaps(beat, beat).ok);
  assert.ok(judgeTaps(beat, beat.map((t) => t + 0.2)).ok, 'tablette avec 200 ms de retard');
  assert.ok(judgeTaps(beat, beat.map((t, i) => t + 0.1 + (i % 2 ? 0.06 : -0.05))).ok, 'petites irrégularités');
  assert.ok(judgeTaps(beat, beat.slice(1)).ok, 'un coup oublié sur huit');
  assert.ok(!judgeTaps(beat, []).ok);
  assert.ok(!judgeTaps(beat, beat.slice(0, 5)).ok, 'la moitié manque');
  assert.ok(!judgeTaps(beat, Array.from({ length: 24 }, (_, i) => i * 0.14)).ok, 'taper partout ne suffit pas');
  assert.ok(!judgeTaps([0, 0.9, 1.8, 2.7], [0, 0.6, 1.2, 1.8, 2.4, 3]).ok, 'autre rythme');
});

test('écho : phrases de petits pas, sans note répétée', () => {
  const midis = [62, 65, 67, 69, 72];
  for (let i = 0; i < 200; i++) {
    const p = randomPhrase(midis, 5);
    assert.equal(p.length, 5);
    p.forEach((m, k) => {
      assert.ok(midis.includes(m));
      if (k) assert.ok(m !== p[k - 1] && Math.abs(midis.indexOf(m) - midis.indexOf(p[k - 1])) <= 2);
    });
  }
});

test('progression : étapes dans l’ordre, bonus une seule fois, sauvegarde conservée', () => {
  for (const adv of ADVENTURES) {
    const p = makeProfile({ name: 'Test', companion: 'yuzu' });
    assert.equal(currentStep(p, adv), adv.steps[0]);
    assert.ok(!canEnter(p, adv, adv.steps[1]), 'on ne saute pas d’étape');
    adv.steps.forEach((s, i) => {
      assert.ok(!isAdventureDone(p, adv.id));
      const r = completeStep(p, adv, s);
      assert.deepEqual(r, { first: true, finished: i === adv.steps.length - 1, bonus: 5 });
    });
    assert.ok(isAdventureDone(p, adv.id));
    assert.deepEqual(completeStep(p, adv, adv.steps[0]), { first: false, finished: false, bonus: 0 });
    assert.equal(p.notes, 5 * adv.steps.length);
    assert.equal(p.companionStage, 0);
    assert.deepEqual(p.progress, {}, 'l’aventure ne change pas les niveaux');
  }
  // Données abîmées ou venues d'une ancienne version.
  const p = makeProfile({ name: 'Test', companion: 'yuzu' });
  p.adventures = { gaule: { done: ['inconnue', 'amanites'] } };
  assert.deepEqual(adventureState(p, ADVENTURES[0]).done, ['amanites']);
});

const checkScore = (score, where) => {
  for (const part of score.parts) {
    assert.ok(INSTRUMENTS[part.instrument], `${where} : instrument inconnu ${part.instrument}`);
    for (const n of part.notes) assert.ok(n.midi >= 36 && n.midi <= 96, `${where} : note ${n.midi} hors de portée`);
  }
  assert.ok(scoreBeats(score) > 0, `${where} : morceau vide`);
};

test('aventures : chaque étape est complète et jouable à tous les niveaux', () => {
  assert.equal(new Set(ADVENTURES.map((a) => a.id)).size, ADVENTURES.length);
  for (const adv of ADVENTURES) {
    for (const key of ['title', 'subtitle', 'color', 'icon', 'intro', 'outro', 'bag', 'map']) assert.ok(adv[key], `${adv.id} : ${key}`);
    assert.equal(new Set(adv.steps.map((s) => s.id)).size, adv.steps.length);
    assert.equal(ACCESSORIES.find((a) => a.id === adv.reward.accessory)?.adventure, adv.id);
    assert.ok(creatureSVG('kero', { accessory: adv.reward.accessory }).length > creatureSVG('kero').length, `${adv.id} : tenue sans dessin`);
    for (const s of adv.steps) {
      const where = `${adv.id}/${s.id}`;
      for (const key of ['name', 'learn', 'pos', 'color', 'scene', 'win']) assert.ok(s[key], `${where} : ${key}`);
      assert.ok(PLACES[s.ambience]?.beds, `${where} : ambiance ${s.ambience}`);
      PLACES[s.ambience].events.forEach(([name]) => assert.ok(EVENTS[name], `${where} : bruit ${name}`));
      assert.ok(s.story.length >= 1 && s.who.role && s.souvenir.icon && s.souvenir.text);
      assert.match(creatureSVG(s.who.creature), /^<svg/);
      const d = s.discover;
      assert.ok(d.title && d.text && d.truth && d.legend, `${where} : découverte`);
      d.demos.forEach((x) => checkScore(x.score, `${where} « ${x.label} »`));
      assert.ok(d.demos[s.souvenir.listen ?? 0]);

      const c = s.challenge;
      assert.ok(CHALLENGES[c.type], `${where} : défi ${c.type}`);
      if (c.skill) assert.ok(CATEGORIES.some((x) => x.id === c.skill));
      for (const level of [0, 1, 2]) {
        if (c.type === 'quiz') {
          const ids = c.choices(level).map((x) => x.id);
          const seen = new Set();
          for (let i = 0; i < 120; i++) {
            const q = c.question(level);
            assert.ok(ids.includes(q.answer), `${where} : réponse absente des choix`);
            seen.add(q.answer);
            checkScore(q.score, where);
          }
          assert.equal(seen.size, ids.length, `${where} : chaque réponse doit pouvoir sortir`);
          (c.compare?.(level) || []).forEach((x) => checkScore(x.score, where));
        }
        if (c.type === 'echo') assert.ok(c.pads[level].length >= 3 && c.lengths[level].length);
        if (c.type === 'rhythm') {
          assert.equal((c.bar ?? 6) % (c.group ?? 3), 0);
          c.patterns[level].forEach((x) => assert.match(x.hits, new RegExp(`^X[Xx-]{${(c.bar ?? 6) - 1}}$`), `${where} : ${x.name}`));
        }
      }
      if (c.type === 'exercise') assert.ok(CATEGORIES.some((x) => x.id === c.category) && INSTRUMENTS[c.instrument]);
      if (c.type === 'compose') {
        assert.equal(new Set(c.cards.map((x) => x.notes.beats)).size, 1, `${where} : phrases de même longueur`);
        // Une carte « maison » finit sur la tonique ; les autres, jamais.
        c.cards.forEach((x) => assert.equal(x.notes.at(-1).midi % 12 === c.tonic % 12, !!x.home, `${where} : ${x.name}`));
        assert.ok(c.cards.filter((x) => x.home).length >= 2 && INSTRUMENTS[c.preview] && adv.replayLabel);
        checkScore(recipeScore(c, c.cards.slice(0, c.slots).map((x) => x.id)), where);
        assert.equal(recipeScore(c, undefined), null);
      }
    }
  }
});

test('Mémoire musicale : chaque son et chaque gamme se gagne dans une étape qui existe', () => {
  const all = [...MEMORY_SOUNDS, ...MEMORY_LEVELS];
  assert.equal(new Set(MEMORY_LEVELS.map((x) => x.id)).size, MEMORY_LEVELS.length);
  assert.equal(new Set(MEMORY_SOUNDS.map((x) => x.id)).size, MEMORY_SOUNDS.length);
  MEMORY_SOUNDS.forEach((s) => assert.ok(INSTRUMENTS[s.id], `son inconnu : ${s.id}`));
  for (const { name, unlock } of all.filter((x) => x.unlock)) {
    assert.ok(ADVENTURES.find((a) => a.id === unlock[0])?.steps.some((s) => s.id === unlock[1]), `${name} : ${unlock.join('/')}`);
  }
});

test('gammes de toutes longueurs, et notes qui glissent', () => {
  MODES.essai = [0, 2, 4, 7, 9];
  assert.deepEqual(modeTune('essai', 60, '1 3 5 6 0').map((n) => n.midi), [60, 64, 69, 72, 57]);
  delete MODES.essai;
  assert.deepEqual([...tune('D4~E4:2 F4')], [{ midi: 62, at: 0, len: 2, to: 64 }, { midi: 65, at: 2, len: 1 }]);
});

test('hors ligne : tous les fichiers JavaScript sont dans la liste de sw.js', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const root = new URL('../js/', import.meta.url);
  const missing = readdirSync(root, { recursive: true }).map((f) => String(f).replaceAll('\\', '/')).filter((f) => f.endsWith('.js') && !sw.includes(`'js/${f}'`));
  assert.deepEqual(missing, []);
});
