// Mémoire musicale : une phrase qui s'allonge d'une note à chaque réussite. Niveaux, sons et records.
// Certains sons et une gamme se gagnent dans les aventures (unlock : aventure et étape).
import { ADVENTURE_BY_ID, isStepDone } from './adventures/index.js';
import { KIT_MEMORY } from './adventures/kit.js';

export const START_LENGTH = 2;
export const LIVES = 3; // la troisième erreur termine la partie

export const MEMORY_LEVELS = [
  { id: 'lumiere', name: 'Avec les lumières', desc: '4 notes, qui s’allument quand elles chantent', midis: [60, 62, 64, 67], lights: 'all', color: '#3fcf9c' },
  { id: 'oreille', name: 'À l’oreille', desc: '5 notes ; seule la première s’allume', midis: [60, 62, 64, 67, 69], lights: 'first', color: '#5cbdf0' },
  { id: 'gamme', name: 'Toute la gamme', desc: '8 notes, de Do à Do', midis: [60, 62, 64, 65, 67, 69, 71, 72], lights: 'first', color: '#9d87ff' },
  { id: 'mystere', name: 'La gamme mystérieuse', desc: '7 notes, avec Ré♭ et La♭', midis: [60, 61, 64, 65, 67, 68, 71], flats: true, lights: 'first', color: '#8a6be0', unlock: ['egypte', 'pyramide'] },
  ...KIT_MEMORY.levels,
];

export const MEMORY_SOUNDS = [
  { id: 'piano', name: 'Piano' },
  { id: 'lyre', name: 'Lyre', unlock: ['gaule', 'village'] },
  { id: 'flute', name: 'Flûte de Pan', unlock: ['gaule', 'source'] },
  { id: 'harpe', name: 'Harpe', unlock: ['egypte', 'port'] },
  { id: 'luth', name: 'Luth', unlock: ['egypte', 'pyramide'] },
  ...KIT_MEMORY.sounds,
];

const place = ([adv, step]) => ({ adv: ADVENTURE_BY_ID[adv], step: ADVENTURE_BY_ID[adv].steps.find((s) => s.id === step) });

export function isUnlocked(profile, item) {
  if (!item.unlock) return true;
  const { adv, step } = place(item.unlock);
  return isStepDone(profile, adv, step);
}

/** Où gagner un son ou une gamme : « avec Luta, dans « Le chaudron enchanté » ». */
export function unlockHint(item) {
  const { adv, step } = place(item.unlock);
  return `avec ${step.who.creature.name}, dans « ${adv.title} »`;
}

/** Ce qu'une étape d'aventure débloque ici (noms des sons et des gammes). */
export function memoryGifts(advId, stepId) {
  return [...MEMORY_SOUNDS, ...MEMORY_LEVELS].filter((x) => x.unlock?.[0] === advId && x.unlock[1] === stepId).map((x) => x.name);
}

/** Tempo de l'écoute : un peu plus vif quand la phrase est longue, pour rester dans la mémoire. */
export const memoryBeat = (length) => Math.max(0.38, 0.6 - length * 0.02);

/**
 * Enregistre une partie : `length` est la plus longue phrase rejouée (0 si aucune).
 * Les ♪ des phrases réussies sont données pendant la partie ; ici, seulement +3 pour un record battu.
 */
export function recordMemory(profile, levelId, length) {
  const r = profile.memory[levelId] || (profile.memory[levelId] = { best: 0, runs: 0 });
  const prevBest = r.best;
  r.runs++;
  r.last = Date.now();
  const isRecord = length > prevBest;
  if (isRecord) r.best = length;
  const bonus = isRecord && prevBest > 0 ? 3 : 0;
  profile.notes += bonus;
  return { best: r.best, prevBest, isRecord, bonus };
}

/** Meilleure phrase, tous niveaux confondus : { level, best } ou null. */
export function bestMemory(profile) {
  return MEMORY_LEVELS.map((level) => ({ level, best: profile.memory[level.id]?.best || 0 }))
    .filter((x) => x.best > 0).sort((a, b) => b.best - a.best)[0] || null;
}
