// Le kotsuzumi, petit tambour en sablier du nô, qu'on tient sur l'épaule.
//
// Ses deux peaux sont préparées pour sonner presque comme une corde : leurs vibrations sont à 1, 2, 3, 4… fois la même
// fréquence, et c'est pour ça qu'on entend une vraie note, « pon ». La main serre les cordes du tambour, puis les
// relâche : la note descend juste après le coup. Mesures et sources : voir docs/aventures/japon.md.
import { voice } from '../../instruments.js';

const SR = 24000;

/**
 * parts : [rapport à la note, force en dB, secondes tenues, chute en dB par seconde]
 * strike : les vibrations désordonnées du choc, qui disparaissent presque tout de suite, écrites pareil.
 * tap : le bruit des doigts, [force en dB, secondes] ; pitch : fréquence à l'instant t.
 */
export const STROKES = {
  /** « Pon » (otsu) : mesuré sur un enregistrement. */
  pon: {
    seconds: 0.62,
    pitch: (t) => 257 + 42 / (1 + Math.exp((t - 0.155) / 0.028)) + 5 * Math.exp(-t / 0.02),
    parts: [[1, -5.5, 0.09, 113], [2, -14.5, 0.05, 420], [3, -3, 0.07, 235], [4, -7.5, 0.075, 330], [5, -22, 0.045, 260], [6, -19, 0.045, 340], [7, -20, 0.035, 400], [8, -19, 0.045, 380], [9, -21, 0.045, 380], [10, -22, 0.045, 380], [11, -25, 0.04, 400], [12, -26, 0.04, 400], [13, -27, 0.035, 400], [14, -28, 0.035, 400]],
    strike: [[1.3, -13], [1.69, -20], [2.33, -19], [2.7, -20], [3.52, -21], [4.36, -22], [4.8, -20], [6.53, -23], [7.35, -23], [8.3, -25]],
    tap: [-13, 0.026],
  },
  /** « Ta » (kashira) : couleur lue dans l'étude, sans enregistrement pour la durée. Les cordes restent serrées : aigu et sec. */
  ta: {
    seconds: 0.2,
    pitch: (t) => 334 + 6 * Math.exp(-t / 0.02),
    parts: [[1, -21, 0.02, 420], [2, -36, 0.01, 500], [2.9, -2, 0.025, 480], [3.2, -20, 0.01, 600], [4.06, -10, 0.015, 600], [4.3, -13, 0.012, 650], [4.6, -19, 0.01, 700], [5.43, -7, 0.012, 650], [5.95, -10, 0.01, 700], [6.7, -19, 0.008, 800], [8.3, -28, 0.005, 900], [9.2, -28, 0.005, 900]],
    strike: [[1.5, -20], [2.4, -18], [3.6, -18], [7.4, -20], [10.3, -22]],
    tap: [-10, 0.01],
  },
};

/** Calcule un coup. Fonction pure (le hasard vient de `rnd`), pour pouvoir le vérifier. `vel` : force du coup. */
export function strokeSamples(name, vel = 0.9, rnd = Math.random) {
  const { seconds, pitch, parts, strike, tap } = STROKES[name];
  const n = Math.ceil(seconds * SR);
  const out = new Float32Array(n);
  const soft = 14 * Math.max(0, 0.9 - vel); // un coup doux est plus rond : l'aigu perd plus que le grave
  const all = [...parts.map((p) => [...p, 0.7]), ...strike.map(([ratio, dB]) => [ratio, dB - 2, 0.006, 700, 2])];
  const voices = all.map(([ratio, dB, hold, fall, vary]) => ({ ratio, hold, fall, gain: 10 ** ((dB - (soft * Math.min(ratio, 8)) / 8 + vary * (rnd() * 2 - 1)) / 20), phase: 0, turn: 0.17 * ratio * ratio }));
  const tilt = 1 + 0.012 * (rnd() * 2 - 1); // deux coups ne sont jamais tout à fait pareils
  const BLOCK = 24; // 1 ms
  const [tapGain, tapTime] = [10 ** ((tap[0] - soft) / 20), tap[1]];
  let [low, slow] = [0, 0];
  for (let i = 0; i < n; i += BLOCK) {
    const t = i / SR;
    const step = (2 * Math.PI * pitch(t) * tilt) / SR;
    const stop = Math.min(n, i + BLOCK);
    for (const v of voices) {
      const at = (s) => v.gain * 10 ** ((-v.fall * Math.max(0, s - v.hold)) / 20);
      let amp = at(t);
      if (amp < 2e-5) continue;
      const slope = (at(t + BLOCK / SR) - amp) / BLOCK;
      for (let j = i; j < stop; j++) {
        v.phase += step * v.ratio;
        out[j] += amp * Math.sin(v.phase + v.turn);
        amp += slope;
      }
    }
    // Les doigts sur la peau : un bruit bref, sans les graves.
    const noisy = tapGain * Math.exp(-t / tapTime);
    if (noisy > 2e-5) for (let j = i; j < stop; j++) {
      low += 0.75 * (rnd() * 2 - 1 - low);
      slow += 0.3 * (low - slow);
      out[j] += 2.6 * noisy * (low - slow);
    }
  }
  // La peau ne peut pas bouger plus loin : le tout début du choc s'arrondit.
  for (let j = 0; j < n; j++) out[j] = Math.tanh(0.8 * out[j]) / 0.8;
  const rise = 0.0025 * SR;
  const end = 0.02 * SR;
  for (let j = 0; j < rise; j++) out[j] *= 0.5 - 0.5 * Math.cos((Math.PI * j) / rise);
  for (let j = 0; j < end; j++) out[n - 1 - j] *= j / end;
  return out;
}

/** Quatre versions de chaque coup, calculées la première fois. */
const ready = new Map();
/** En dessous de 50 : « pon » ; au-dessus : « ta ». */
export function japonTsuzumi(midi, { vel = 0.75, ...opts } = {}) {
  const name = midi >= 50 ? 'ta' : 'pon';
  return voice(opts, STROKES[name].seconds, (c, t0, env, add) => {
    const key = `${name}${Math.round(vel * 4)}`;
    const list = ready.get(key) ?? [];
    ready.set(key, list);
    if (list.length < 4) {
      const data = strokeSamples(name, vel);
      const buffer = c.createBuffer(1, data.length, SR);
      buffer.copyToChannel(data, 0);
      list.push(buffer);
    }
    const s = c.createBufferSource();
    s.buffer = list.length < 4 ? list.at(-1) : list[Math.floor(Math.random() * 4)];
    env.gain.setValueAtTime(vel * 0.5, t0);
    s.connect(env);
    add.source(s);
  });
}
