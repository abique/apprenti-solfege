// Des phrases qui se chantent : motifs, réponses, silences et vraie fin. Pour la Mémoire musicale et les jeux d'écho.
//
//   question ─► la même idée, déplacée ─► du nouveau ─► repos      (une mesure chacune, et on recommence autrement)
//
// Une phrase est une liste de notes { midi, at, len, bar } : `at` et `len` en demi-temps (croches), 8 par mesure.
// Les trous entre deux notes sont des silences. midi vaut null pour un rythme sans mélodie.

export const BAR = 8;

// Rythmes d'une mesure : chaque lettre est une croche. X : une note commence ; - : elle dure ; . : silence.
const RHYTHMS = {
  // Des noires, des blanches et des soupirs.
  simple: { flow: ['X-X-X-X-', 'X-X-X-..', 'X-X-X---', 'X---X-X-', 'X-X-..X-', 'X-..X-X-'], rest: ['X-X-X-..', 'X-X-X---', 'X-X-X-..'] },
  // Avec des croches.
  vif: { flow: ['X-X-XXX-', 'X-XXX-X-', 'XXX-X-..', 'X-XXX-..', 'X--XX-X-', 'X-X-..XX', 'XXXXX-..', 'X-..XXX-'], rest: ['X-XXX---', 'X-X-X-..', 'XXX-X---'] },
};
const starts = (r) => [...r].flatMap((c, i) => (c === 'X' ? [i] : []));
const lengthAt = (r, i) => { let k = i + 1; while (r[k] === '-') k++; return k - i; };

// Dessins de motifs, en degrés de la gamme : des petits pas, et un saut toujours suivi d'un pas dans l'autre sens.
const SHAPES = {
  2: [[1], [-1], [2], [-2]],
  3: [[1, 1], [-1, -1], [2, -1], [-2, 1], [1, -2], [-1, 2], [1, 2], [-1, -2]],
  4: [[1, 1, 1], [-1, -1, -1], [1, 1, -1], [-1, -1, 1], [2, -1, -1], [-2, 1, 1], [1, 1, -2], [-1, -1, 2], [2, -1, 2], [-2, 1, -2], [1, -2, -1]],
  5: [[1, 1, 1, -1], [-1, -1, -1, 1], [1, 1, -1, -1], [2, -1, -1, -1], [-2, 1, 1, 1], [1, 1, 1, 1], [-1, -1, -1, -1], [1, -2, -1, 1], [2, -1, 2, -1]],
};
SHAPES[1] = [[]];

const pickOne = (list, rnd) => list[Math.min(list.length - 1, Math.floor(rnd() * list.length))];
const sums = (shape) => shape.reduce((out, d) => [...out, out.at(-1) + d], [0]);

/** Les notes d'appui : la tonique (première note de la gamme), sa tierce, sa quinte, et leurs octaves. */
export function strongSteps(midis) {
  const over = (m) => (((m - midis[0]) % 12) + 12) % 12;
  const fifth = midis.some((m) => over(m) === 7) ? [7] : [5, 6, 8];
  return midis.flatMap((m, i) => ([0, 3, 4, ...fifth].includes(over(m)) ? [i] : []));
}

/**
 * Invente un morceau de `bars` mesures dans la gamme `midis` (du grave à l'aigu, la première note est la « maison »).
 *   style : 'simple' (noires et soupirs) ou 'vif' (avec des croches)
 * Jamais deux fois la même note de suite, ni d'aller-retour entre deux notes ; toutes les quatre mesures, la phrase se
 * pose : d'abord en l'air (la quinte ou la tierce), puis à la maison.
 */
export function makeTune(midis, { bars = 4, style = 'simple', rnd = Math.random } = {}) {
  const top = midis.length - 1;
  const strong = strongSteps(midis);
  const homes = midis.flatMap((m, i) => ((m - midis[0]) % 12 === 0 ? [i] : []));
  const airs = strong.filter((i) => !homes.includes(i));
  const notes = []; // { step, at, len, bar }
  const { flow, rest } = RHYTHMS[style];
  let idea = null; // { rhythm, shape } de la première mesure du groupe
  let past = '';
  let silent = false;

  const fits = (shape, from) => sums(shape).every((s) => from + s >= 0 && from + s <= top);
  /** Une mesure est-elle belle après ce qui précède ? 0 : parfaite. Plus haut : moins bien. */
  function cost(list) {
    const line = [...notes.slice(-4).map((n) => n.step), ...list];
    let c = 0;
    for (let i = Math.max(1, line.length - list.length); i < line.length; i++) {
      const jump = Math.abs(line[i] - line[i - 1]);
      if (!jump) c += 50;
      if (jump > 2) c += (jump - 2) * 3;
      if (i >= 3 && line[i] === line[i - 2] && line[i - 1] === line[i - 3]) c += 40;
      if (i >= 2 && line[i] === line[i - 2]) c += 1.5;
    }
    if (!strong.includes(list[0])) c += 2;
    return c;
  }
  for (let bar = 0; bar < bars; bar++) {
    const place = bar % 4;
    const last = place === 3;
    const half = place === 3 && bar % 8 === 3 && bar + 1 < bars; // on se pose en l'air : la musique continue
    // La deuxième mesure répond à la première : même rythme, même dessin, ailleurs (ou à l'envers).
    if (place === 0) silent = false;
    const fresh = flow.filter((r) => r !== idea?.rhythm && r !== past);
    // Un silence au moins dans chaque groupe de quatre mesures, avant qu'il se termine.
    const rhythm = last ? pickOne(rest, rnd) : place === 1 && idea ? idea.rhythm : pickOne(place === 2 && !silent ? fresh.filter((r) => r.includes('.')) : fresh, rnd);
    silent ||= rhythm.includes('.');
    const at = starts(rhythm);
    const answers = place === 1 && idea ? [idea.shape, idea.shape.map((d) => -d)] : null;
    const before = notes.slice(-at.length).map((n) => n.step).join();
    let best = null;
    for (const shape of SHAPES[at.length]) for (let from = 0; from <= top; from++) {
      if (!fits(shape, from)) continue;
      const list = sums(shape).map((s) => from + s);
      const end = list.at(-1);
      if (last && !(half && airs.length ? airs : homes).includes(end)) continue;
      const c = cost(list) + rnd() * 5 + (list.join() === before ? 60 : 0) + (answers && !answers.some((a) => a.join() === shape.join()) ? 12 : 0);
      if (!best || c < best.c) best = { c, list, shape };
    }
    // Une gamme très courte n'a pas toujours le dessin voulu : on prend alors le chemin le plus simple.
    if (!best) {
      const goal = homes[0];
      const list = at.map((_, i) => Math.min(top, goal + at.length - 1 - i));
      best = { list, shape: list.slice(1).map((s, i) => s - list[i]) };
    }
    if (place === 0) idea = { rhythm, shape: best.shape };
    past = rhythm;
    at.forEach((i, k) => notes.push({ step: best.list[k], at: bar * BAR + i, len: lengthAt(rhythm, i), bar }));
  }
  return notes.map(({ step, ...n }) => ({ midi: midis[step], ...n }));
}

/** Un rythme sans mélodie : mêmes mesures, mêmes silences, même construction. */
export function makeRhythm({ bars = 4, style = 'simple', rnd = Math.random } = {}) {
  return makeTune([60, 62, 64, 65, 67], { bars, style, rnd }).map((n) => ({ ...n, midi: null }));
}

/** Les silences d'une phrase : [{ at, len, after }], `after` : rang de la note qui précède. */
export function restsOf(notes) {
  return notes.slice(0, -1).flatMap((n, i) => {
    const gap = notes[i + 1].at - (n.at + n.len);
    return gap > 0 ? [{ at: n.at + n.len, len: gap, after: i }] : [];
  });
}

/** Une phrase courte pour les jeux d'écho : `length` notes d'un vrai motif. */
export const shortPhrase = (midis, length, rnd = Math.random) => makeTune(midis, { bars: Math.ceil(length / 3) + 1, rnd }).slice(0, length);
