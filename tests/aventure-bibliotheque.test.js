// L'aventure « La bibliothèque enchantée » : rimes, planètes et musique en miroir.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../js/adventures/index.js';
import adventure, { backwards } from '../js/adventures/bibliotheque.js';
import { TURN, orbitNotes, writePoem } from '../js/adventures/kits/bibliotheque.js';
import { tune } from '../js/adventures/score.js';

const step = (id) => adventure.steps.find((s) => s.id === id);
const midis = (notes) => notes.map((n) => n.midi);

test('bibliothèque : deux vers riment s’ils finissent par les mêmes notes, et jamais par hasard', () => {
  const { families, rounds } = step('poesie').challenge;
  const ends = families.map((f) => midis(tune(f.end)).join());
  assert.equal(new Set(ends).size, families.length);
  for (const f of families) {
    assert.equal(tune(f.end).beats, 4, f.id);
    f.starts.forEach((s) => assert.equal(tune(s).beats, 4, `${f.id} : ${s}`));
    assert.equal(new Set(f.starts).size, f.starts.length, `${f.id} : deux débuts pareils`);
  }
  for (const list of rounds) {
    for (const { form, trap } of list) {
      for (let k = 0; k < 40; k++) {
        const poem = writePoem([...families].reverse(), form, { trap });
        const letters = [...new Set(form)];
        letters.forEach((l) => assert.equal(form.split(l).length - 1, 2, `${form} : la rime ${l} doit revenir deux fois`));
        const last = poem.map((v) => midis(v.notes).slice(-3).join());
        const first = poem.map((v) => midis(v.notes).slice(0, 3).join());
        for (let i = 0; i < form.length; i++) {
          for (let j = 0; j < i; j++) {
            assert.equal(last[i] === last[j], form[i] === form[j], `${form} : vers ${j + 1} et ${i + 1}`);
            if (form[i] === form[j]) assert.notEqual(first[i], first[j], 'deux vers qui riment ne sont pas le même vers');
          }
        }
        if (trap) assert.ok(new Set(first).size < form.length, 'le piège : deux vers qui commencent pareil');
      }
    }
  }
});

test('bibliothèque : l’hymne donne leur nom aux notes', () => {
  // Chaque bout de vers part une note plus haut : Do (Ut), Ré, Mi, Fa, Sol, La.
  const hymn = step('poesie').discover.demos.at(-1).score.parts[0].notes;
  const starts = [0];
  hymn.forEach((n, i) => { if (n.len > 1 && i + 1 < hymn.length) starts.push(i + 1); });
  assert.deepEqual(starts.slice(0, 6).map((i) => hymn[i].midi), [60, 62, 64, 65, 67, 69]);
});

test('bibliothèque : chaque ciel a sa propre musique', () => {
  const { planets, levels } = step('astronomie').challenge;
  for (const p of planets) {
    assert.equal(TURN % p.laps, 0, p.id);
    assert.equal(orbitNotes(p, 2).length, p.laps * 2);
  }
  for (const { planets: ids, sizes } of levels) {
    const list = ids.map((id) => planets.find((p) => p.id === id));
    const heard = new Map();
    for (let mask = 1; mask < 1 << list.length; mask++) {
      const sky = list.filter((_, i) => mask & (1 << i));
      const sound = [...new Set(sky.flatMap((p) => orbitNotes(p, 2).map((n) => `${p.instrument} ${n.midi} ${n.at}`)))].sort().join('|');
      assert.ok(!heard.has(sound), `ciels impossibles à distinguer : ${sky.map((p) => p.id)} et ${heard.get(sound)}`);
      heard.set(sound, sky.map((p) => p.id));
    }
    sizes.forEach((n) => assert.ok(n < list.length, 'il reste toujours une planète à écarter'));
  }
});

test('bibliothèque : la page de droite est le miroir de la page de gauche', () => {
  const phrase = tune('C4:2 E4 G4:3');
  assert.deepEqual(backwards(phrase).map((n) => [n.midi, n.at, n.len]), [[67, 0, 3], [64, 3, 1], [60, 4, 2]]);
  assert.deepEqual([...backwards(backwards(phrase))], [...phrase]);

  const { cards, arrange, shape } = step('musique').challenge;
  const written = [cards[0], cards[3], cards[4]];
  const { parts } = arrange(shape.map((i) => written[i].notes), new Set(['celesta']));
  const song = midis(parts[0].notes.filter((n) => n.at < 6 * 12)); // sans l'accord qui referme le livre
  assert.equal(song.length, 2 * written.reduce((n, c) => n + c.notes.length, 0));
  assert.deepEqual(song, [...song].reverse(), 'le morceau se lit dans les deux sens');
  // Une carte « maison » part de Do et y revient : lue à l'envers, elle finit donc aussi à la maison.
  for (const c of cards) {
    const ends = [c.notes[0], c.notes.at(-1)].map((n) => n.midi % 12 === 0);
    assert.deepEqual(ends, [!!c.home, !!c.home], c.id);
  }
});

test('bibliothèque : dans la gamme par tons, tous les pas sont pareils', () => {
  const { midis: pads } = step('art').discover.pads;
  pads.slice(1).forEach((m, i) => assert.equal(m - pads[i], 2));
  const float = step('art').discover.demos.at(-1).score;
  float.parts.forEach((p) => p.notes.forEach((n) => assert.equal(n.midi % 2, 0, 'le tableau reste dans la gamme')));
});

test('bibliothèque : la corde d’Éprouvette suit la vraie physique', () => {
  // Longueur gardée → rapport des fréquences ; le tempérament égal s'en approche à moins de 15 centièmes de demi-ton.
  const ratios = { moitie: 2, tiers: 3 / 2, quarts: 4 / 3, cinq: 5 / 4 };
  const { compare } = step('science').challenge;
  compare(2).forEach(({ score }, i) => {
    const [low, high] = midis(score.parts[0].notes);
    assert.ok(Math.abs(12 * Math.log2(Object.values(ratios)[i]) - (high - low)) < 0.15);
  });
});
