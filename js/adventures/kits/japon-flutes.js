// Les flûtes de bambou du Japon : le shakuhachi et la petite flûte des fêtes (shinobue).
//
// Le son est fabriqué comme dans la vraie flûte, où l'air et la note ne font qu'un :
//
//   souffle ──┬──────────────► tuyau (résonne sur les harmoniques) ──► le vent qu'on entend dans la note
//             ▼
//   onde ──► jet d'air (déforme l'onde : plus on souffle, plus elle est riche) ──► la voix de la flûte
//
// La hauteur, la force et le souffle suivent trois courbes dessinées pour chaque note (bambooCurves) : l'air part avant
// la voix, la note monte à sa place, la tête du musicien se balance (yuri), puis tout s'éteint dans un filet d'air.
import { filter, gain, noise, osc, voice } from '../../instruments.js';
import { freqOfMidi } from '../../music.js';

const RATE = 150; // points par seconde des courbes
const TAIL = 0.5; // secondes gardées après la note, le temps que l'air s'en aille
const smooth = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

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

/**
 * Dessine une note. Fonction pure (le hasard vient de `rnd`), pour pouvoir la vérifier.
 * @param {{dur:number, from:?number, slide:number}} note  durée ; `from` : écart (en demi-tons) avec la note d'avant si
 *   elle s'enchaîne, sinon null ; `slide` : demi-tons à glisser en route
 * @param {{scoop:number, yuri:number, attack:number, rest:number}} style  voir FLUTES
 * @returns {{pitch:Float32Array, force:Float32Array, breath:Float32Array, seconds:number}}
 *   pitch en centièmes de demi-ton, force et breath de 0 à 1 environ
 */
export function bambooCurves({ dur, from = null, slide = 0 }, style, rnd = Math.random) {
  const seconds = dur + TAIL;
  const n = Math.ceil(seconds * RATE) + 1;
  const [pitch, force, breath] = [0, 1, 2].map(() => new Float32Array(n));
  const [drift, flutter, gust, pace] = [3, 9, 14, 1.3].map((speed) => wander(speed, rnd));
  const linked = from != null;
  // Deux notes pareilles de suite : pas de coup de langue, c'est un doigt qui frappe un trou (atari).
  const entry = !linked ? -style.scoop * (0.75 + rnd() * 0.5) : from === 0 ? 170 : Math.max(-120, Math.min(120, from * 40));
  const settle = !linked ? 0.17 : from === 0 ? 0.06 : 0.045;
  const long = smooth((dur - 0.7) / 1.1); // les notes courtes restent simples
  const swell = 0.5 + rnd() * 0.12; // l'endroit où la note s'épanouit
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const x = Math.min(1, t / dur);
    const over = Math.max(0, t - dur);

    // Le balancement de la tête : il attend, s'élargit, accélère un peu, puis se calme.
    const sway = long * smooth((t - 0.55) / 0.9) * (1 - 0.65 * smooth((x - 0.82) / 0.18));
    phase += (2 * Math.PI * (3.5 + 1.7 * smooth((t - 0.6) / 1.8) + 0.5 * pace(t))) / RATE;
    const wave = Math.sin(phase);

    pitch[i] = entry * (1 - smooth(t / settle)) + slide * 100 * smooth((x - 0.35) / 0.3)
      + sway * style.yuri * (wave - 0.12) + 4 * drift(t) - 28 * smooth(over / 0.25);

    const start = linked ? 0.35 + 0.65 * smooth(t / 0.05) : smooth(t / style.attack);
    const accent = linked ? 0 : 0.14 * Math.exp(-(((t - style.attack) / 0.07) ** 2));
    const shape = 1 - 0.26 * long * (1 - smooth(x / swell)) - 0.5 * long * smooth((x - swell - 0.1) / (0.9 - swell));
    force[i] = Math.max(0, start * (shape + accent) * (1 + sway * 0.16 * wave + 0.05 * flutter(t)) * Math.exp(-over / 0.075));

    const puff = (t / 0.022) * Math.exp(1 - t / 0.022);
    const air = style.rest * (0.75 + 0.25 * gust(t)) * smooth(t / 0.05) * (1 - 0.18 * sway * wave) * (1 + 0.35 * long * smooth((x - 0.7) / 0.3));
    breath[i] = (air + (linked ? 0.22 : 1) * puff) * Math.exp(-over / 0.13);
  }
  // Tout finit exactement au silence.
  for (let i = 0; i < 12; i++) { force[n - 1 - i] *= i / 12; breath[n - 1 - i] *= i / 12; }
  return { pitch, force, breath, seconds };
}

const curves = new Map();
/** Harmoniques (en dB) du registre grave, plein et cuivré, et de l'aigu, presque pur ; entre les deux, on mélange. */
const LOW = [0, -4, -8, -14, -19, -24, -29, -33, -37, -41];
const HIGH = [0, -12, -20, -29, -37, -44, -50, -56, -60, -64];

/**
 * Ce que le jet d'air fait à l'onde. Construit avec les polynômes de Tchebychev : à pleine force, on obtient exactement
 * les harmoniques voulues ; en soufflant moins fort, les plus aiguës s'effacent les premières, comme dans la vraie flûte.
 */
export function jetCurve(midi) {
  const k = smooth((midi - 61) / 15);
  const amps = LOW.map((db, i) => 10 ** ((db + (HIGH[i] - db) * k) / 20) * [1, 1, -1, -1][i % 4]);
  const out = new Float32Array(2049);
  for (let i = 0; i < out.length; i++) {
    // Le bruit peut faire déborder l'onde : on l'arrondit au bord.
    const raw = ((i / (out.length - 1)) * 2 - 1) * 1.4;
    const x = Math.abs(raw) < 0.9 ? raw : Math.sign(raw) * (0.9 + 0.1 * Math.tanh((Math.abs(raw) - 0.9) / 0.1));
    let [a, b] = [1, x];
    for (const amp of amps) { out[i] += amp * b; [a, b] = [b, 2 * x * b - a]; }
  }
  return out;
}

/** Fins des dernières notes, pour savoir si la suivante s'enchaîne. */
const recent = [];
function linkedFrom(t0, midi, dur) {
  const prev = recent.findLast((r) => t0 - r.end > -0.04 && t0 - r.end < 0.12);
  recent.push({ midi, end: t0 + dur });
  if (recent.length > 60) recent.shift();
  return prev ? prev.midi - midi : null;
}

/** Une flûte de bambou. `air` : force du souffle ; `hiss` : la part la plus aiguë de l'air ; le reste : voir bambooCurves. */
const bamboo = (style) => (midi, { dur = 0.9, vel = 0.75, to = midi, ...opts } = {}) => {
  dur = Math.max(0.14, dur);
  return voice(opts, dur + TAIL, (c, t0, env, add) => {
    const f = freqOfMidi(midi);
    const { pitch, force, breath, seconds } = bambooCurves({ dur, from: linkedFrom(t0, midi, dur), slide: to - midi }, style);
    const follow = (param, curve, k = 1) => param.setValueCurveAtTime(k === 1 ? curve : curve.map((v) => v * k), t0, seconds);
    const node = (n) => { add.node(n); return n; };
    env.gain.value = vel * style.level;

    // La voix : une onde pure, un peu bousculée par le souffle, que le jet d'air enrichit.
    const wave = osc(c, 'sine', f);
    follow(wave.detune, pitch);
    const push = node(gain(c, 0));
    follow(push.gain, force.map((v) => (0.42 + 0.58 * Math.min(1.1, v)) * (0.8 + 0.25 * vel) / 1.4));
    const air = noise(c);
    const rough = node(filter(c, 'bandpass', f * 1.5, 0.6));
    const roughAmt = node(gain(c, 0));
    follow(roughAmt.gain, breath, style.air * 0.32);
    const jet = node(c.createWaveShaper());
    if (!curves.has(midi)) curves.set(midi, jetCurve(midi));
    jet.curve = curves.get(midi);
    jet.oversample = '2x';
    const clean = node(filter(c, 'highpass', f * 0.55, 0.5));
    const tone = node(gain(c, 0));
    follow(tone.gain, force);
    wave.connect(push).connect(jet);
    air.connect(rough).connect(roughAmt).connect(jet);
    jet.connect(clean).connect(tone).connect(env);

    // Au départ, le tuyau hésite : l'octave du dessus parle un court instant avant la note.
    if (dur > 0.25) {
      const flash = osc(c, 'sine', f * 2);
      follow(flash.detune, pitch);
      const flashAmt = node(gain(c, 0));
      flashAmt.gain.setValueAtTime(0, t0);
      flashAmt.gain.linearRampToValueAtTime(style.flash, t0 + 0.045);
      flashAmt.gain.setTargetAtTime(0, t0 + 0.06, 0.035);
      flash.connect(flashAmt).connect(env);
      add.source(flash);
    }

    // Le vent dans le tuyau : le même souffle, qui résonne sur les harmoniques du bambou.
    const wind = node(gain(c, 0));
    follow(wind.gain, breath, style.air);
    [1, 0.95, 0.6, 0.4, 0.26].forEach((a, i) => {
      const k = i + 1;
      const pipe = node(filter(c, 'bandpass', f * k * (1 + 0.004 * k), 3.5 + 1.5 * k));
      const amt = node(gain(c, a * 1.9));
      air.connect(pipe).connect(amt).connect(wind);
    });
    const lips = node(filter(c, 'bandpass', 3400, 0.5));
    const lipsAmt = node(gain(c, style.hiss));
    air.connect(lips).connect(lipsAmt).connect(wind);
    wind.connect(env);
    add.source(wave, air);
  });
};

/**
 * scoop : la note part d'un peu plus bas (centièmes de demi-ton) ; yuri : ampleur du balancement (centièmes) ;
 * attack : secondes avant que la voix soit là ; rest : l'air qui reste dans une note tenue (1 = autant qu'au départ).
 */
export const FLUTES = {
  shakuhachi: { level: 0.23, air: 0.8, hiss: 0.1, scoop: 75, yuri: 26, attack: 0.11, rest: 0.34, flash: 0.2 },
  /** Shinobue : la petite flûte de travers des fêtes, claire et légère. */
  japonFue: { level: 0.17, air: 0.3, hiss: 0.12, scoop: 25, yuri: 10, attack: 0.045, rest: 0.18, flash: 0.08 },
};
export const shakuhachi = bamboo(FLUTES.shakuhachi);
export const japonFue = bamboo(FLUTES.japonFue);
