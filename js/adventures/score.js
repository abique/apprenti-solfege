// Petite écriture musicale pour les aventures : des mélodies tapées en texte, jouées par plusieurs instruments.
//   tune('D4:2 F4 G4:3 -')   → note[:durée], « - » = silence ; les durées sont en pulsations.
//   modeTune('re', 62, '1:2 3 5:3') → degrés d'un mode (8 = octave, 0 = la note juste sous la tonique).
//   hits('X-xx-x')           → percussions : X = accent, x = coup léger.
import { parseNote, noteToMidi } from '../music.js';
import { playInstrument } from '../instruments.js';

/** Écart en demi-tons de chaque degré. ré : dorien ; sol : mixolydien ; do : majeur ; mystere : double harmonique. */
export const MODES = {
  re: [0, 2, 3, 5, 7, 9, 10],
  sol: [0, 2, 4, 5, 7, 9, 10],
  do: [0, 2, 4, 5, 7, 9, 11],
  mystere: [0, 1, 4, 5, 7, 8, 11],
};

function parse(text, toMidi) {
  let at = 0;
  const notes = [];
  for (const token of text.trim().split(/[\s|]+/).filter(Boolean)) {
    const [name, len = '1'] = token.split(':');
    const beats = Number(len);
    if (!(beats > 0)) throw new Error(`Durée invalide : ${token}`);
    if (name !== '-') notes.push({ midi: toMidi(name), at, len: beats });
    at += beats;
  }
  notes.beats = at;
  return notes;
}

export const tune = (text) => parse(text, (n) => noteToMidi(parseNote(n)));

export function modeTune(mode, tonic, text) {
  return parse(text, (d) => {
    const i = Number(d) - 1;
    if (!Number.isInteger(i)) throw new Error(`Degré invalide : ${d}`);
    return tonic + MODES[mode][((i % 7) + 7) % 7] + 12 * Math.floor(i / 7);
  });
}

export function hits(pattern) {
  const notes = [...pattern].flatMap((ch, at) => (ch === '-' ? [] : [{ midi: ch === 'X' ? 45 : 60, at, len: 1 }]));
  notes.beats = pattern.length;
  return notes;
}

/** Met des phrases bout à bout. */
export function join(...phrases) {
  let at = 0;
  const out = [];
  for (const p of phrases) {
    out.push(...p.map((n) => ({ ...n, at: n.at + at })));
    at += p.beats;
  }
  out.beats = at;
  return out;
}

/** Fait passer une phrase d'une force à une autre (0 à 1), note après note : crescendo ou decrescendo. */
export function swell(phrase, from, to) {
  const span = Math.max(1, phrase.at(-1).at);
  return Object.assign(phrase.map((n) => ({ ...n, vel: from + ((to - from) * n.at) / span })), { beats: phrase.beats });
}

/** Répète une phrase jusqu'à remplir `beats` pulsations. */
export function loop(phrase, beats) {
  return join(...Array.from({ length: Math.max(1, Math.round(beats / phrase.beats)) }, () => phrase));
}

/**
 * @typedef {{instrument:string, notes:Array, vel?:number}} Part
 * @typedef {{pulse?:number, parts:Part[], drone?:Array<{midis:number[], from?:number, to?:number}>, echo?:number}} Score
 *   pulse : durée d'une pulsation en secondes ; drone : notes tenues (de `from` à `to`, en pulsations) ;
 *   echo : chaque note revient deux fois, plus doucement, après ce nombre de pulsations.
 */
export function scoreBeats(score) {
  return Math.max(0, ...score.parts.map((p) => p.notes.beats), ...(score.drone || []).map((d) => d.to || 0));
}

/** Joue une partition. @returns {number} sa durée en secondes */
export function playScore(score, { delay = 0 } = {}) {
  const pulse = score.pulse ?? 0.24;
  const beats = scoreBeats(score);
  for (const d of score.drone || []) {
    const from = d.from ?? 0;
    const to = d.to ?? beats;
    for (const midi of d.midis) playInstrument('bourdon', midi, { delay: delay + from * pulse, dur: (to - from) * pulse, vel: d.vel ?? 0.8 });
  }
  for (const p of score.parts) {
    for (const n of p.notes) {
      const vel = (p.vel ?? 0.75) * (n.vel ?? 1);
      for (const [i, k] of (score.echo ? [1, 0.38, 0.15] : [1]).entries()) {
        playInstrument(p.instrument, n.midi, { delay: delay + (n.at + i * (score.echo || 0)) * pulse, dur: n.len * pulse * 0.95, vel: vel * k });
      }
    }
  }
  return delay + beats * pulse;
}
