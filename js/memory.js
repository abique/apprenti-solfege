// Mémoire musicale : une phrase (ou un rythme) qui s'allonge à chaque réussite. Niveaux, sons, façons de grandir et records.
// Certains sons et des gammes se gagnent dans les aventures (unlock : aventure et étape).
import { ADVENTURE_BY_ID, isStepDone } from './adventures/index.js';
import { KIT_MEMORY } from './adventures/kit.js';

export const START_LENGTH = 2;
export const LIVES = 3; // la troisième erreur termine la partie

// sound : l'instrument de cette gamme, quand on a choisi « Automatique » ; style : voir js/melody.js.
export const MEMORY_LEVELS = [
  { id: 'lumiere', name: 'Avec les lumières', desc: '4 notes, qui s’allument quand elles chantent', midis: [60, 62, 64, 67], lights: 'all', color: '#3fcf9c', sound: 'piano', style: 'simple' },
  { id: 'oreille', name: 'À l’oreille', desc: '5 notes ; seule la première s’allume', midis: [60, 62, 64, 67, 69], lights: 'first', color: '#5cbdf0', sound: 'lyre', style: 'simple' },
  { id: 'gamme', name: 'Toute la gamme', desc: '8 notes, de Do à Do', midis: [60, 62, 64, 65, 67, 69, 71, 72], lights: 'first', color: '#9d87ff', sound: 'piano', style: 'vif' },
  { id: 'mystere', name: 'La gamme mystérieuse', desc: '7 notes, avec Ré♭ et La♭', midis: [60, 61, 64, 65, 67, 68, 71], flats: true, lights: 'first', color: '#8a6be0', sound: 'luth', style: 'vif', unlock: ['egypte', 'pyramide'] },
  ...KIT_MEMORY.levels,
];

/** Mémoire du rythme : on retient des coups et des silences, et on les retape sur un tambour, à sa vitesse. */
export const MEMORY_RHYTHMS = [
  { id: 'rythmeDoux', name: 'Le tambour tranquille', desc: 'Des noires, des blanches et des silences', rhythm: true, sound: 'tambour', style: 'simple', color: '#ff9a62' },
  { id: 'rythmeVif', name: 'Le tambour malin', desc: 'Avec des croches, qui vont deux fois plus vite', rhythm: true, sound: 'tambour', style: 'vif', color: '#e0605a' },
];
export const ALL_MEMORY = [...MEMORY_LEVELS, ...MEMORY_RHYTHMS];

export const AUTO_SOUND = { id: 'auto', name: 'Automatique' };
export const MEMORY_SOUNDS = [
  { id: 'piano', name: 'Piano' },
  { id: 'lyre', name: 'Lyre', unlock: ['gaule', 'village'] },
  { id: 'flute', name: 'Flûte de Pan', unlock: ['gaule', 'source'] },
  { id: 'harpe', name: 'Harpe', unlock: ['egypte', 'port'] },
  { id: 'luth', name: 'Luth', unlock: ['egypte', 'pyramide'] },
  ...KIT_MEMORY.sounds,
];

/** Le choix de l'enfant : « Automatique » au départ, ou un son qu'il a gagné. */
export function chosenSound(profile) {
  const s = MEMORY_SOUNDS.find((x) => x.id === profile.settings.memorySound);
  return s && isUnlocked(profile, s) ? s : AUTO_SOUND;
}
/** L'instrument d'une partie. En automatique, chaque gamme a le sien, même si l'on n'a pas encore gagné ce son ailleurs. */
export function soundFor(profile, level) {
  const s = chosenSound(profile);
  return s === AUTO_SOUND ? MEMORY_SOUNDS.find((x) => x.id === level.sound) || MEMORY_SOUNDS[0] : s;
}

/** Comment la phrase grandit. */
export const MEMORY_STEPS = [
  { id: 'note', name: 'Note par note', desc: 'une ou deux notes de plus à chaque fois' },
  { id: 'mesure', name: 'Mesure par mesure', desc: 'tout un morceau de phrase en plus à chaque fois' },
];
export const memoryStep = (profile) => MEMORY_STEPS.find((s) => s.id === profile.settings.memoryStep) || MEMORY_STEPS[0];

/**
 * Longueur suivante (en notes, ou en mesures). Pour ne pas rejouer dix fois le même début : on part de la moitié de
 * son record, et au-delà de cinq notes la phrase en gagne deux d'un coup.
 */
export function nextLength(step, length, best = 0) {
  if (step === 'mesure') return length ? length + 1 : Math.max(1, Math.min(4, Math.floor(best / 2)));
  if (!length) return Math.max(START_LENGTH, Math.min(10, Math.floor(best / 2)));
  return length + (length < 5 ? 1 : 2);
}

/** Le début d'un morceau : ses `length` premières notes, ou ses `length` premières mesures. */
export const firstPart = (tune, step, length) => (step === 'mesure' ? tune.filter((n) => n.bar < length) : tune.slice(0, length));

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
/** « 7 notes », « 3 mesures », « 5 coups » */
export const lengthText = (level, step, n) => plural(n, step === 'mesure' ? 'mesure' : level.rhythm ? 'coup' : 'note');

/** Les deux façons de grandir ont chacune leur record. */
export const recordKey = (level, step) => (step === 'mesure' ? `${level.id}@mesure` : level.id);
export const memoryRecord = (profile, level, step) => profile.memory[recordKey(level, step)]?.best || 0;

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

/** Durée d'une croche à l'écoute : un peu plus vive quand la phrase est longue, pour rester dans la mémoire. */
export const memoryUnit = (style, count) => (style === 'vif' ? Math.max(0.21, 0.29 - count * 0.004) : Math.max(0.19, 0.29 - count * 0.007));

/**
 * Enregistre une partie : `key` vient de recordKey(), `length` est la plus longue phrase rejouée (0 si aucune).
 * Les ♪ des phrases réussies sont données pendant la partie ; ici, seulement +3 pour un record battu.
 */
export function recordMemory(profile, key, length) {
  const r = profile.memory[key] || (profile.memory[key] = { best: 0, runs: 0 });
  const prevBest = r.best;
  r.runs++;
  r.last = Date.now();
  const isRecord = length > prevBest;
  if (isRecord) r.best = length;
  const bonus = isRecord && prevBest > 0 ? 3 : 0;
  profile.notes += bonus;
  return { best: r.best, prevBest, isRecord, bonus };
}

/** Le plus beau record, tous niveaux confondus : { level, step, best }, ou null. Les records « note par note » d'abord. */
export function bestMemory(profile) {
  for (const { id: step } of MEMORY_STEPS) {
    const top = ALL_MEMORY.map((level) => ({ level, step, best: memoryRecord(profile, level, step) })).filter((x) => x.best > 0).sort((a, b) => b.best - a.best)[0];
    if (top) return top;
  }
  return null;
}
