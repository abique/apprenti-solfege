// Les flûtes de bambou du Japon : le shakuhachi et la petite flûte des fêtes (shinobue).
//
// Tout part d'une seule chose, la pression de l'air, comme dans la vraie flûte :
//
//                      ┌─► les harmoniques : plus on souffle, plus les aiguës ressortent
//   pression de l'air ─┤
//                      └─► le souffle, qui bat au rythme de la note : l'air et le son ne font qu'un
//
// Les réglages du shakuhachi (HARMONICS, AIR) ont été mesurés sur de vraies notes graves : voir docs/aventures/japon.md.
import { voice } from '../../instruments.js';
import { freqOfMidi } from '../../music.js';

const SR = 24000; // assez pour une flûte, et deux fois plus vite calculé
const STEP = 240; // échantillons entre deux réglages (10 ms)
const WAVE = 128; // points dans un tour de l'onde
const PHASE = 1.45; // décalage qui évite les pointes
const USUAL = 2.5; // pression ordinaire, en dB sous le plus fort
const TAIL = 0.7; // secondes gardées après la note, le temps qu'elle s'éteigne

/**
 * Pour chaque note de repère : force des harmoniques quand on souffle fort (dB, par rapport à la note entière), et combien
 * de dB elles perdent quand la pression baisse d'un dB. Entre deux repères, on mélange. Ré, Fa et Sol graves sont
 * mesurés : chaque doigté a sa couleur. L'aigu, presque pur, est réglé d'après les autres flûtes.
 */
export const HARMONICS = {
  shakuhachi: [
    { midi: 62, dB: [-17, -5, -2, -4, -12, -17, -16, -20, -23, -23, -25, -35, -35, -37, -37, -37], drop: [0.2, 1.4, 2.6, 3, 2.4, 2.7, 2.6, 2.5, 2.8, 3, 3, 3, 2.6, 2.6, 2.7, 3] },
    { midi: 65, dB: [-6, -4, -8, -32, -34, -37, -38, -35, -38, -50, -47, -45, -38, -40, -44, -52], drop: [0.5, 1.6, 1.2, 2, 2.1, 1.6, 1.5, 1.5, 1.7, 1.5, 1.6, 1.7, 1.9, 2.1, 2.3, 1.6] },
    { midi: 67, dB: [-7, -2, -12, -14, -24, -30, -29, -34, -36, -37, -47, -53, -50, -53, -52, -55], drop: [0.5, 1.6, 1.5, 1.6, 1.7, 1.8, 1.8, 1.7, 1.8, 1.8, 1.7, 1.5, 1.5, 1.5, 1.5, 1.5] },
    { midi: 74, dB: [-1, -8, -15, -21, -28, -33, -38, -42, -46, -50, -54, -58], drop: [0.7, 1.5, 1.7, 1.8, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9] },
    { midi: 82, dB: [-0.3, -13, -22, -30, -37, -43, -48, -53], drop: [0.8, 1.5, 1.7, 1.8, 1.9, 1.9, 1.9, 1.9] },
  ],
  japonFue: [
    { midi: 70, dB: [-2, -6, -11, -17, -23, -29, -34, -39, -44, -48], drop: [0.7, 1.4, 1.6, 1.7, 1.8, 1.8, 1.8, 1.8, 1.8, 1.8] },
    { midi: 88, dB: [-0.6, -10, -18, -26, -33, -40], drop: [0.8, 1.5, 1.7, 1.8, 1.8, 1.8] },
  ],
};
/** Le souffle entre les harmoniques : [fréquence en Hz, densité en dB par Hz, la note entière étant à 0 dB]. */
const AIR = [
  [300, -86], [550, -80], [850, -74], [1200, -66], [1600, -73], [2000, -67], [2400, -68], [2800, -65], [3200, -64], [3600, -66],
  [4000, -65], [4400, -64], [4800, -63], [5250, -64], [5750, -66], [6300, -65], [6950, -69], [7650, -72], [8500, -74], [9700, -71], [11900, -80],
];

const smooth = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const gainOf = (dB) => 10 ** (dB / 20);

/** Un hasard qui change doucement, entre -1 et 1 : `speed` nouvelles valeurs par seconde. */
function wander(speed, rnd) {
  let a = rnd() * 2 - 1;
  let b = rnd() * 2 - 1;
  let k = 0;
  return (t) => {
    while (t * speed >= k + 1) { a = b; b = rnd() * 2 - 1; k++; }
    return a + (b - a) * smooth(t * speed - k);
  };
}

/** Couleur d'une note, entre les deux repères voisins. */
export function colorOf(name, midi) {
  const marks = HARMONICS[name];
  const i = Math.max(0, marks.findLastIndex((m) => m.midi <= midi));
  const [a, b] = [marks[i], marks[Math.min(i + 1, marks.length - 1)]];
  const k = a === b ? 0 : Math.min(1, Math.max(0, (midi - a.midi) / (b.midi - a.midi)));
  const count = Math.min(Math.max(a.dB.length, b.dB.length), Math.floor(11000 / freqOfMidi(midi)), 24);
  const at = (list, n) => list[n] ?? list.at(-1) - 4 * (n - list.length + 1);
  const color = Array.from({ length: count }, (_, n) => ({
    dB: at(a.dB, n) * (1 - k) + at(b.dB, n) * k,
    drop: (a.drop[n] ?? a.drop.at(-1)) * (1 - k) + (b.drop[n] ?? b.drop.at(-1)) * k,
  }));
  // Toutes les notes ont la même force, jouées un peu en dessous du plus fort : 0 dB en tout.
  const whole = 10 * Math.log10(color.reduce((sum, h) => sum + 10 ** ((h.dB - USUAL * h.drop) / 10), 0)) + USUAL * 1.2;
  return color.map((h) => ({ ...h, dB: h.dB - whole }));
}

/** Un tour d'onde pour chaque harmonique, décalées pour que leurs pointes ne tombent pas toutes ensemble. */
const turns = Array.from({ length: 24 }, (_, n) => Float32Array.from({ length: WAVE + 1 }, (_, i) => Math.sin((n + 1) * ((2 * Math.PI * i) / WAVE) + n * n * PHASE)));

let airLoop = null;
/** Presque trois secondes de souffle, avec la couleur mesurée (AIR). La boucle se raccorde toute seule : elle est faite de sinus. */
function airNoise(rnd) {
  if (airLoop) return airLoop;
  const N = 2 ** 16;
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  for (let k = 1; k < N / 2; k++) {
    const hz = (k * SR) / N;
    const i = Math.max(1, AIR.findIndex(([edge], n) => edge >= hz || n === AIR.length - 1));
    const [[f0, d0], [f1, d1]] = [AIR[i - 1], AIR[i]];
    const a = gainOf(d0 + (d1 - d0) * Math.min(1, Math.max(0, (hz - f0) / (f1 - f0))) - 20 * (hz < 200)) * Math.sqrt(SR / N);
    const angle = 2 * Math.PI * rnd();
    re[k] = a * Math.cos(angle);
    im[k] = a * Math.sin(angle);
  }
  // Transformée de Fourier : des fréquences vers le son.
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const half = len / 2;
    const [wr, wi] = [Math.cos((2 * Math.PI) / len), Math.sin((2 * Math.PI) / len)];
    for (let k = 0, c = 1, s = 0; k < half; k++) {
      for (let i = k; i < N; i += len) {
        const j = i + half;
        const r = re[j] * c - im[j] * s;
        const m = re[j] * s + im[j] * c;
        re[j] = re[i] - r; im[j] = im[i] - m; re[i] += r; im[i] += m;
      }
      [c, s] = [c * wr - s * wi, c * wi + s * wr];
    }
  }
  airLoop = Float32Array.from(re);
  return airLoop;
}

/**
 * Les gestes d'une note : pression de l'air (dB sous le plus fort) et hauteur (centièmes de demi-ton), à l'instant t.
 * Pas de coup de langue : dans une phrase, les notes s'enchaînent par les doigts.
 */
export function gestures({ dur, from = null, slide = 0 }, style, rnd = Math.random) {
  const linked = from != null;
  const long = smooth((dur - 0.6) / 1.2); // une note de passage : moins d'air, et un geste simple
  const [slow, tiny] = [wander(1.8, rnd), wander(4, rnd)];
  const peak = 0.3 + rnd() * 0.15;
  const bend = style.bend * (0.7 + rnd() * 0.6);
  const cut = -7 - rnd() * 3;
  return (t) => {
    const x = Math.min(1, t / dur);
    const over = Math.max(0, t - dur);
    const swell = -3.5 * long * (1 - smooth(x / peak)) - 9 * long * smooth((x - 0.55) / 0.45) - (1 - long) * (2.5 + 2 * smooth((x - 0.5) / 0.5));
    const entry = linked ? cut * (1 - smooth(t / 0.07)) : 0;
    let pitch = 2 * tiny(t) - 26 * smooth(over / 0.3) + slide * 100 * smooth((x - 0.35) / 0.3);
    if (!linked) pitch -= bend * (1 - smooth(t / (style.attack * 1.1)));
    else if (from === 0) pitch -= 110 * Math.exp(-(((t - 0.025) / 0.018) ** 2)); // la même note : un doigt frappe un trou (atari)
    else pitch += Math.max(-3, Math.min(3, from)) * 60 * (1 - smooth(t / 0.04));
    return { pressure: swell + entry + style.waves * long * smooth(t / 0.6) * (slow(t) - 1) - 70 * over, pitch };
  };
}

/**
 * Calcule le son d'une note. Fonction pure (le hasard vient de `rnd`), pour pouvoir la vérifier et la mesurer.
 * @param {{midi:number, dur:number, vel?:number, from?:?number, slide?:number}} note  `from` : écart (demi-tons) avec la
 *   note d'avant si elle s'enchaîne, sinon null ; `slide` : demi-tons à glisser en route
 * @returns {Float32Array} à SR échantillons par seconde
 */
export function fluteSamples(note, style, rnd = Math.random) {
  const { midi, dur, vel = 0.8 } = note;
  const linked = note.from != null;
  const out = new Float32Array(Math.ceil((dur + TAIL) * SR));
  const color = colorOf(style.color, midi);
  const count = color.length;
  const move = gestures(note, style, rnd);
  const soft = Math.min(0, 14 * Math.log10(vel / 0.9)); // jouer doucement, c'est souffler moins fort
  const loud = gainOf(-soft * 0.6); // … mais la note entière baisse surtout par le volume (vel)
  const air = airNoise(rnd);
  let a = Math.floor(rnd() * air.length);
  // Chaque harmonique vit un peu sa vie…
  const own = color.map((_, n) => wander(1.6 + 0.1 * n, rnd));
  const shake = new Float32Array(count); // … et tremble avec les tourbillons de l'air, surtout dans l'aigu
  const attack = Math.min(style.attack, dur * 0.35);
  const late = color.map((_, n) => attack * Math.min(1.2, 0.12 * n) * (0.6 + 0.8 * rnd()));
  const shy = color.map((_, n) => (n ? 9 * rnd() : 0));
  const f = freqOfMidi(midi);
  // Deux tours d'onde, celui d'avant et celui d'après : entre les deux réglages, on passe de l'un à l'autre.
  let wave = new Float32Array(WAVE + 1);
  let next = new Float32Array(WAVE + 1);
  let [phase, wind, turn] = [0, 0, 0];
  for (let i = 0; i < out.length; i += STEP) {
    const t = (i + STEP) / SR;
    const { pressure, pitch } = move(t);
    const p = Math.max(-60, pressure + soft);
    const end = Math.min(1, Math.max(0, out.length - i - STEP) / (0.15 * SR)) * loud;
    next.fill(0);
    for (let n = 0; n < count; n++) {
      shake[n] += 0.8 * (rnd() * 2 - 1 - shake[n]);
      // La note s'installe par le bas : la fondamentale d'abord, puis les harmoniques, l'une après l'autre.
      // Certaines hésitent, faiblissent, puis reviennent.
      const on = linked ? 1 : smooth((t - late[n]) / attack) ** 1.6;
      const waver = linked ? 0 : shy[n] * Math.exp(-(((t - 1.9 * attack) / (0.45 * attack)) ** 2));
      const dB = color[n].dB + color[n].drop * p + (n ? 4.5 : 1.5) * own[n](t) - waver;
      const amp = on * end * gainOf(dB) * (1 + Math.min(0.5, 0.012 * (n + 1) ** 1.6) * shake[n]);
      if (amp > 2e-5) for (let j = 0, turnOf = turns[n]; j <= WAVE; j++) next[j] += amp * turnOf[j];
    }
    const speaking = linked ? 1 : smooth(t / attack);
    const blow = end * smooth(t / 0.03) * gainOf(style.air + 1.6 * p) * (0.45 + 0.55 * speaking);
    const beat = 0.4 * speaking; // quand la note parle, l'air sort par bouffées, une à chaque tour de l'onde
    const goal = (WAVE * f * 2 ** (pitch / 1200)) / SR;
    if (!i) turn = goal;
    for (let j = 0, stop = Math.min(STEP, out.length - i); j < stop; j++) {
      const k = j / STEP;
      phase += turn + (goal - turn) * k;
      if (phase >= WAVE) phase -= WAVE;
      const q = phase | 0;
      const r = phase - q;
      const before = wave[q] + (wave[q + 1] - wave[q]) * r;
      const after = next[q] + (next[q + 1] - next[q]) * r;
      out[i + j] = before + (after - before) * k + (wind + (blow - wind) * k) * (1 + beat * turns[0][q]) * air[a];
      a = a + 1 === air.length ? 0 : a + 1;
    }
    [wave, next, wind, turn] = [next, wave, blow, goal];
  }
  return out;
}

// Le souffle se prépare quand la page est au repos : la première note n'attend pas.
globalThis.requestIdleCallback?.(() => airNoise(Math.random));

/** Fins des dernières notes, pour savoir si la suivante s'enchaîne (et faire taire la précédente : une flûte n'a qu'une voix). */
const recent = [];
/** Notes déjà calculées : rejouer un air est immédiat. Trois versions de chacune, pour qu'elles ne soient pas identiques. */
const ready = new Map();
function samplesFor(id, note, style) {
  const key = [id, note.midi, note.dur.toFixed(2), Math.round(note.vel * 8), note.from, note.slide].join();
  const list = ready.get(key) || [];
  ready.delete(key);
  ready.set(key, list);
  if (ready.size > 40) ready.delete(ready.keys().next().value);
  if (list.length < 3) list.push(fluteSamples(note, style));
  return list.length < 3 ? list.at(-1) : list[Math.floor(Math.random() * 3)];
}

const bamboo = (id) => (midi, { dur = 0.9, vel = 0.75, to = midi, ...opts } = {}) => {
  const style = FLUTES[id];
  dur = Math.max(0.14, dur);
  return voice(opts, dur + TAIL, (c, t0, env, add) => {
    const prev = recent.findLast((r) => r.id === id && t0 - r.end > -0.04 && t0 - r.end < 0.12);
    if (prev) prev.env.gain.setTargetAtTime(0, t0, 0.02);
    recent.push({ id, midi, env, end: t0 + dur });
    if (recent.length > 60) recent.shift();
    const data = samplesFor(id, { midi, dur, vel, from: prev ? prev.midi - midi : null, slide: to - midi }, style);
    const buffer = c.createBuffer(1, data.length, SR);
    buffer.copyToChannel(data, 0);
    const s = c.createBufferSource();
    s.buffer = buffer;
    env.gain.setValueAtTime(vel * style.level, t0);
    s.connect(env);
    add.source(s);
  });
};

/**
 * attack : secondes avant que la note soit installée ; bend : elle part d'un peu plus bas (centièmes de demi-ton) ;
 * waves : ampleur des lentes vagues de force dans une note tenue (dB) ; air : plus ou moins de souffle (dB).
 */
export const FLUTES = {
  shakuhachi: { color: 'shakuhachi', level: 0.42, attack: 0.15, bend: 45, waves: 2.5, air: 0 },
  /** Shinobue : la petite flûte de travers des fêtes, claire et légère. */
  japonFue: { color: 'japonFue', level: 0.3, attack: 0.05, bend: 20, waves: 1.5, air: -4 },
};
export const shakuhachi = bamboo('shakuhachi');
export const japonFue = bamboo('japonFue');
