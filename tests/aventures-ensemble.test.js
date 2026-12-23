// Les aventures sont écrites chacune de leur côté : ici, on vérifie qu'elles vont bien ensemble.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADVENTURES, COMING } from '../js/adventures/index.js';
import { ACCESSORIES } from '../js/avatars.js';
import { INSTRUMENTS } from '../js/instruments.js';
import { MEMORY_LEVELS, MEMORY_SOUNDS } from '../js/memory.js';

/** Tous les textes d'une aventure, avec leur chemin ; fonctions et dessins laissés de côté. */
function* texts(value, path) {
  if (typeof value === 'string') { if (!value.trimStart().startsWith('<')) yield [path, value]; }
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) yield* texts(v, `${path}.${k}`);
}

test('ensemble : titres, couleurs et tenues tous différents', () => {
  for (const key of ['id', 'title', 'color']) {
    const all = ADVENTURES.map((a) => a[key]);
    assert.equal(new Set(all).size, all.length, `deux aventures ont le même ${key} : ${all}`);
  }
  for (const key of ['id', 'name']) {
    const all = ACCESSORIES.map((a) => a[key]);
    assert.equal(new Set(all).size, all.length, `deux tenues ont le même ${key} : ${all}`);
  }
  for (const c of COMING) assert.ok(!ADVENTURES.some((a) => a.id === c.id));
});

test('ensemble : aucun identifiant de dessin partagé (les cartes sont côte à côte dans la liste)', () => {
  const owner = new Map();
  for (const adv of ADVENTURES) {
    for (const [, id] of adv.map.matchAll(/\sid="([^"]+)"/g)) {
      assert.ok(!owner.has(id), `« ${id} » est dans les cartes ${owner.get(id)} et ${adv.id}`);
      owner.set(id, adv.id);
    }
  }
});

test('ensemble : une typographie française partout', () => {
  for (const adv of ADVENTURES) for (const [path, text] of texts({ ...adv, map: '', icon: '' }, adv.id)) {
    assert.doesNotMatch(text, /[a-zà-ÿA-Z]'[a-zà-ÿA-Z]/, `apostrophe droite dans ${path} : ${text}`);
    assert.doesNotMatch(text, /\.\.\./, `trois points au lieu de … dans ${path} : ${text}`);
  }
});

test('ensemble : la Mémoire musicale n’a pas deux sons ni deux gammes du même nom', () => {
  for (const [what, list] of [['sons', MEMORY_SOUNDS], ['gammes', MEMORY_LEVELS]]) {
    const names = list.map((x) => x.name);
    assert.equal(new Set(names).size, names.length, `${what} : ${names}`);
  }
  for (const s of MEMORY_SOUNDS) assert.ok(INSTRUMENTS[s.id], `son inconnu : ${s.id}`);
});

test('ensemble : chaque aventure a son plan et ses sources', () => {
  for (const adv of ADVENTURES.filter((a) => !['gaule', 'egypte'].includes(a.id))) {
    const doc = readFileSync(new URL(`../docs/aventures/${adv.id}.md`, import.meta.url), 'utf8');
    assert.match(doc, /https:\/\//, `${adv.id} : aucune source`);
  }
});
