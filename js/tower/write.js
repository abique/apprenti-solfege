// Petite boîte à outils pour écrire les savoirs de la tour : mélodies, accords, rythmes, questions.
// Les mélodies s'écrivent comme dans les aventures (js/adventures/score.js) : tune('C4:2 E4 G4 -').
import '../adventures/index.js'; // les instruments du monde entier viennent des aventures
import './kit.js'; // et trois sons de la tour
import { hits, join, loop } from '../adventures/score.js';

export { hits, join, loop, swell, tune } from '../adventures/score.js';

/** Écart en demi-tons de chaque degré. */
export const SCALES = {
  majeur: [0, 2, 4, 5, 7, 9, 11],
  dorien: [0, 2, 3, 5, 7, 9, 10],
  phrygien: [0, 1, 3, 5, 7, 8, 10],
  lydien: [0, 2, 4, 6, 7, 9, 11],
  mixolydien: [0, 2, 4, 5, 7, 9, 10],
  mineur: [0, 2, 3, 5, 7, 8, 10],
  locrien: [0, 1, 3, 5, 6, 8, 10],
  harmonique: [0, 2, 3, 5, 7, 8, 11],
  orient: [0, 1, 4, 5, 7, 8, 11],
  penta: [0, 2, 4, 7, 9],
  pentaMineur: [0, 3, 5, 7, 10],
  blues: [0, 3, 5, 6, 7, 10],
  tons: [0, 2, 4, 6, 8, 10],
};

/** Une mélodie en degrés d'une gamme : deg('dorien', 62, '1:2 3 5:3 -'). 8 : l'octave (6 dans une gamme de 5 notes) ; 0 : la note juste sous la première. */
export function deg(scale, tonic, text) {
  const s = SCALES[scale];
  let at = 0;
  const notes = [];
  for (const token of text.trim().split(/[\s|]+/)) {
    const [name, len = '1'] = token.split(':');
    const i = Number(name) - 1;
    if (!(Number(len) > 0) || (name !== '-' && !Number.isInteger(i))) throw new Error(`Degré ou durée invalide : ${token}`);
    if (name !== '-') notes.push({ midi: tonic + s[((i % s.length) + s.length) % s.length] + 12 * Math.floor(i / s.length), at, len: Number(len) });
    at += Number(len);
  }
  notes.beats = at;
  return notes;
}

/** Transforme chaque note d'une phrase (sans toucher à l'original). */
export const each = (phrase, fn) => Object.assign(phrase.map((n) => ({ ...n, ...fn(n) })), { beats: phrase.beats });
export const shift = (phrase, semis) => each(phrase, (n) => ({ midi: n.midi + semis }));
/** Étire (ou resserre) les durées. */
export const stretch = (phrase, k) => Object.assign(phrase.map((n) => ({ ...n, at: n.at * k, len: n.len * k })), { beats: phrase.beats * k });
export const backwards = (phrase) => Object.assign(phrase.map((n) => ({ ...n, at: phrase.beats - n.at - n.len })).reverse(), { beats: phrase.beats });
/** Miroir autour d'une note : ce qui montait descend. */
export const mirror = (phrase, axis = phrase[0].midi) => each(phrase, (n) => ({ midi: 2 * axis - n.midi }));
export const rest = (beats) => Object.assign([], { beats });
export const late = (phrase, beats) => join(rest(beats), phrase);

/** Une voix : part('flute', tune('…'), 'la mélodie', 0.7). */
export const part = (instrument, notes, name, vel) => ({ instrument, notes, name, vel });
/** Une percussion : drum('tambour', 'X--x', 'le tambour', { times: 4 }). X : fort, x : léger ; unit : durée d'un signe. */
export function drum(instrument, pattern, name, { times = 1, vel = 0.7, unit = 1, wait = 0 } = {}) {
  const notes = stretch(loop(hits(pattern), pattern.length * times), unit);
  return { instrument, notes: wait ? late(notes, wait) : notes, name, vel, drum: true };
}
/** Une partition : song(0.25, [voix…], { drone, bar }). bar : pulsations par mesure, pour dessiner les barres. */
export const song = (pulse, parts, extra = {}) => ({ pulse, parts: parts.flat(), ...extra });

// ---------- Accords ----------
const QUALITIES = { '': [0, 4, 7], m: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], sus4: [0, 5, 7], 5: [0, 7], add9: [0, 2, 4, 7] };
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pcOf = (s) => (PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12;

/** 'F#m7/A' → { root, tones, bass } en classes de hauteur (0 à 11). */
export function chordOf(symbol) {
  const m = /^([A-G][#b]?)(maj7|m7|m|dim|aug|sus4|add9|7|5)?(?:\/([A-G][#b]?))?$/.exec(symbol);
  if (!m) throw new Error(`Accord invalide : ${symbol}`);
  const root = pcOf(m[1]);
  return { root, tones: QUALITIES[m[2] || ''].map((s) => (root + s) % 12), bass: m[3] ? pcOf(m[3]) : root };
}
/** Les notes d'un accord rangées autour d'une hauteur : les voix bougent peu d'un accord à l'autre. */
export const voicing = (symbol, center = 63) => chordOf(symbol).tones.map((pc) => center - 6 + (((pc - (center - 6)) % 12) + 12) % 12).sort((a, b) => a - b);
/** La basse d'un accord, dans l'octave qui commence à `low`. */
export const bassOf = (symbol, low = 38) => low + (((chordOf(symbol).bass - low) % 12) + 12) % 12;

/**
 * Une suite d'accords : harmony('C Am F G7', { len: 4, style: 'arpege' }) → deux voix (les accords et la basse).
 *   style : bloc (tenus), temps (répétés à chaque temps), arpege, alberti, valse (basse, puis deux accords)
 */
export function harmony(text, { len = 4, style = 'bloc', instrument = 'piano', low = 'piano', vel = 0.42, center = 63, bass = 38, name = 'les accords', bassName = 'la basse' } = {}) {
  const up = [];
  const down = [];
  let at = 0;
  for (const token of text.trim().split(/[\s|]+/)) {
    const [symbol, l] = token.split(':');
    const beats = Number(l || len);
    const v = voicing(symbol, center);
    const add = (midi, when, dur) => up.push({ midi, at: at + when, len: dur });
    if (style === 'bloc') v.forEach((m) => add(m, 0, beats));
    else if (style === 'temps') for (let i = 0; i < beats; i++) v.forEach((m) => add(m, i, 0.8));
    else if (style === 'valse') for (let i = 1; i < beats; i++) v.forEach((m) => add(m, i, 0.7));
    else {
      const [a, b, c] = v;
      const turn = style === 'alberti' ? [a, c, b, c] : [a, b, c, v[3] ?? a + 12];
      for (let i = 0; i < beats * 2; i++) add(turn[i % 4], i / 2, style === 'alberti' ? 0.5 : 1);
    }
    if (bass) down.push({ midi: bassOf(symbol, bass), at, len: style === 'valse' ? 1 : beats });
    at += beats;
  }
  up.beats = down.beats = at;
  return [part(instrument, up, name, vel), ...(bass ? [part(low, down, bassName, vel * 1.35)] : [])];
}

// ---------- Questions ----------
/** Question à choix : la bonne réponse, les autres, et l'explication. extra : { hear (partition), fig (dessin), keep (ne pas mélanger) } */
export const Q = (ask, good, bad, why, extra = {}) => ({ ask, good, bad, why, ...extra });
/** Remettre dans l'ordre : `items` est la bonne suite. */
export const inOrder = (ask, items, why, extra = {}) => ({ ask, order: items, why, ...extra });
/** Jouer des notes : pads = les notes proposées, want = celles qu'il faut jouer. */
export const byHand = (ask, pads, want, why, extra = {}) => ({ ask, pads, want, why, instrument: 'piano', ...extra });
/** Compléter une mesure : sign = ['3', '4'], beats = sa durée en noires, given = notes déjà posées. */
export const fillBar = (ask, sign, beats, given, why) => ({ ask, sign, beats, given, why });

/** Une démonstration : demo('Avec un bourdon', song(…)). */
export const demo = (label, score) => ({ label, score });
export const any = (list, rnd = Math.random) => list[Math.floor(rnd() * list.length)];

/** Accélère ou ralentit peu à peu : les durées passent de `from` à `to` fois leur valeur. */
export function bend(phrase, from, to) {
  const at = (t) => from * t + ((to - from) * t * t) / (2 * phrase.beats);
  return Object.assign(phrase.map((n) => ({ ...n, at: at(n.at), len: at(n.at + n.len) - at(n.at) })), { beats: at(phrase.beats) });
}
/** Passe d'une force à une autre, note après note, sur toute la phrase. */
export const fade = (phrase, from, to) => each(phrase, (n) => ({ vel: from + ((to - from) * n.at) / phrase.beats }));
