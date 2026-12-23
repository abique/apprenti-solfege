// Kit de l'aventure « Le nuage qui écoutait » (Tibet et Himalaya) : trompes, hautbois, luth, flûte, cymbales, voix grave,
// une gamme de cinq notes, le vent d'altitude, un bonnet, et quatre défis inédits :
//   tibetRelais : tenir une note à deux, chacun respirant pendant que l'autre souffle (le son ne s'arrête jamais) ;
//   tibetCourbe : suivre, reconnaître ou finir une courbe de chant (la voix glisse avec le doigt) ;
//   tibetArka   : damer le toit en rythme, au pied et au bâton (jeu en boucle, voir rhythmLoop.js) ;
//   tibetEcoute : écouter un son jusqu'à ce qu'il disparaisse, et trouver qui se cachait derrière.
import { registerKit } from '../kit.js';
import { getCtx, stopMusic } from '../../audio.js';
import { filter, gain, noise, osc, playInstrument, pluckSamples, voice } from '../../instruments.js';
import { bed, between, calls } from '../../ambience.js';
import { creatureSVG } from '../../avatars.js';
import { freqOfMidi } from '../../music.js';
import { keyHint, rhythmGame, rhythmKeys } from '../../rhythmLoop.js';
import { animate, fr, h, shuffle } from '../../ui.js';

const INK = '#3b3355';

// ---------- Les courbes de chant ----------
/** Hauteur d'une courbe (en demi-tons) à la place x (0 à 1) : la voix glisse d'un point à l'autre, sans marche. */
export function curveAt(points, x) {
  const i = points.findIndex((p) => p[0] >= x);
  if (i < 0) return points.at(-1)[1];
  if (i === 0) return points[0][1];
  const [[x0, s0], [x1, s1]] = [points[i - 1], points[i]];
  return s0 + ((s1 - s0) * (1 - Math.cos((Math.PI * (x - x0)) / (x1 - x0)))) / 2;
}
/** Dessins inventés pour l'appli, en [place de 0 à 1, demi-tons de 0 à 14]. */
export const CURVES = {
  colline: { name: 'La colline', points: [[0, 2], [0.5, 12], [1, 2]] },
  vallee: { name: 'La vallée', points: [[0, 12], [0.5, 2], [1, 12]] },
  riviere: { name: 'La rivière', points: [[0, 6], [0.17, 10], [0.36, 4], [0.57, 10], [0.78, 4], [1, 7]] },
  oiseau: { name: 'L’oiseau qui se pose', points: [[0, 12], [0.32, 12.5], [1, 1]] },
  envol: { name: 'L’oie qui décolle', points: [[0, 1], [0.55, 2.5], [1, 13]] },
  sommets: { name: 'Les deux sommets', points: [[0, 1], [0.27, 8], [0.45, 4], [0.73, 13], [1, 2]] },
  dodo: { name: 'Le yak qui s’endort', points: [[0, 9], [0.16, 11], [0.34, 7], [0.5, 8.5], [0.68, 4], [0.82, 5], [1, 1]] },
  plume: { name: 'La plume', points: [[0, 13], [0.2, 7], [0.36, 10], [0.56, 4], [0.72, 7], [1, 2]] },
  drapeau: { name: 'Le drapeau au vent', points: [[0, 3], [0.2, 9], [0.42, 8], [0.62, 4], [0.84, 12], [1, 12]] },
  marmotte: { name: 'La marmotte curieuse', points: [[0, 2], [0.34, 2], [0.5, 12], [0.66, 2], [1, 2]] },
};
export const VOICE_LOW = 45; // la note du bas du parchemin
const SAMPLES = 40;
/** Une courbe chantée d'un seul souffle : une note dont `to` suit le dessin. */
export function sung(id, beats = 14) {
  const { points } = CURVES[id];
  const at = (i) => VOICE_LOW + curveAt(points, i / SAMPLES);
  return Object.assign([{ midi: at(0), at: 0, len: beats, to: Array.from({ length: SAMPLES }, (_, i) => at(i + 1)) }], { beats });
}
/** Écart moyen (en demi-tons) entre deux courbes. */
export const curveGap = (a, b) => Array.from({ length: 21 }, (_, i) => Math.abs(curveAt(CURVES[a].points, i / 20) - curveAt(CURVES[b].points, i / 20))).reduce((s, v) => s + v, 0) / 21;
/**
 * La fin dessinée ressemble-t-elle à la vraie ? On compare les hauteurs, et le sens du dernier mouvement.
 * @param {[number, number][]} trace  points [place, demi-tons] posés par l'enfant, après `cut`
 */
export function judgeEnd(points, cut, trace, room = 3.2) {
  const at = (x) => { let near = trace[0]; for (const p of trace) if (Math.abs(p[0] - x) < Math.abs(near[0] - x)) near = p; return near[1]; };
  const places = Array.from({ length: 13 }, (_, i) => cut + ((1 - cut) * i) / 12);
  const gap = places.reduce((s, x) => s + Math.abs(at(x) - curveAt(points, x)), 0) / places.length;
  const ends = Math.abs(at(1) - curveAt(points, 1));
  return { ok: gap <= room && ends <= room * 1.5, gap, higher: at(1) > curveAt(points, 1) };
}

// ---------- Les souffles en relais ----------
/** Les notes tenues de Tashi : `count` souffles de `hold` secondes, séparés par des respirations de `rest` secondes. */
export function breathPlan(count, { hold, rest }, rnd = Math.random) {
  const within = ([a, b]) => a + rnd() * (b - a);
  let at = 0;
  return Array.from({ length: count }, (_, i) => {
    const from = at;
    const to = from + within(hold) + (i ? 0 : 1.6);
    at = to + within(rest);
    return { from, to };
  });
}
/** Le plus long silence (secondes) entre a et b, quand les souffles `breaths` [{ from, to }] y passent. */
export function longestHole(a, b, breaths) {
  let edge = a;
  let hole = 0;
  for (const s of [...breaths].sort((x, y) => x.from - y.from)) {
    if (s.to <= edge) continue;
    if (s.from >= b) break;
    hole = Math.max(hole, s.from - edge);
    edge = s.to;
  }
  return Math.max(hole, b - edge);
}

// ---------- Instruments ----------
/** Une hauteur qui suit `to` : une note, ou tout un chemin de notes (une courbe de chant). */
function follow(params, midi, to, t0, dur) {
  const path = [midi, ...(Array.isArray(to) ? to : [to ?? midi])];
  for (const [param, k] of params) {
    param.setValueAtTime(freqOfMidi(midi) * k, t0);
    if (path.every((m) => m === midi)) continue;
    const n = Math.max(48, path.length * 4);
    const curve = Float32Array.from({ length: n }, (_, i) => {
      const x = (i / (n - 1)) * (path.length - 1);
      const j = Math.min(path.length - 2, Math.floor(x));
      const u = path.length > 8 ? x - j : (1 - Math.cos(Math.PI * (x - j))) / 2;
      return freqOfMidi(path[j] + (path[j + 1] - path[j]) * u) * k;
    });
    // Une note qui glisse reste un moment sur place ; une courbe part tout de suite.
    const [from, span] = path.length > 2 ? [0.02, 0.94] : [0.3, 0.42];
    param.setValueCurveAtTime(curve, t0 + dur * from + 0.005, dur * span);
  }
}

/** Le corps d'une trompe immense : très grave, mais plein d'harmoniques, pour s'entendre aussi sur un petit haut-parleur. */
function hornTone(c, t0, env, add, { midi, to, dur, bright = 1, tune = 0 }) {
  const f = freqOfMidi(midi);
  const open = Math.min(1900, 760 + f * 4) * bright;
  const lp = filter(c, 'lowpass', open * 0.3, 0.8);
  lp.frequency.setValueAtTime(open * 0.3, t0);
  lp.frequency.setTargetAtTime(open, t0 + 0.02, 0.16);
  const chest = filter(c, 'peaking', 250, 0.9);
  chest.gain.value = 5;
  const bell = filter(c, 'peaking', 640, 0.9);
  bell.gain.value = 9;
  const low = filter(c, 'highpass', 60, 0.6);
  // Les lèvres battent, et le souffle ondule lentement.
  const flutter = gain(c, 0.86);
  const lips = osc(c, 'sine', 19);
  const lipsAmt = gain(c, 0.07);
  const wave = osc(c, 'sine', 0.9 + Math.random() * 0.4);
  const waveAmt = gain(c, 0.1);
  lips.connect(lipsAmt).connect(flutter.gain);
  wave.connect(waveAmt).connect(flutter.gain);
  const params = [];
  [-4, 4].forEach((cents) => {
    const o = osc(c, 'sawtooth', f);
    o.detune.value = cents + tune;
    // Le son arrive par en dessous.
    o.detune.setValueAtTime(cents + tune - 90, t0);
    o.detune.setTargetAtTime(cents + tune, t0, 0.045);
    o.connect(lp);
    add.source(o);
    params.push([o.frequency, 1]);
  });
  follow(params, midi, to, t0, dur);
  lp.connect(chest).connect(bell).connect(low).connect(flutter).connect(env);
  add.source(lips, wave);
  add.node(lp, chest, bell, low, flutter, lipsAmt, waveAmt);
}
const HORN = 0.17;
/** Dungchen : une trompe de métal longue de plusieurs mètres, au souffle lent. */
function dungchen(midi, { dur = 2, vel = 0.75, to = null, ...opts } = {}) {
  dur = Math.max(1.5, dur); // une trompe pareille ne sait pas faire de note courte
  const out = Math.min(0.42, 0.2 + dur * 0.06);
  return voice(opts, dur + out * 3, (c, t0, env, add) => {
    const amp = vel * HORN;
    const rise = Math.min(0.34, dur * 0.2);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp * 0.86, t0 + rise);
    env.gain.linearRampToValueAtTime(amp, t0 + rise + (dur - rise) * 0.4);
    env.gain.setTargetAtTime(0, t0 + dur - out * 0.35, out * 0.42);
    hornTone(c, t0, env, add, { midi, to, dur, bright: 0.7 + vel * 0.4 });
  });
}
/** La trompe de l'enfant : elle sonne tant qu'il souffle. @returns {(fade?:number) => void} pour reprendre son souffle */
function liveHorn(midi, seconds) {
  let stop = () => {};
  voice({ quiet: true }, seconds + 1, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.75 * HORN, t0 + 0.14);
    hornTone(c, t0, env, add, { midi, dur: seconds, tune: 5 });
    stop = (fade = 0.12) => {
      const now = c.currentTime;
      if (env.gain.cancelAndHoldAtTime) env.gain.cancelAndHoldAtTime(now); else { const v = env.gain.value; env.gain.cancelScheduledValues(now); env.gain.setValueAtTime(v, now); }
      env.gain.setTargetAtTime(0, now, fade);
    };
  });
  return stop;
}

/** Gyaling : un hautbois à l'anche double, clair et chantant ; le joueur peut souffler sans jamais s'arrêter. */
function gyaling(midi, { dur = 0.8, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.14, dur);
  return voice(opts, dur + 0.3, (c, t0, env, add) => {
    const amp = vel * 0.17;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.04);
    env.gain.setTargetAtTime(amp * 0.84, t0 + 0.06, 0.14);
    env.gain.setTargetAtTime(0, t0 + dur, 0.045);
    const nose = filter(c, 'peaking', 1150, 1.3);
    nose.gain.value = 8;
    const ring = filter(c, 'peaking', 2700, 1.6);
    ring.gain.value = 6;
    const lp = filter(c, 'lowpass', Math.min(5600, f * 8), 0.6);
    const vib = osc(c, 'sine', 5.4);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.24);
    vibAmt.gain.linearRampToValueAtTime(11, t0 + 0.7);
    vib.connect(vibAmt);
    const params = [];
    [['sawtooth', -3, 0.62], ['square', 3, 0.42]].forEach(([type, cents, a]) => {
      const o = osc(c, type, f);
      o.detune.value = cents;
      vibAmt.connect(o.detune);
      const g = gain(c, a);
      o.connect(g).connect(nose);
      params.push([o.frequency, 1]);
      add.source(o);
      add.node(g);
    });
    follow(params, midi, to, t0, dur);
    nose.connect(ring).connect(lp).connect(env);
    add.source(vib);
    add.node(nose, ring, lp, vibAmt);
  });
}

/** Lingbu : la flûte de bois ou de bambou des bergers, avec beaucoup d'air dans le son. */
function lingbu(midi, { dur = 0.8, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.14, dur);
  return voice(opts, dur + 0.32, (c, t0, env, add) => {
    const amp = vel * 0.27;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.06);
    env.gain.setTargetAtTime(amp * 0.78, t0 + 0.08, 0.2);
    env.gain.setTargetAtTime(0, t0 + dur, 0.06);
    const vib = osc(c, 'sine', 4.6);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.3);
    vibAmt.gain.linearRampToValueAtTime(9, t0 + 0.9);
    vib.connect(vibAmt);
    const params = [];
    [[1, 1], [2, 0.22], [3, 0.12], [4, 0.04]].forEach(([k, a]) => {
      const o = osc(c, 'sine', f * k);
      vibAmt.connect(o.detune);
      const g = gain(c, a);
      o.connect(g).connect(env);
      params.push([o.frequency, k]);
      add.source(o);
      add.node(g);
    });
    follow(params, midi, to, t0, dur);
    const air = noise(c);
    const band = filter(c, 'bandpass', Math.min(4200, f * 2.6), 1.1);
    const g = gain(c, 0);
    g.gain.setValueAtTime(0.32, t0);
    g.gain.setTargetAtTime(0.13, t0 + 0.04, 0.07);
    air.connect(band).connect(g).connect(env);
    add.source(air, vib);
    add.node(vibAmt, band, g);
  });
}

const STRINGS = { dranyen: { seconds: 2.1, t60: 1.5, bright: 0.72 } };
const twins = new Map();
/** Dranyen : un luth à six cordes, rangées deux par deux. Chaque paire sonne presque pareil : la note scintille. */
function dranyen(midi, { dur = 0.7, vel = 0.75, to = null, ...opts } = {}) {
  const length = Math.max(1, Math.min(2, dur + 0.8));
  return voice(opts, length, (c, t0, env, add) => {
    if (!twins.has(midi)) {
      twins.set(midi, [0, 1].map(() => {
        const data = pluckSamples(c.sampleRate, midi, STRINGS.dranyen);
        const buf = c.createBuffer(1, data.length, c.sampleRate);
        buf.copyToChannel(data, 0);
        return buf;
      }));
    }
    env.gain.setValueAtTime(vel * 0.33, t0);
    env.gain.setTargetAtTime(0, t0 + length - 0.25, 0.06);
    // La caisse est couverte de peau, comme un tambour.
    const skin = filter(c, 'peaking', 760, 0.9);
    skin.gain.value = 7;
    const thin = filter(c, 'highpass', 120, 0.6);
    twins.get(midi).forEach((buffer, i) => {
      const s = c.createBufferSource();
      s.buffer = buffer;
      const k = 2 ** ((i ? 2.6 : -2.6) / 1200);
      s.playbackRate.setValueAtTime(k, t0);
      if (typeof to === 'number' && to !== midi) {
        s.playbackRate.setValueAtTime(k, t0 + dur * 0.3);
        s.playbackRate.exponentialRampToValueAtTime(k * 2 ** ((to - midi) / 12), t0 + dur * 0.62);
      }
      const late = c.createDelay(0.05);
      late.delayTime.value = i * 0.011;
      s.connect(late).connect(skin);
      add.source(s);
      add.node(late);
    });
    skin.connect(thin).connect(env);
    add.node(skin, thin);
  });
}

const VOWELS = { o: [[430, 1, 5], [790, 0.6, 7], [2500, 0.09, 9]], a: [[680, 1, 5], [1120, 0.72, 7], [2600, 0.13, 9]] };
/** Une voix : deux cordes vocales presque d'accord, et la bouche qui change de forme (« ô », puis « â », puis « ô »). */
function chantTone(c, t0, env, add, { midi, to, dur }) {
  const f = freqOfMidi(midi);
  const throat = gain(c, 1);
  const deep = midi < 46;
  const params = [];
  [-4, 4].forEach((cents) => {
    const o = osc(c, 'sawtooth', f);
    o.detune.value = cents;
    o.connect(throat);
    params.push([o.frequency, 1]);
    add.source(o);
  });
  follow(params, midi, to, t0, dur);
  VOWELS.o.forEach(([hz, level, Q], i) => {
    const band = filter(c, 'bandpass', hz, Q);
    const [hzA, levelA] = VOWELS.a[i];
    const g = gain(c, level * 3.4);
    const turn = Math.min(3.2, dur * 0.45);
    band.frequency.setValueAtTime(hz, t0);
    band.frequency.linearRampToValueAtTime(hz + (hzA - hz) * (deep ? 0.35 : 0.8), t0 + turn);
    band.frequency.linearRampToValueAtTime(hz, t0 + Math.max(turn + 0.1, dur));
    g.gain.setValueAtTime(level * 3.4, t0);
    g.gain.linearRampToValueAtTime((level + (levelA - level) * 0.7) * 3.4, t0 + turn);
    throat.connect(band).connect(g).connect(env);
    add.node(band, g);
  });
  // La poitrine : un peu du son direct, adouci.
  const chest = filter(c, 'lowpass', deep ? 420 : 560, 0.6);
  const cg = gain(c, 0.5);
  throat.connect(chest).connect(cg).connect(env);
  add.node(throat, chest, cg);
  // Très grave : la bouche fait briller une seule harmonique, la douzième, et l'on entend une petite note au-dessus.
  if (deep && !Array.isArray(to)) {
    const bright = filter(c, 'bandpass', f * 12, 34);
    const bg = gain(c, 0);
    bg.gain.setValueAtTime(0, t0 + Math.min(0.5, dur * 0.2));
    bg.gain.linearRampToValueAtTime(17, t0 + Math.min(2.2, dur * 0.5));
    throat.connect(bright).connect(bg).connect(env);
    add.node(bright, bg);
  }
  return params;
}
const CHANT = 0.115;
/** Le chant grave des monastères, d'un seul souffle. Ce sont des sons, jamais des paroles. */
function tibetChant(midi, { dur = 2, vel = 0.75, to = null, ...opts } = {}) {
  dur = Math.max(midi < 46 ? 2.4 : 0.3, dur); // très grave : le temps que la petite note se montre
  return voice(opts, dur + 0.6, (c, t0, env, add) => {
    const amp = vel * CHANT * (midi < 46 ? 1.25 : midi < 64 ? 1.35 : 1);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + Math.min(0.16, dur * 0.2));
    env.gain.setTargetAtTime(0, t0 + dur, 0.11);
    chantTone(c, t0, env, add, { midi, to, dur });
  });
}
/** La voix qui suit le doigt. @returns {{ sing:(midi:number) => void, stop:(fade?:number) => void }} */
function liveVoice(midi) {
  let live = null;
  voice({ quiet: true }, 90, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(CHANT, t0 + 0.09);
    const params = chantTone(c, t0, env, add, { midi: Math.max(46, midi), dur: 80 });
    const sing = (m) => { for (const [p, k] of params) p.setTargetAtTime(freqOfMidi(m) * k, c.currentTime, 0.035); };
    sing(midi);
    live = { sing, stop: (fade = 0.1) => { env.gain.cancelScheduledValues(c.currentTime); env.gain.setTargetAtTime(0, c.currentTime, fade); } };
  });
  return live;
}

/** Une percussion faite de sinus qui s'éteignent chacun à leur vitesse, et d'un souffle de bruit. */
function struck(opts, { seconds, partials, hiss }) {
  return voice(opts, seconds, (c, t0, env, add) => {
    env.gain.value = 1;
    env.gain.setValueAtTime(1, t0);
    for (const [hz, level, ring, fall = 1, rise = 0.003] of partials) {
      const o = osc(c, 'sine', hz * fall);
      if (fall !== 1) { o.frequency.setValueAtTime(hz * fall, t0); o.frequency.exponentialRampToValueAtTime(hz, t0 + 0.07); }
      const g = gain(c, 0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(level, t0 + rise);
      g.gain.setTargetAtTime(0, t0 + rise, ring / 6.9);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    }
    for (const [type, hz, Q, level, ring, late = 0] of hiss || []) {
      const s = noise(c);
      const b = filter(c, type, hz, Q);
      const g = gain(c, 0);
      g.gain.setValueAtTime(0.0001, t0 + late);
      g.gain.linearRampToValueAtTime(level, t0 + late + 0.004);
      g.gain.setTargetAtTime(0, t0 + late + 0.004, ring / 6.9);
      s.connect(b).connect(g).connect(env);
      add.source(s);
      add.node(b, g);
    }
  });
}
/** Rolmo : deux grandes cymbales au large bombé. Accent : elles se rencontrent et chantent ; léger : elles se frôlent. */
function rolmo(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const strong = midi < 50;
  const k = vel * (strong ? 0.08 : 0.078);
  const ring = strong ? 1.7 : 0.4;
  return struck(opts, {
    seconds: ring + 0.15,
    partials: [[431, 1, 1], [587, 0.9, 0.9], [911, 0.8, 0.8], [1370, 0.7, 0.7], [2113, 0.55, 0.55], [3290, 0.35, 0.4]].map(([hz, a, r]) => [hz * (strong ? 1 : 1.18), a * k, ring * r]),
    hiss: [['bandpass', 5200, 0.6, k * 5, ring * 0.5], ['bandpass', 2600, 0.8, k * 3, ring * 0.3]],
  });
}
const TING = 2349.3; // Ré, tout en haut
/** Les partiels d'une tingsha qui sonne `seconds` secondes : deux petites cymbales presque pareilles, le son ondule. */
const tingPartials = (amp, seconds) => [[TING, amp, seconds], [TING * 1.0016, amp * 0.72, seconds * 0.96], [TING * 2.74, amp * 0.2, seconds * 0.3], [TING * 0.5, amp * 0.1, seconds * 0.5]];
/** Tingsha : deux petites cymbales épaisses reliées par une lanière. Accent : le son dure très longtemps. */
function tingsha(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const seconds = midi < 50 ? 6 : 2.2;
  return struck(opts, { seconds, partials: tingPartials(vel * 0.13, seconds), hiss: [['highpass', 6000, 0.7, vel * 0.05, 0.05]] });
}
/** Grand tambour des monastères, à deux peaux. */
function tibetTambour(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const strong = midi < 50;
  const k = vel * (strong ? 0.5 : 0.26);
  return struck(opts, {
    seconds: strong ? 0.95 : 0.5,
    partials: [[82, k, strong ? 0.8 : 0.4, 1.5], [168, k * 0.5, 0.42, 1.25], [251, k * 0.26, 0.26, 1.1]],
    hiss: [['lowpass', 900, 0.6, k * 0.7, 0.07]],
  });
}
/** Le chantier du toit. Accent : le bâton et sa pierre plate tombent sur la terre ; léger : la semelle qui danse. */
function tibetDame(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  if (midi < 50) {
    const k = vel * 0.52;
    return struck(opts, { seconds: 0.42, partials: [[104, k, 0.3, 1.8], [196, k * 0.55, 0.17, 1.4], [335, k * 0.22, 0.08]], hiss: [['lowpass', 1100, 0.7, k * 0.95, 0.09]] });
  }
  const k = vel * 0.52;
  return struck(opts, { seconds: 0.2, partials: [[330, k * 0.6, 0.07, 1.35], [610, k * 0.26, 0.04]], hiss: [['bandpass', 1900, 0.9, k * 1.25, 0.07], ['bandpass', 1300, 1, k * 0.6, 0.06, 0.035]] });
}
/** Une grosse cloche de bronze, dans la cour. */
function tibetCloche(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const f = freqOfMidi(midi < 50 ? 57 : 69);
  const k = vel * 0.2;
  const s = midi < 50 ? 6 : 2;
  return struck(opts, { seconds: s, partials: [[f, k, s], [f * 1.003, k * 0.5, s], [f * 2, k * 0.75, s * 0.62], [f * 2.41, k * 0.42, s * 0.42], [f * 3.01, k * 0.34, s * 0.34], [f * 4.52, k * 0.16, s * 0.2]], hiss: [['bandpass', 1800, 0.8, k * 0.5, 0.05]] });
}
// Les petits bruits qui se cachent derrière un son.
const tibetGoutte = (midi, { vel = 0.75, dur, to, ...opts } = {}) => struck(opts, { seconds: 0.5, partials: [[1240, vel * 0.26, 0.24, 0.52], [1240 * 1.5, vel * 0.05, 0.12, 0.6]] });
function tibetOiseau(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  return voice(opts, 0.9, (c, t0, env, add) => {
    env.gain.setValueAtTime(1, t0);
    const o = osc(c, 'sine', 2700);
    const g = gain(c, 0);
    [[0, 2700, 3500, 0.1], [0.17, 3300, 2500, 0.12], [0.4, 2700, 3500, 0.1], [0.57, 3300, 2500, 0.16]].forEach(([at, a, b, len]) => {
      o.frequency.setValueAtTime(a, t0 + at);
      o.frequency.exponentialRampToValueAtTime(b, t0 + at + len);
      g.gain.setValueAtTime(0.0001, t0 + at);
      g.gain.linearRampToValueAtTime(vel * 0.15, t0 + at + len * 0.3);
      g.gain.linearRampToValueAtTime(0.0001, t0 + at + len);
    });
    o.connect(g).connect(env);
    add.source(o);
    add.node(g);
  });
}
/** Trois pas dans la neige. */
const tibetNeige = (midi, { vel = 0.75, dur, to, ...opts } = {}) => struck(opts, {
  seconds: 1.35, partials: [[90, 0.0001, 0.1]],
  hiss: [0, 0.46, 0.92].flatMap((t) => [['bandpass', 1500, 0.8, vel * 0.42, 0.16, t], ['bandpass', 3100, 1, vel * 0.26, 0.12, t + 0.05], ['bandpass', 900, 0.8, vel * 0.3, 0.14, t + 0.1]]),
});
/** La cloche de bois et de fer au cou d'un yak. */
function tibetYak(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const clonk = (delay, k, amp) => struck({ ...opts, delay: (opts.delay || 0) + delay }, { seconds: 0.5, partials: [[466 * k, vel * 0.24 * amp, 0.34], [1130 * k, vel * 0.12 * amp, 0.2], [1790 * k, vel * 0.06 * amp, 0.12]] });
  clonk(0.34, 1.06, 0.7);
  clonk(0.72, 1, 0.9);
  return clonk(0, 1, 1);
}
/** Quelqu'un respire, tout doucement : un grand souffle qui entre, un autre qui sort. */
function tibetSouffle(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  return voice(opts, 2.7, (c, t0, env, add) => {
    env.gain.setValueAtTime(1, t0);
    const air = noise(c);
    const band = filter(c, 'bandpass', 700, 1.1);
    const g = gain(c, 0);
    band.frequency.setValueAtTime(560, t0);
    band.frequency.linearRampToValueAtTime(1150, t0 + 1);
    band.frequency.linearRampToValueAtTime(420, t0 + 2.5);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vel * 0.42, t0 + 0.75);
    g.gain.linearRampToValueAtTime(vel * 0.03, t0 + 1.12);
    g.gain.linearRampToValueAtTime(vel * 0.5, t0 + 1.55);
    g.gain.linearRampToValueAtTime(0.0001, t0 + 2.65);
    air.connect(band).connect(g).connect(env);
    add.source(air);
    add.node(band, g);
  });
}

// ---------- Dessins partagés avec l'histoire ----------
const flip = (inner) => `<g transform="translate(120 0) scale(-1 1)">${inner}</g>`;
/** Une trompe de `length` unités, posée à l'horizontale : l'embouchure en (0, 0), le pavillon à droite. Trois tubes qui s'emboîtent. */
export const trumpet = (length = 200, k = 1) => {
  const [a, b, c] = [length * 0.34, length * 0.66, length * 0.9];
  const ring = (x, r) => `<path d="M${x - 3 * k} ${-r}H${x + 3 * k}V${r}H${x - 3 * k}Z" fill="#fff3cf" stroke="#8a5a1c" stroke-width="${1.2 * k}"/>`;
  return `<g stroke="#8a4a22" stroke-width="${1.6 * k}" stroke-linejoin="round"><path d="M0 ${-1.8 * k}L${a} ${-3.2 * k}V${3.2 * k}L0 ${1.8 * k}Z" fill="#e0a13c"/><path d="M${a} ${-4 * k}L${b} ${-5.6 * k}V${5.6 * k}L${a} ${4 * k}Z" fill="#cf7a40"/><path d="M${b} ${-6.6 * k}L${c} ${-8.6 * k}Q${length - 4 * k} ${-11 * k} ${length} ${-19 * k}Q${length + 5 * k} 0 ${length} ${19 * k}Q${length - 4 * k} ${11 * k} ${c} ${8.6 * k}L${b} ${6.6 * k}Z" fill="#e0a13c"/><ellipse cx="${length}" cy="0" rx="${4.5 * k}" ry="${19 * k}" fill="#7a3f1e"/><path d="M${-4 * k} ${-4.4 * k}Q${2 * k} 0 ${-4 * k} ${4.4 * k}Q${-7 * k} 0 ${-4 * k} ${-4.4 * k}Z" fill="#fff3cf"/></g><path d="M${a * 0.1} ${-0.6 * k}L${a * 0.9} ${-1.4 * k}M${a * 1.1} ${-2 * k}L${b * 0.96} ${-2.8 * k}M${b * 1.05} ${-3.4 * k}L${c} ${-4.6 * k}" stroke="#fff" stroke-width="${1.4 * k}" stroke-linecap="round" opacity=".6"/>${ring(a, 5 * k)}${ring(b, 7.6 * k)}${ring(c, 9.8 * k)}`;
};
const HORN_L = '<path d="M36 40Q12 40 4 24Q-1 12 6 3Q8 16 20 21Q34 26 46 33Z" fill="#f3e6cb" stroke="#8d7552" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 18Q4 13 5 8" fill="none" stroke="#6d5a42" stroke-width="3" stroke-linecap="round"/>';
const YAK_EAR = '<path d="M27 47Q6 44 1 54Q10 66 28 60Z" fill="#6a4638" stroke="#452a20" stroke-width="2.2" stroke-linejoin="round"/><path d="M22 51Q10 50 6 54Q13 60 23 57Z" fill="#d99a8c"/>';
/** Tashi, le petit yak : des cornes, une frange, et une jupe de laine jusqu'aux pieds. */
export const TASHI = {
  name: 'Tashi', body: '#7d5646',
  back: `<path d="M96 88Q118 86 119 104Q121 116 110 118Q99 116 103 104Q104 97 94 98Z" fill="#5d3d31" stroke="#452a20" stroke-width="2" stroke-linejoin="round"/>${HORN_L}${flip(HORN_L)}${YAK_EAR}${flip(YAK_EAR)}`,
  extra: '<path d="M15 84Q14 100 18 112L25 105L30 114L38 106L45 115L52 107L60 116L68 107L75 115L82 106L90 114L95 105L102 112Q106 100 105 84Q92 101 60 101Q28 101 15 84Z" fill="#5d3d31" stroke="#452a20" stroke-width="2" stroke-linejoin="round"/><path d="M28 98V105M40 101V108M52 102V109M68 102V109M80 101V108M92 98V105" stroke="#8a6251" stroke-width="2" stroke-linecap="round"/><ellipse cx="60" cy="84" rx="21" ry="12.5" fill="#e9cdbb" stroke="#452a20" stroke-width="1.6"/>',
  front: '<path d="M51 77.5q2.5 -2.6 4.6 0M64.4 77.5q2.2 -2.6 4.6 0" fill="none" stroke="#6b4436" stroke-width="2.6" stroke-linecap="round"/><path d="M27 58Q30 26 60 25Q90 26 93 58L86 53L82 62L75 54L69 64L61 55L53 64L46 54L39 62L34 53Z" fill="#5d3d31" stroke="#452a20" stroke-width="2.2" stroke-linejoin="round"/><path d="M44 34Q40 43 39 52M56 31Q53 43 53 54M69 32Q71 43 70 54M80 38Q83 46 82 52" fill="none" stroke="#8a6251" stroke-width="2" stroke-linecap="round"/>',
};
/** Deux petites cymbales épaisses, reliées par une lanière qui passe en (0, 0). */
export const TINGSHA = '<path d="M-24 28Q-22 6 0 0Q22 6 24 28" fill="none" stroke="#9b3f52" stroke-width="4" stroke-linecap="round"/><g stroke="#8a5a1c" stroke-width="2"><g transform="rotate(12 -24 34)"><ellipse cx="-24" cy="38" rx="19" ry="8.5" fill="#e5a73b"/><path d="M-34 34Q-33 24 -24 24Q-15 24 -14 34Q-24 38 -34 34Z" fill="#ffd77a"/><path d="M-39 39Q-24 46 -9 39" fill="none" stroke="#fff0bd" stroke-width="2.4" stroke-linecap="round"/></g><g transform="rotate(-12 24 34)"><ellipse cx="24" cy="38" rx="19" ry="8.5" fill="#e5a73b"/><path d="M14 34Q15 24 24 24Q33 24 34 34Q24 38 14 34Z" fill="#ffd77a"/><path d="M9 39Q24 46 39 39" fill="none" stroke="#fff0bd" stroke-width="2.4" stroke-linecap="round"/></g></g>';
/** Le nuage : tout rond, tout doux. face : les yeux fermés, il écoute. */
export const cloud = (x, y, s = 1, { face = '', o = 1, c = '#fff', shade = '#d9e2f0' } = {}) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-78 24Q-100 22 -98 2Q-96 -16 -76 -16Q-72 -40 -46 -38Q-34 -60 -6 -56Q20 -62 32 -40Q56 -46 66 -24Q92 -26 96 -2Q98 20 78 24Q40 34 0 31Q-44 34 -78 24Z" fill="${shade}"/><path d="M-76 17Q-94 16 -92 0Q-90 -13 -72 -12Q-68 -34 -44 -32Q-32 -53 -6 -49Q18 -55 29 -34Q52 -40 61 -19Q86 -21 90 -2Q90 14 74 17Q40 25 0 22Q-44 25 -76 17Z" fill="${c}"/>${face ? `<g fill="none" stroke="#6b7590" stroke-width="3.4" stroke-linecap="round"><path d="M-30 -9Q-22 -1 -14 -9M14 -9Q22 -1 30 -9"/><path d="${face === 'sourit' ? 'M-8 2Q0 10 8 2' : 'M-5 4Q0 7 5 4'}"/></g><ellipse cx="-36" cy="2" rx="7" ry="4" fill="#ffb3c4" opacity=".7"/><ellipse cx="36" cy="2" rx="7" ry="4" fill="#ffb3c4" opacity=".7"/>` : ''}</g>`;
/** Le bâton du chantier : un long manche au milieu d'une pierre plate. Base en (0, 0). */
export const rammer = (x, y, s = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path d="M-2.6 -4V-74H2.6V-4Z" fill="#c98d4e" stroke="#7a4a22" stroke-width="1.8" stroke-linejoin="round"/><path d="M-2.6 -58H2.6M-2.6 -63H2.6" stroke="#9b3f52" stroke-width="3"/><path d="M-15 0Q-17 -9 -10 -10H10Q17 -9 15 0Q0 4 -15 0Z" fill="#aeb4c4" stroke="#646b80" stroke-width="2" stroke-linejoin="round"/><path d="M-9 -6.5H4" stroke="#e6e9f1" stroke-width="2" stroke-linecap="round"/></g>`;

const quietly = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
/** Relâcher une touche : le moteur ne signale que l'appui. */
function keyUps(api, fn) {
  const up = (e) => fn(e);
  window.addEventListener('keyup', up);
  api.onCleanup(() => window.removeEventListener('keyup', up));
}
/** Une boucle d'images, arrêtée quand on quitte le défi. */
function frames(api, draw) {
  let raf = 0;
  const run = (t) => { raf = requestAnimationFrame(run); draw(t); };
  raf = requestAnimationFrame(run);
  const stop = () => cancelAnimationFrame(raf);
  api.onCleanup(stop);
  return stop;
}

// ---------- Défi : le souffle en relais ----------
const RELAY = { w: 640, h: 246, now: 236, speed: 58, tashi: 62, me: 138, all: 214 };
const BREATH = 38; // la note des deux trompes : Ré, très grave
function relayScene(who, foggy) {
  const { w, h: hh, now, tashi, me, all } = RELAY;
  const face = creatureSVG(who, { size: 88 }).replace('<svg ', '<svg x="4" y="14" ');
  return `<svg viewBox="0 0 ${w} ${hh}" aria-hidden="true"><defs><clipPath id="tibetPasse"><rect x="0" y="0" width="${now}" height="${hh}"/></clipPath><linearGradient id="tibetFutur" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff" stop-opacity=".97"/></linearGradient></defs>
    <rect width="${w}" height="${hh}" rx="18" fill="#e4eefb"/><path d="M0 120L70 62L128 110L214 40L300 116L380 66L470 124L560 52L640 112V${hh}H0Z" fill="#cfdcf3"/><path d="M214 40L190 62L206 66L216 58L230 68L240 63Z" fill="#fff"/><path d="M560 52L538 70L552 74L562 66L574 74L584 70Z" fill="#fff"/>
    <rect x="96" y="${tashi - 19}" width="544" height="38" fill="#fff" opacity=".72"/><rect x="96" y="${me - 19}" width="544" height="38" fill="#fff" opacity=".72"/><rect x="0" y="${all - 13}" width="${now}" height="26" fill="#fff" opacity=".9"/>
    <g class="tibet-file"></g>${foggy ? `<rect x="${now + 2}" y="${tashi - 26}" width="${w - now}" height="52" fill="url(#tibetFutur)"/>${cloud(430, tashi, 0.52)}${cloud(560, tashi + 4, 0.42)}` : ''}
    <g clip-path="url(#tibetPasse)"><g class="tibet-somme"></g></g>
    <path d="M${now} 30V${all + 18}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><circle cx="${now}" cy="28" r="6" fill="${INK}"/>
    ${face}<g transform="translate(18 ${me}) scale(.86)">${trumpet(80, 0.95)}</g><g font-family="inherit" font-weight="800" font-size="21" fill="${INK}"><text x="${now + 10}" y="${all + 7}">◀ le son des deux trompes</text></g></svg>`;
}
/**
 * Tashi tient une très longue note, puis reprend son souffle. L'enfant souffle à son tour, avant la fin de la note et
 * jusqu'à son retour : ainsi, le son ne s'arrête jamais.
 * spec.levels[level] : { goal, hold, rest (secondes, [de, à]), air (souffle de l'enfant), room (silence permis), fog }
 */
function tibetRelais(api, spec, level) {
  const { goal, hold, rest, air: lungs, room, fog } = spec.levels[level];
  const { now: nowX, speed, tashi, me, all } = RELAY;
  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' }, fr(spec.ready));
  const stage = h('div', { class: 'tibet-relais', html: relayScene(TASHI, fog) });
  const file = stage.querySelector('.tibet-file');
  const sum = stage.querySelector('.tibet-somme');
  const face = stage.querySelector('.creature');
  const button = h('button', { class: 'tibet-trompe', type: 'button', 'aria-label': 'Souffler : garde appuyé' }, h('span', { class: 'tibet-air', 'aria-hidden': 'true' }), h('span', { class: 'tibet-trompe-art', html: `<svg viewBox="-12 -26 124 52" aria-hidden="true">${trumpet(100, 1.15)}</svg>` }), h('strong', {}, 'Garde appuyé pour souffler'));
  const plan = breathPlan(60, { hold, rest });
  const breaths = []; // les souffles de l'enfant : { from, to }
  let next = 0; // prochaine note de Tashi à programmer
  let gap = 0; // prochaine respiration à juger
  let won = 0;
  let missed = 0;
  let air = 1;
  let mine = null; // { from, stop }
  let begin = 0;
  let last = 0;
  let over = false;
  const clock = () => getCtx().currentTime - begin;

  const NS = 'http://www.w3.org/2000/svg';
  function bar(parent, y, height, color) {
    const r = document.createElementNS(NS, 'rect');
    for (const [k, v] of Object.entries({ y: y - height / 2, height, rx: height / 2, fill: color })) r.setAttribute(k, v);
    parent.append(r);
    return (from, to) => { r.setAttribute('x', nowX + from * speed); r.setAttribute('width', Math.max(1, (to - from) * speed)); };
  }
  const label = (from, to) => {
    const t = document.createElementNS(NS, 'text');
    for (const [k, v] of Object.entries({ x: nowX + ((from + to) / 2) * speed, y: tashi + 6, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#8a6fae' })) t.setAttribute(k, v);
    t.textContent = 'pfff';
    file.append(t);
  };
  plan.slice(0, 30).forEach((p, i) => {
    bar(file, tashi, 26, '#c9824a')(p.from, p.to);
    bar(sum, all, 20, '#f0b03f')(p.from, p.to);
    label(p.to, plan[i + 1].from);
  });

  function blow() {
    if (mine || over || !begin || air < 0.12) return;
    const from = clock();
    mine = { from, stop: liveHorn(BREATH, lungs + 1), draw: [bar(file, me, 26, '#3f9fb8'), bar(sum, all, 20, '#f0b03f')] };
    button.classList.add('tibet-souffle');
  }
  function breathe(fade) {
    if (!mine) return;
    mine.stop(fade);
    breaths.push({ from: mine.from, to: clock() });
    mine = null;
    button.classList.remove('tibet-souffle');
  }
  const covering = () => [...breaths, ...(mine ? [{ from: mine.from, to: clock() }] : [])];
  /** La respiration de Tashi est passée : y a-t-il eu un trou ? */
  function judge() {
    const [a, b] = [plan[gap].to, plan[gap + 1].from];
    const hole = longestHole(a, b, covering());
    gap++;
    if (hole <= room) {
      won++;
      missed = 0;
      api.progress(won, goal);
      status.textContent = fr(won >= goal ? 'Un seul son, du début à la fin !' : spec.praise[won % spec.praise.length]);
      if (won >= goal) finish();
      return;
    }
    missed++;
    const tried = covering().some((s) => s.to > a - 1.2 && s.from < b);
    const late = covering().some((s) => s.from > a + 0.1 && s.from < b);
    status.textContent = fr(!tried ? 'Un trou ! Quand Tashi respire, c’est à toi de souffler.' : late ? 'Presque ! Commence un peu avant que Tashi s’arrête.' : 'Presque ! Tiens ta note jusqu’à ce que Tashi revienne.');
    // La trompe continue : on ne coupe pas la musique, on donne seulement un conseil.
    if (missed === 1 || missed % 3 === 0) api.bad(missed > 1 ? spec.help : spec.hint);
  }
  function finish() {
    over = true;
    api.good(spec.finish);
    api.later(() => breathe(0.5), 900);
    api.later(() => { stopFrames(); stopMusic(); api.done(); }, 2600);
  }
  function draw() {
    if (!begin) return;
    const t = clock();
    const dt = Math.min(0.1, t - last);
    // La page était cachée : on reprend au calme, après la prochaine note.
    if (t - last > 1) { breathe(0.05); while (gap < plan.length - 2 && plan[gap + 1].from < t) gap++; }
    last = t;
    while (!over && next < plan.length - 1 && plan[next].from < t + 0.8) {
      const p = plan[next++];
      if (p.to > t) playInstrument('dungchen', BREATH, { delay: Math.max(0, p.from - t), dur: p.to - Math.max(p.from, t), vel: 0.75, quiet: true });
    }
    air = Math.max(0, Math.min(1, air + (mine ? -dt / lungs : dt / 1.1)));
    if (mine && air <= 0) { breathe(0.3); status.textContent = fr('Plus d’air ! Relâche, respire… et recommence.'); }
    button.style.setProperty('--air', `${Math.round(air * 100)}%`);
    button.classList.toggle('tibet-vide', !mine && air < 0.12);
    if (mine) mine.draw.forEach((d) => d(mine.from, t));
    for (const g of [file, sum]) g.setAttribute('transform', `translate(${(-t * speed).toFixed(1)} 0)`);
    const playing = plan.some((p) => t >= p.from && t < p.to);
    face?.classList.toggle('tibet-joues', playing);
    // Un petit signe quand Tashi arrive au bout de son souffle.
    const soon = plan[gap] && plan[gap].to - t;
    button.classList.toggle('tibet-bientot', !over && !mine && soon < 1.1 && soon > -0.2);
    if (!over && plan[gap + 1] && t > plan[gap + 1].from + 0.12) judge();
  }

  button.addEventListener('pointerdown', (e) => { e.preventDefault(); try { button.setPointerCapture(e.pointerId); } catch { /* pointeur simulé */ } blow(); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, () => breathe());
  button.addEventListener('contextmenu', (e) => e.preventDefault());
  let held = null;
  rhythmKeys(api.key, (e) => { held = e.code; blow(); });
  keyUps(api, (e) => { if (e.code === held) { held = null; breathe(); } });
  const leave = () => { held = null; breathe(); };
  window.addEventListener('blur', leave);
  api.onCleanup(() => { window.removeEventListener('blur', leave); breathe(0.05); });
  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, status, stage, button, keyHint('Au clavier : garde la barre d’espace appuyée pour souffler, et relâche pour respirer')),
    h('div', { class: 'ex-tools' }));
  api.progress(0, goal);
  const stopFrames = frames(api, draw);
  api.later(() => { begin = getCtx().currentTime + 0.4; last = clock(); status.textContent = fr(spec.go); }, 1500);
}

// ---------- Défi : les courbes de chant ----------
const PAPER = { w: 640, h: 250, left: 56, right: 600, low: 214, step: 12.4 };
const px = (x) => PAPER.left + x * (PAPER.right - PAPER.left);
const py = (s) => PAPER.low - s * PAPER.step;
/** Le trait d'une courbe entre deux places. */
export const curvePath = (points, from = 0, to = 1, X = px, Y = py) => Array.from({ length: 61 }, (_, i) => { const x = from + ((to - from) * i) / 60; return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(curveAt(points, x)).toFixed(1)}`; }).join('');
const smallCurve = (id) => `<svg viewBox="0 0 150 92" aria-hidden="true"><path d="${curvePath(CURVES[id].points, 0, 1, (x) => 12 + x * 126, (s) => 82 - s * 5)}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const parchment = () => `<svg viewBox="0 0 ${PAPER.w} ${PAPER.h}" aria-hidden="true">
  <path d="M22 16Q180 8 320 15T618 14Q630 70 621 126T618 236Q470 244 320 236T22 237Q12 180 20 126T22 16Z" fill="#fdf1d6" stroke="#cf9f5f" stroke-width="3" stroke-linejoin="round"/>
  <g stroke="#ecd6a8" stroke-width="2" stroke-dasharray="2 12" stroke-linecap="round">${[1, 5, 9, 13].map((s) => `<path d="M48 ${py(s)}H604"/>`).join('')}</g>
  <g class="tibet-lignes" fill="none" stroke-linecap="round" stroke-linejoin="round"></g><g class="tibet-croque"></g>
  <path class="tibet-trace" d="" fill="none" stroke="#2f9fb0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <g class="tibet-perle" visibility="hidden"><circle class="tibet-halo" r="25" fill="#ffd45e" opacity=".5"/><circle r="13" fill="#f0a02e" stroke="#9a5a14" stroke-width="3"/><circle cx="-4" cy="-4" r="3.6" fill="#fff6d8"/></g></svg>`;
/** Le bout de la page que Pema a grignoté : des dents tout autour. */
const nibbled = (cut) => {
  const x = px(cut) + 14;
  return `<path d="M${PAPER.w} 0H${x + 24}q-22 12 -4 26q-26 6 -10 28q-24 8 -6 30q-24 10 -4 30q-22 10 -4 30q-24 8 -2 28q-20 12 0 30q-12 8 4 24q-6 10 6 24H${PAPER.w}Z" fill="#dfeaf8"/><path d="M${x + 24} 0q-22 12 -4 26q-26 6 -10 28q-24 8 -6 30q-24 10 -4 30q-22 10 -4 30q-24 8 -2 28q-20 12 0 30q-12 8 4 24q-6 10 6 24" fill="none" stroke="#cf9f5f" stroke-width="3"/><g fill="#eadfae" stroke="#cf9f5f" stroke-width="1.4"><circle cx="${x + 46}" cy="232" r="4"/><circle cx="${x + 78}" cy="238" r="3"/><circle cx="${x + 62}" cy="222" r="2.4"/></g>`;
};
/**
 * La voix glisse, et son dessin aussi. Trois jeux : suivre la courbe (follow), reconnaître une courbe à l'oreille (pick),
 * ou dessiner de mémoire la fin que Pema a grignotée (finish). La voix suit la hauteur du doigt.
 * spec.levels[level] : { games:[…], curves:[…], near (écart permis), apart (écart entre deux courbes à comparer), room, cut }
 */
function tibetCourbe(api, spec, level) {
  const { games, curves, near, apart, room, cut } = spec.levels[level];
  const bag = shuffle([...curves]);
  let round = 0;
  let id = '';
  let bad = 0;
  let mode = '';
  let bead = { x: 0, s: 0 };
  let hand = null; // là où est le doigt : { x, s }
  let arrows = new Set();
  let live = null;
  let trace = [];
  let ready = false;
  let lost = 0;
  let seen = 0;
  let model = 0; // instant de départ du modèle, pour faire avancer la perle
  const LONG = 4.6;

  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const paper = h('div', { class: 'tibet-page', html: parchment() });
  const svg = paper.querySelector('svg');
  const lines = paper.querySelector('.tibet-lignes');
  const eaten = paper.querySelector('.tibet-croque');
  const ink = paper.querySelector('.tibet-trace');
  const pearl = paper.querySelector('.tibet-perle');
  const cards = h('div', { class: 'ex-answers wide tibet-choix' });
  const listenBtn = h('button', { class: 'btn ghost', type: 'button', onclick: () => listen() }, '🔁 Écouter la courbe');
  const hint = keyHint('Au clavier : les flèches. À droite, la perle avance ; en haut et en bas, la voix monte et descend');
  const points = () => CURVES[id].points;
  const line = (d, attrs) => `<path d="${d}" ${attrs}/>`;
  const place = (x, s) => { pearl.setAttribute('visibility', 'visible'); pearl.setAttribute('transform', `translate(${px(x).toFixed(1)} ${py(s).toFixed(1)})`); };
  const hush = () => { live?.stop(); live = null; };
  const known = () => (mode === 'finish' && bad < 2 ? cut : 1);

  function drawLine() {
    const p = points();
    lines.innerHTML = mode === 'pick' ? '' : line(curvePath(p, 0, mode === 'finish' ? cut : 1), 'stroke="#e6b98a" stroke-width="17"') + line(curvePath(p, 0, mode === 'finish' ? cut : 1), 'stroke="#9b3f52" stroke-width="5"')
      + (mode === 'finish' && bad > 1 ? line(curvePath(p, cut, 1), 'stroke="#9b3f52" stroke-width="5" stroke-dasharray="1 13" opacity=".75"') : '');
    eaten.innerHTML = mode === 'finish' ? nibbled(cut) : '';
  }
  function listen(then) {
    hush();
    stopMusic();
    ready = false;
    hand = null;
    model = getCtx().currentTime + 0.15;
    playInstrument('tibetChant', sung(id)[0].midi, { delay: 0.12, dur: LONG, vel: 0.8, to: sung(id)[0].to });
    clearTimeout(seen);
    if (mode !== 'pick') status.textContent = fr(mode === 'finish' ? 'Écoute bien la fin : elle n’est plus dessinée.' : 'Écoute, et regarde la perle…');
    seen = api.later(() => {
      model = 0;
      pearl.setAttribute('visibility', 'hidden');
      if (mode === 'pick') return;
      ready = true;
      place(bead.x, curveAt(points(), bead.x));
      status.textContent = fr(mode === 'finish' ? 'À toi ! Suis la ligne, puis dessine la fin de mémoire.' : 'À toi ! Emmène la perle le long de la courbe.');
      then?.();
    }, (LONG + 0.3) * 1000);
  }
  function start() {
    mode = games[round];
    id = bag[round % bag.length];
    bad = 0;
    again();
    paper.classList.toggle('tibet-ecoute', mode === 'pick');
    hint.hidden = mode === 'pick';
    listenBtn.textContent = mode === 'pick' ? '🔁 Réécouter' : '🔁 Écouter la courbe';
    cards.replaceChildren();
    drawLine();
    if (mode === 'pick') choices();
    listen();
  }
  function again() {
    bead = { x: 0, s: curveAt(points(), 0) };
    trace = [];
    lost = 0;
    ink.setAttribute('d', '');
    pearl.setAttribute('visibility', 'hidden');
  }

  function choices() {
    status.textContent = fr('Ferme les yeux si tu veux… Quelle courbe as-tu entendue ?');
    const others = shuffle(Object.keys(CURVES).filter((k) => k !== id)).sort((a, b) => (curveGap(id, a) < apart) - (curveGap(id, b) < apart));
    const picked = [];
    for (const k of others) if (picked.length < (level ? 3 : 2) && picked.every((q) => curveGap(k, q) >= apart * 0.8)) picked.push(k);
    let solved = false;
    cards.replaceChildren(...shuffle([id, ...picked]).map((k, i) => {
      const b = h('button', { class: 'answer', type: 'button', style: '--c:#c0627a', 'data-courbe': k, 'aria-label': CURVES[k].name },
        h('span', { class: 'kbd', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'tibet-mini', html: smallCurve(k) }), h('span', { class: 'answer-sub' }, fr(CURVES[k].name)));
      b.addEventListener('click', () => {
        if (solved) return;
        if (k === id) { solved = true; b.classList.add('good'); win(); return; }
        b.classList.add('bad');
        b.disabled = true;
        api.bad(spec.pickHint);
        api.later(() => { if (!solved) listen(); }, 900);
      });
      return b;
    }));
  }
  function win() {
    ready = false;
    hush();
    round++;
    api.progress(round, games.length);
    status.textContent = fr(`« ${CURVES[id].name} » ✨`);
    api.good();
    if (mode === 'finish') { eaten.innerHTML = ''; lines.innerHTML = line(curvePath(points()), 'stroke="#e6b98a" stroke-width="17"') + line(curvePath(points()), 'stroke="#9b3f52" stroke-width="5"'); }
    api.later(() => (round >= games.length ? api.done() : start()), 2100);
  }
  /** La perle est arrivée au bout. */
  function arrived() {
    if (mode === 'follow') { win(); return; }
    ready = false;
    hush();
    const r = judgeEnd(points(), cut, trace.filter(([x]) => x >= cut - 0.02), room);
    if (r.ok) { win(); return; }
    bad++;
    status.textContent = fr('On réécoute la fin…');
    api.bad(bad > 1 ? spec.finishHelp : r.higher ? 'Joli chemin ! Mais la vraie fin est plus grave. Réécoute-la.' : 'Joli chemin ! Mais la vraie fin est plus aiguë. Réécoute-la.');
    api.later(() => { again(); drawLine(); listen(); }, 1500);
  }

  let last = 0;
  function draw(time) {
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    if (model) {
      const x = Math.max(0, Math.min(1, (getCtx().currentTime - model) / LONG));
      if (mode !== 'pick' && x <= known()) place(x, curveAt(points(), x)); else pearl.setAttribute('visibility', 'hidden');
      return;
    }
    if (!ready) return;
    if (arrows.size) {
      hand ||= { x: bead.x, s: bead.s };
      if (arrows.has('ArrowUp')) hand.s = Math.min(14, hand.s + 11 * dt);
      if (arrows.has('ArrowDown')) hand.s = Math.max(0, hand.s - 11 * dt);
      hand.x = arrows.has('ArrowRight') ? bead.x + 0.03 : bead.x;
    }
    if (!hand) { if (live) hush(); return; }
    if (!live) live = liveVoice(VOICE_LOW + hand.s); else live.sing(VOICE_LOW + hand.s);
    // La perle suit la hauteur du doigt, et avance vers lui sans courir.
    bead.s += (hand.s - bead.s) * Math.min(1, dt * 16);
    const on = bead.x > known() || Math.abs(bead.s - curveAt(points(), bead.x)) < near + (arrows.size ? 0.8 : 0);
    if (hand.x > bead.x && on) bead.x = Math.min(1, hand.x > 0.985 ? 1 : hand.x, bead.x + 0.42 * dt);
    lost = on || hand.x <= bead.x + 0.02 ? 0 : lost + dt;
    if (lost > 1.4) { lost = 0; status.textContent = fr(bead.s > curveAt(points(), bead.x) ? 'La perle t’attend un peu plus bas, sur la ligne.' : 'La perle t’attend un peu plus haut, sur la ligne.'); }
    pearl.classList.toggle('perdue', !on);
    place(bead.x, bead.s);
    if (on && (!trace.length || bead.x - trace.at(-1)[0] > 0.006)) {
      trace.push([bead.x, bead.s]);
      ink.setAttribute('d', trace.map(([x, s], i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(s).toFixed(1)}`).join(''));
    }
    if (bead.x >= 0.997) { hand = null; arrived(); }
  }

  const where = (e) => {
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * PAPER.w;
    const y = ((e.clientY - r.top) / r.height) * PAPER.h;
    return { x: Math.max(0, Math.min(1, (x - PAPER.left) / (PAPER.right - PAPER.left))), s: Math.max(0, Math.min(14, (PAPER.low - y) / PAPER.step)) };
  };
  paper.addEventListener('pointerdown', (e) => { if (!ready) return; e.preventDefault(); try { paper.setPointerCapture(e.pointerId); } catch { /* pointeur simulé */ } hand = where(e); });
  paper.addEventListener('pointermove', (e) => { if (ready && hand && !arrows.size) hand = where(e); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) paper.addEventListener(type, () => { hand = null; });
  for (const k of ['ArrowUp', 'ArrowDown', 'ArrowRight']) api.key(k, () => { if (ready) arrows.add(k); });
  keyUps(api, (e) => { if (arrows.delete(e.key) && !arrows.size) hand = null; });
  const leave = () => { arrows = new Set(); hand = null; };
  window.addEventListener('blur', leave);
  api.onCleanup(() => { window.removeEventListener('blur', leave); hush(); });
  api.key(' ', (e) => { if (!e.repeat) listen(); });
  api.panel.replaceChildren(h('div', { class: 'ex-stage card' }, status, paper, hint), h('div', { class: 'ex-tools' }, listenBtn), cards);
  api.progress(0, games.length);
  frames(api, draw);
  api.later(start, 400);
}

// ---------- Défi : damer le toit ----------
const FOOT = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M22 6H40V30Q41 36 50 39Q56 42 55 49H12Q9 40 14 33Q22 24 22 6Z" fill="#c0504f" stroke="#6b2230" stroke-width="2.6" stroke-linejoin="round"/><path d="M11 49H56V54H11Z" fill="#fff3dc" stroke="#6b2230" stroke-width="2.2" stroke-linejoin="round"/><path d="M22 13H40M22 19H40" stroke="#ffd45e" stroke-width="3.4"/><path d="M33 34Q38 33 41 37" fill="none" stroke="#ffd45e" stroke-width="2.6" stroke-linecap="round"/></svg>';
const RAM = `<svg viewBox="-20 -80 40 86" aria-hidden="true">${rammer(0, 0)}</svg>`;
const MOVES = { dame: { word: 'boum', label: 'Le bâton', art: RAM, color: '#8a6fae' }, pas: { word: 'pas', label: 'Le pied', art: FOOT, color: '#c0504f' } };
/** 'D-p-' → un pas par signe : { kind } ou null (on attend). */
export const arkaSteps = (text) => [...text].map((c) => ({ D: { kind: 'dame' }, p: { kind: 'pas' } })[c] || null);
const crew = (n) => Array.from({ length: n }, (_, i) => `<g class="tibet-ouvrier" style="--k:${i}"><g class="tibet-baton">${rammer(20, 74, 0.8)}</g><path d="M-14 74Q-20 44 -13 32Q-15 14 0 13Q15 14 13 32Q20 44 14 74Z" fill="#c98d4e" stroke="#7a4a22" stroke-width="2"/><path d="M-9 73Q-12 50 0 46Q12 50 9 73Z" fill="#f0cf9a"/><path d="M-15 24Q0 8 15 24L13 17Q0 4 -13 17Z" fill="${['#c0504f', '#3f9fb8', '#e0a13c', '#5fa874', '#8a6fae'][i % 5]}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-5.4" cy="28" r="2.1" fill="${INK}"/><circle cx="5.4" cy="28" r="2.1" fill="${INK}"/><path d="M-2.4 35V40H2.4V35Z" fill="#fff" stroke="#7a4a22" stroke-width="1"/><ellipse cx="0" cy="33" rx="3" ry="2" fill="#5b3524"/><path d="M12 48Q18 52 20 46" fill="none" stroke="#7a4a22" stroke-width="5" stroke-linecap="round"/></g>`).map((g, i) => `<g transform="translate(${50 + i * 62} 0)">${g}</g>`).join('');
/** Le chant du chantier tourne en boucle : le pied et le bâton ont chacun leur son et leur bouton. */
function tibetArka(api, spec, level) {
  const patterns = shuffle([...spec.patterns[level]]).slice(0, spec.draw);
  let round = 0;
  let keyAt = -1000;
  const team = h('div', { class: 'tibet-equipe', html: `<svg viewBox="0 0 350 92" aria-hidden="true"><path d="M0 74H350V92H0Z" fill="#dcb98a"/><path d="M0 74H350" stroke="#a67c4c" stroke-width="3"/><path d="M14 82h16M60 85h22M120 81h14M178 85h26M236 82h14M296 85h22" stroke="#b98f5c" stroke-width="2.6" stroke-linecap="round"/>${crew(5)}</svg>` });
  const move = (kind) => animate(team, `tibet-${kind}`);
  function act(kind) {
    playInstrument('tibetDame', kind === 'dame' ? 45 : 60, { quiet: true, kind: 'sfx', vel: 0.85 });
    animate(buttons[kind], 'tapHit');
    move(kind);
    game.hit(kind);
  }
  const buttons = Object.fromEntries(['dame', 'pas'].map((kind, i) => {
    const m = MOVES[kind];
    const b = h('button', { class: 'answer tibet-geste', type: 'button', style: `--c:${m.color}`, 'data-geste': kind }, h('span', { class: 'kbd', 'aria-hidden': 'true' }, 'FJ'[i]), h('span', { class: 'tibet-geste-art', html: m.art }), h('span', { class: 'answer-label' }, m.label));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (e.button !== 2) act(kind); });
    // Clavier (Entrée) et lecteurs d'écran : un clic sans doigt ni souris.
    b.addEventListener('click', (e) => { if (e.detail === 0 && performance.now() - keyAt > 600) act(kind); });
    return [kind, b];
  }));
  // À la souris, le clic droit joue l'autre son, sans avoir à viser.
  const pair = h('div', { class: 'tibet-gestes' }, buttons.dame, buttons.pas);
  pair.addEventListener('pointerdown', (e) => { if (e.button === 2) act(e.target.closest('[data-geste]')?.dataset.geste === 'pas' ? 'dame' : 'pas'); });
  pair.addEventListener('contextmenu', (e) => e.preventDefault());

  const game = rhythmGame({
    later: api.later, kinds: ['dame', 'pas'], hint: spec.hint, ready: (on) => Object.values(buttons).forEach((b) => b.classList.toggle('pret', on)),
    listenText: ({ name }) => `Écoute, et regarde les marmottes : ${name}`,
    playText: 'À toi ! Le chant tourne, entre dans la danse quand tu veux.',
    cells: ({ steps }) => steps.map((s) => h('div', { class: `tibet-case ${s ? 'plein' : 'tibet-vide'}`, 'data-geste': s?.kind }, h('i', s ? { html: MOVES[s.kind].art } : {}), h('small', {}, s ? MOVES[s.kind].word : '·'))),
    // Le premier groupe chante, puis le second lui répond : un tour chacun.
    guide(i, lap, delay) {
      if (i % 4 === 0) playInstrument('tibetTambour', i ? 60 : 45, { delay, vel: lap.mode === 'example' ? 0.22 : 0.3, quiet: true });
      const answer = lap.n % 2;
      for (const n of spec.song[answer]) if (n.at === i) playInstrument(answer ? 'dranyen' : 'lingbu', n.midi, { delay, dur: n.len * lap.pulse * 0.92, vel: (answer ? 0.42 : 0.26) * (lap.mode === 'example' ? 0.6 : 1), quiet: true });
    },
    model({ kind }, delay, vel) { playInstrument('tibetDame', kind === 'dame' ? 45 : 60, { delay, vel }); if (delay < 1) api.later(() => move(kind), delay * 1000 + 30); },
    advise: (r) => (r.swapped.length && !r.missed.length && !r.extra.length ? 'Quel bon rythme ! Mais le pied et le bâton se sont mélangés.' : null),
    onTrouble: api.bad,
    onWin(errors) {
      round++;
      api.progress(round, patterns.length);
      api.good(undefined, errors);
      api.later(() => (round >= patterns.length ? api.done() : next()), 1600);
    },
  });
  const next = () => game.start({ name: patterns[round].name, steps: arkaSteps(patterns[round].hits), pulse: spec.pulse[level] });
  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card tibet-arka' }, game.status, game.lights, team, h('div', { class: 'rythme' }, game.grid, game.line.el), game.word, pair, keyHint('Au clavier : main gauche (F) = le bâton, main droite (J) = le pied')),
    h('div', { class: 'ex-tools' }, game.button));
  rhythmKeys(api.key, ...['dame', 'pas'].map((kind) => () => { keyAt = performance.now(); act(kind); }));
  api.onCleanup(game.stop);
  api.progress(0, patterns.length);
  next();
}

// ---------- Défi : écouter jusqu'au bout ----------
/** Ceux qui peuvent se cacher derrière un son. */
export const GUESTS = {
  goutte: { sound: 'tibetGoutte', label: 'Une goutte', emoji: '💧', color: '#4d9fd6', long: 0.4 },
  oiseau: { sound: 'tibetOiseau', label: 'Un oiseau', emoji: '🐦', color: '#e0a13c', long: 0.9 },
  neige: { sound: 'tibetNeige', label: 'Des pas dans la neige', emoji: '👣', color: '#8a93b5', long: 1.3 },
  yak: { sound: 'tibetYak', label: 'La cloche d’un yak', emoji: '🔔', color: '#a5714a', long: 1.1 },
  souffle: { sound: 'tibetSouffle', label: 'Un souffle', emoji: '🌬️', color: '#8f7fc9', long: 2.5 },
};
const RINGS = { tingsha: 6, tibetCloche: 6 };
const night = () => `<svg viewBox="0 0 640 230" aria-hidden="true"><rect width="640" height="230" rx="18" fill="#39406f"/><g fill="#fff6cf">${[[60, 40], [120, 74], [188, 32], [250, 58], [410, 38], [470, 70], [536, 34], [590, 82], [96, 116], [560, 130]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.6 : 2.4}"/>`).join('')}</g><path d="M0 196L76 126L130 176L214 104L292 190H640V230H0Z" fill="#4d5689"/><path d="M640 190L560 120L506 172L440 108L352 192V230H640Z" fill="#4d5689"/><path d="M214 104L192 126L208 130L216 122L230 132L240 128ZM440 108L420 130L434 134L442 126L456 134L464 130Z" fill="#e6ebfa"/><path d="M0 206Q160 188 320 204T640 200V230H0Z" fill="#5f6aa3"/><g class="tibet-ondes" fill="none" stroke="#ffe08a" stroke-width="3"></g><g class="tibet-son" transform="translate(320 78) scale(1.25)">${TINGSHA}</g><g class="tibet-invite" transform="translate(320 178)"></g></svg>`;
/**
 * Un seul son, et tout son temps pour le suivre jusqu'au silence. Quand il a disparu, on le dit ; puis on cherche qui
 * passait, tout doucement, derrière lui. spec.levels[level] : { rounds, guests:[…], vel (force du petit bruit), two }
 */
function tibetEcoute(api, spec, level) {
  const { rounds, guests, vel, two } = spec.levels[level];
  const bells = Object.keys(RINGS);
  let round = 0;
  let hidden = []; // [{ id, at }]
  let begin = 0;
  let phase = 'attend'; // attend, sonne, choix, fini
  let early = 0;
  let wrong = 0;
  let timers = [];
  let lastGuest = '';
  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const stage = h('div', { class: 'tibet-nuit', html: night() });
  const waves = stage.querySelector('.tibet-ondes');
  const thing = stage.querySelector('.tibet-son');
  const guestArt = stage.querySelector('.tibet-invite');
  const gone = h('button', { class: 'btn big tibet-parti', type: 'button', onclick: () => silence() }, 'Je ne l’entends plus');
  const cards = h('div', { class: 'ex-answers wide tibet-choix' });
  const again = h('button', { class: 'btn ghost', type: 'button', onclick: () => ring() }, '🔁 Réécouter');
  const bell = () => bells[round % bells.length];
  const clear = () => { timers.splice(0).forEach(clearTimeout); };
  const later = (fn, s) => timers.push(api.later(fn, s * 1000));

  function choose() {
    const last = round === rounds - 1;
    const pool = guests.filter((g) => g !== lastGuest && g !== 'souffle');
    const first = last ? 'souffle' : pool[Math.floor(Math.random() * pool.length)];
    lastGuest = first;
    const long = RINGS[bell()];
    if (!two) return [{ id: first, at: long * 0.62 }];
    const second = shuffle(pool.filter((g) => g !== first))[0];
    // Deux visiteurs, l'un après l'autre ; au dernier tour, le souffle vient le premier.
    return [{ id: first, at: long * 0.42 }, { id: second, at: long * 0.42 + GUESTS[first].long + 0.7 }];
  }
  const endOf = () => { const g = hidden.at(-1); return g.at + GUESTS[g.id].long; };
  function ring() {
    if (phase === 'fini') return;
    clear();
    stopMusic();
    cards.replaceChildren();
    guestArt.replaceChildren();
    phase = 'sonne';
    early = 0;
    gone.hidden = false;
    gone.disabled = false;
    begin = getCtx().currentTime + 0.35;
    playInstrument(bell(), 45, { delay: 0.35, vel: 0.8, quiet: true });
    // Au deuxième essai manqué, le petit bruit se rapproche.
    for (const g of hidden) playInstrument(GUESTS[g.id].sound, 60, { delay: 0.35 + g.at, vel: vel * (wrong > 1 ? 1.7 : 1), quiet: true });
    status.textContent = fr(level > 1 ? 'Ferme les yeux. Suis le son jusqu’au bout, tout au bout…' : 'Suis le son jusqu’au bout. Quand il n’y a plus rien, dis-le.');
    later(() => { if (phase === 'sonne') silence(true); }, Math.max(RINGS[bell()], endOf()) + 5);
  }
  /** L'enfant dit que le son a disparu. */
  function silence(alone) {
    if (phase !== 'sonne') return;
    const t = getCtx().currentTime - begin;
    if (t < endOf() + 0.1) {
      early++;
      status.textContent = fr(early > 1 ? 'Encore un petit peu… Il devient minuscule, mais il est là.' : 'Chut… Il en reste un fil. Tends l’oreille.');
      if (early === 1) api.bad(spec.early);
      return;
    }
    phase = 'choix';
    gone.hidden = true;
    const seconds = Math.min(Math.round(t), RINGS[bell()]);
    status.textContent = fr(`${alone ? 'Voilà, c’est le silence.' : `Tu as suivi le son pendant ${seconds} secondes.`} ${hidden.length > 1 ? 'Deux visiteurs sont passés. Qui est venu en premier ?' : 'Et derrière, qui as-tu entendu ?'}`);
    const ids = level ? guests : guests.filter((g) => g !== 'souffle' || round === rounds - 1);
    const buttons = shuffle([...new Set([...ids, ...hidden.map((g) => g.id)])]).map((g, i) => {
      const b = h('button', { class: 'answer', type: 'button', style: `--c:${GUESTS[g].color}`, 'data-invite': g }, h('span', { class: 'kbd', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'tibet-emoji', 'aria-hidden': 'true' }, GUESTS[g].emoji), h('span', { class: 'answer-sub' }, GUESTS[g].label));
      b.addEventListener('click', () => {
        if (phase !== 'choix') return;
        if (g === hidden[0].id) { b.classList.add('good'); found(); return; }
        wrong++;
        b.classList.add('bad');
        b.disabled = true;
        const second = hidden[1]?.id === g;
        api.bad(second ? 'Oui, tu l’as bien entendu ! Mais quelqu’un est passé juste avant.' : wrong > 1 ? spec.help : spec.hint);
        later(ring, 1.3);
      });
      return b;
    });
    cards.replaceChildren(...buttons);
  }
  function found() {
    phase = 'fini';
    clear();
    round++;
    wrong = 0;
    api.progress(round, rounds);
    const [first] = hidden;
    guestArt.innerHTML = `<text text-anchor="middle" y="14" font-size="42">${GUESTS[first.id].emoji}</text>`;
    const end = round >= rounds;
    status.textContent = fr(end ? spec.reveal : `C’était ça : ${GUESTS[first.id].label.toLowerCase()} !`);
    if (end) { guestArt.innerHTML = cloud(0, 6, 0.86, { face: 'sourit' }); animate(guestArt, 'tibet-vient'); }
    api.good(end ? spec.finish : undefined);
    timers.push(api.later(() => { if (end) { api.done(); return; } phase = 'attend'; next(); }, end ? 3600 : 1700));
  }
  function next() {
    hidden = choose();
    thing.innerHTML = bell() === 'tingsha' ? TINGSHA : '<path d="M0 -40V0" stroke="#9b3f52" stroke-width="4"/><path d="M-24 40Q-20 32 -19 18Q-18 -2 0 -3Q18 -2 19 18Q20 32 24 40Q0 47 -24 40Z" fill="#e5a73b" stroke="#8a5a1c" stroke-width="2.4" stroke-linejoin="round"/><path d="M-19 18Q0 24 19 18M-21 30Q0 37 21 30" fill="none" stroke="#8a5a1c" stroke-width="2"/><path d="M-11 6Q-10 2 -5 2" fill="none" stroke="#fff0bd" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="47" r="5" fill="#b9772a" stroke="#8a5a1c" stroke-width="1.6"/>';
    ring();
  }
  // Les ondes du son : elles s'élargissent et pâlissent avec lui. Au niveau le plus haut, on écoute sans rien voir.
  const rings = Array.from({ length: 5 }, () => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); e.setAttribute('cx', 320); e.setAttribute('cy', 118); waves.append(e); return e; });
  frames(api, () => {
    const t = phase === 'sonne' ? getCtx().currentTime - begin : -1;
    const long = RINGS[bell()];
    const force = t < 0 || level > 1 ? 0 : Math.max(0, 1 - t / long) ** 1.6;
    thing.classList.toggle('vibre', t > 0 && t < long * 0.5 && !quietly());
    rings.forEach((e, i) => { const k = ((t * 0.32 + i / 5) % 1 + 1) % 1; e.setAttribute('rx', 40 + k * 260); e.setAttribute('ry', 26 + k * 92); e.setAttribute('opacity', (force * (1 - k)).toFixed(3)); });
  });
  api.panel.replaceChildren(h('div', { class: 'ex-stage card' }, status, stage, gone, keyHint('Au clavier : barre d’espace quand le son a disparu')), h('div', { class: 'ex-tools' }, again), cards);
  api.key(' ', (e) => { if (!e.repeat) silence(); });
  api.progress(0, rounds);
  status.textContent = fr('Installe-toi bien. Prends ton temps.');
  api.later(next, 1400);
}

// ---------- Bruits de l'altitude ----------
const events = {
  // Des drapeaux de tissu qui claquent doucement.
  tibetDrapeaux(level) { const n = Math.round(between(4, 9)); calls(level, Array.from({ length: n }, () => { const f = between(150, 260); return [f, f * 0.7, between(0.04, 0.07)]; }), { type: 'triangle', gain: 0.05, gap: between(0.03, 0.07) }); },
  // Une cloche de yak, dans la pente.
  tibetClarine(level) { const f = between(430, 520); calls(level, [[f, f * 0.99, 0.3], [f * 1.06, f * 1.05, 0.34]].slice(0, Math.round(between(1, 2))), { type: 'triangle', gain: 0.022, gap: between(0.2, 0.5) }); },
  // Des oies qui passent, très haut.
  tibetOies(level) { const f = between(390, 470); calls(level, Array.from({ length: Math.round(between(2, 4)) }, (_, i) => [f * (i % 2 ? 1.2 : 1), f * (i % 2 ? 0.95 : 0.86), 0.17]), { type: 'triangle', gain: 0.02, gap: between(0.12, 0.3) }); },
  // De l'herbe sèche qu'on range.
  tibetFoin(level) { calls(level, Array.from({ length: Math.round(between(6, 12)) }, () => { const f = between(700, 1300); return [f, f * 0.8, 0.02]; }), { type: 'triangle', gain: 0.012, gap: between(0.02, 0.05) }); },
  // Quelqu'un dame encore, sur un toit voisin.
  tibetAuLoin(level) { calls(level, [[150, 74, 0.16], [150, 74, 0.16], [165, 80, 0.16]].slice(0, Math.round(between(2, 3))), { gain: 0.06, gap: 0.42 }); },
};
const wind = (l, freq, g, lfo = 0.09) => bed(l, 'bandpass', freq, { Q: 0.5, gain: g, lfo, depth: 0.7 });
const places = {
  tibetVallee: { beds: (l) => { wind(l, 420, 0.05); bed(l, 'lowpass', 240, { gain: 0.06, lfo: 0.08 }); }, events: [['tibetClarine', 3, 8], ['bird', 7, 14]] },
  tibetGrenier: { beds: (l) => { bed(l, 'lowpass', 300, { gain: 0.07, lfo: 0.1 }); }, events: [['tibetFoin', 2, 6], ['tibetClarine', 9, 17]] },
  tibetTerrasse: { beds: (l) => { wind(l, 480, 0.045, 0.12); }, events: [['drip', 2, 6], ['tibetAuLoin', 6, 12]] },
  tibetPont: { beds: (l) => { wind(l, 560, 0.05, 0.16); bed(l, 'lowpass', 260, { gain: 0.06, lfo: 0.12 }); }, events: [['tibetDrapeaux', 1.5, 5], ['tibetClarine', 10, 18]] },
  tibetCour: { beds: (l) => { bed(l, 'lowpass', 220, { gain: 0.055, lfo: 0.07 }); }, events: [['drip', 4, 10], ['owl', 12, 22]] },
  tibetCol: { beds: (l) => { wind(l, 520, 0.055, 0.1); }, events: [['tibetOies', 5, 11], ['tibetDrapeaux', 3, 8]] },
};

// ---------- Le bonnet ----------
const FLAP = '<path d="M17 57Q10 70 12 86Q14 95 22 94Q30 92 30 82Q29 68 31 53Z" fill="#9b3f52" stroke="#5f2032" stroke-width="2" stroke-linejoin="round"/><path d="M17 70Q21 73 28 71M16 79Q21 82 28 80" fill="none" stroke="#ffd45e" stroke-width="2.6" stroke-linecap="round"/><path d="M21 94Q20 101 22 107M21 94Q25 101 26 105" fill="none" stroke="#5f2032" stroke-width="2.6" stroke-linecap="round"/><circle cx="23.5" cy="108" r="4" fill="#fff" stroke="#b9c3d8" stroke-width="1.4"/>';
/** Un bonnet de laine à oreillettes, avec un pompon de nuage. */
const HAT = `${FLAP}${flip(FLAP)}<path d="M16 58Q14 14 60 11Q106 14 104 58Q60 36 16 58Z" fill="#b8485f" stroke="#5f2032" stroke-width="2.2" stroke-linejoin="round"/><path d="M22 41Q60 20 98 41" fill="none" stroke="#fff3dc" stroke-width="3" stroke-linecap="round"/><path d="M25 34L31 27L38 29L43 21L51 23L57 16M63 16L69 23L77 21L82 29L89 27L95 34" fill="none" stroke="#ffd45e" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M15 59Q60 36 105 59" fill="none" stroke="#5f2032" stroke-width="11.5" stroke-linecap="round"/><path d="M15 59Q60 36 105 59" fill="none" stroke="#fdf3e2" stroke-width="8" stroke-linecap="round"/><path d="M19 58Q60 36.5 101 58" fill="none" stroke="#e3cfae" stroke-width="2.4" stroke-dasharray="1 7" stroke-linecap="round"/><g><path d="M46 8Q40 7 41 0Q43 -5 49 -4Q52 -11 60 -10Q68 -11 71 -4Q78 -5 79 1Q80 8 73 9Q67 15 60 13Q52 15 46 8Z" fill="#fff" stroke="#b9c3d8" stroke-width="1.8" stroke-linejoin="round"/><path d="M50 4Q56 9 62 4M64 7Q68 8 71 4" fill="none" stroke="#d3dbea" stroke-width="2" stroke-linecap="round"/></g>`;

const css = `
.pads-dungchen { align-items: flex-end; gap: clamp(8px, 3vw, 26px); }
.pads-dungchen .pad { max-width: 130px; justify-content: flex-end; }
.pads-dungchen .pad-body {
  aspect-ratio: 1; width: calc(100% - var(--i) * 11%); border-radius: 50%; border: 4px solid #8a4a22;
  background: radial-gradient(circle, #4c2412 0 26%, #7a3f1e 27% 44%, #e0a13c 46% 58%, color-mix(in srgb, var(--c) 60%, #ffd77a) 60% 78%, #f6c765 80%);
}
.pads-tibetChant { align-items: flex-end; }
.pads-tibetChant .pad { max-width: 110px; justify-content: flex-end; }
.pads-tibetChant .pad-body {
  height: calc(118px - var(--i) * 13px); border-radius: 46% 46% 50% 50% / 38% 38% 62% 62%; border: 4px solid color-mix(in srgb, var(--c) 65%, #3b3355);
  background: radial-gradient(ellipse 34% 30% at 50% 46%, #6b2230 0 96%, transparent 100%), linear-gradient(color-mix(in srgb, var(--c) 35%, white), color-mix(in srgb, var(--c) 78%, white));
}
.pads-lingbu { gap: 0; width: min(100%, 560px); }
.pads-lingbu .pad { max-width: none; }
.pads-lingbu .pad-body {
  height: 62px; border-block: 3px solid #8a5a1c;
  background: radial-gradient(circle at 50% 50%, #4a2f16 0 9px, color-mix(in srgb, var(--c) 75%, #fff) 10px 15px, transparent 16px), linear-gradient(#f7dfa0, #dfae58 55%, #b9812f);
}
.pads-lingbu .pad:first-of-type .pad-body { border-radius: 18px 0 0 18px; border-left: clamp(6px, 2vw, 16px) solid #9b3f52; }
.pads-lingbu .pad:last-of-type .pad-body { border-radius: 0 18px 18px 0; border-right: clamp(6px, 2vw, 16px) solid #9b3f52; }
.pads-dranyen { gap: 0; width: min(100%, 620px); }
.pads-dranyen .pad { max-width: none; }
.pads-dranyen .pad-body {
  height: 112px; border-block: 6px solid #5b2417;
  background:
    radial-gradient(circle at 50% 50%, var(--c) 0 15px, #fff3dc 15.5px 19px, transparent 19.5px),
    linear-gradient(#fff3dc, #fff3dc) 0 18% / 100% 2px no-repeat, linear-gradient(#fff3dc, #fff3dc) 0 25% / 100% 2px no-repeat,
    linear-gradient(#fff3dc, #fff3dc) 0 46.5% / 100% 2px no-repeat, linear-gradient(#fff3dc, #fff3dc) 0 53.5% / 100% 2px no-repeat,
    linear-gradient(#fff3dc, #fff3dc) 0 75% / 100% 2px no-repeat, linear-gradient(#fff3dc, #fff3dc) 0 82% / 100% 2px no-repeat, linear-gradient(#b5573a, #8d3a28);
}
.pads-dranyen .pad:first-of-type .pad-body { border-radius: 14px 0 0 14px; }
.pads-dranyen .pad:last-of-type .pad-body { border-radius: 0 14px 14px 0; }
.pads-gyaling { align-items: flex-end; gap: clamp(2px, 0.8vw, 6px); }
.pads-gyaling .pad { justify-content: flex-end; }
.pads-gyaling .pad-body {
  height: calc(164px - var(--i) * 11px); clip-path: polygon(36% 0, 64% 0, 70% 72%, 100% 100%, 0 100%, 30% 72%);
  background: radial-gradient(circle at 50% 26%, #3b1f16 0 5px, transparent 6px), radial-gradient(circle at 50% 44%, #3b1f16 0 5px, transparent 6px), linear-gradient(#e0a13c 0 9%, #6b3423 9% 70%, #fff3cf 70% 74%, color-mix(in srgb, var(--c) 45%, #f0b94a) 74%);
}
.tibet-relais, .tibet-page, .tibet-nuit { width: min(100%, 660px); }
.tibet-relais svg, .tibet-page svg, .tibet-nuit svg { width: 100%; height: auto; display: block; border-radius: 18px; }
.tibet-relais .creature { transform-origin: 48px 60px; transition: transform .35s; }
.tibet-relais .tibet-joues { transform: scale(1.09, 1.03); }
.tibet-trompe {
  position: relative; width: min(100%, 420px); min-height: 104px; padding: 12px 20px 16px; border: 4px solid #3f9fb8; border-radius: 30px; background: #eaf8fb; color: var(--ink); overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; box-shadow: 0 6px 0 #7fc3d3; transition: transform .1s, box-shadow .1s;
}
.tibet-trompe strong, .tibet-trompe-art { position: relative; pointer-events: none; }
.tibet-trompe-art svg { width: 190px; display: block; }
.tibet-air { position: absolute; inset: 0 auto 0 0; width: var(--air, 100%); background: #a9e2ee; pointer-events: none; }
.tibet-trompe.tibet-souffle { transform: translateY(5px); box-shadow: 0 1px 0 #7fc3d3; border-color: #f0a02e; }
.tibet-trompe.tibet-souffle .tibet-trompe-art { animation: tibetVibre .16s infinite alternate; }
.tibet-trompe.tibet-vide .tibet-air { background: #ffc9b8; }
.tibet-trompe.tibet-bientot { border-color: #f0a02e; box-shadow: 0 6px 0 #ffd98a, 0 0 0 7px rgba(255, 214, 107, .6); }
@keyframes tibetVibre { from { transform: rotate(-.7deg); } to { transform: rotate(.7deg); } }
.tibet-page { position: relative; touch-action: none; cursor: pointer; user-select: none; -webkit-user-select: none; }
.tibet-page.tibet-ecoute { cursor: default; touch-action: auto; }
.tibet-page.tibet-ecoute::after { content: '👂'; position: absolute; inset: 0; display: grid; place-items: center; font-size: clamp(3rem, 12vw, 5rem); }
.tibet-perle.perdue { opacity: .55; }
.tibet-mini { display: block; width: min(100%, 170px); color: var(--c); }
.tibet-mini svg { width: 100%; display: block; }
.ex-answers.tibet-choix { grid-template-columns: repeat(auto-fit, minmax(128px, 1fr)); }
.tibet-choix:empty { display: none; }
.tibet-equipe { width: min(100%, 430px); }
.tibet-equipe svg { width: 100%; height: auto; display: block; overflow: visible; }
.tibet-equipe.tibet-dame .tibet-baton { animation: tibetBoum .3s calc(var(--k) * 12ms); transform-box: fill-box; }
.tibet-equipe.tibet-pas .tibet-ouvrier { animation: tibetPas .26s calc(var(--k) * 12ms); }
@keyframes tibetBoum { 0% { transform: translateY(0); } 15% { transform: translateY(-15px); } 45% { transform: translateY(2px); } 100% { transform: none; } }
@keyframes tibetPas { 40% { transform: translateY(-9px) rotate(-3deg); } }
.tibet-case { display: flex; flex-direction: column; align-items: center; gap: 2px; border-radius: 14px; padding: 5px 0 3px; font-weight: 800; }
.tibet-case i { width: clamp(24px, 7.6vw, 40px); height: clamp(30px, 9vw, 46px); display: grid; place-items: center; }
.tibet-case i svg { width: 100%; height: 100%; display: block; }
.tibet-case.tibet-vide i::before { content: ''; width: 9px; height: 9px; border-radius: 50%; background: #d8cdea; }
.tibet-case small { font-size: clamp(.62rem, 2.4vw, .78rem); color: var(--ink-soft); }
.tibet-case.now { background: #ffeaa8; }
.tibet-gestes { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; width: min(100%, 420px); touch-action: none; }
.tibet-geste { min-height: 116px; touch-action: none; }
.tibet-geste-art svg { height: 62px; width: 62px; display: block; pointer-events: none; }
.tibet-geste.pret { background: color-mix(in srgb, var(--c) 34%, white); }
.tibet-geste.tapHit { animation: tapHit .16s; }
.tibet-parti { min-width: 240px; }
.tibet-emoji { font-size: 2rem; line-height: 1.1; }
.tibet-son.vibre > * { animation: tibetVibre .12s infinite alternate; }
.tibet-invite.tibet-vient { animation: tibetVient 1.2s ease-out; }
@keyframes tibetVient { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .tibet-equipe *, .tibet-trompe-art, .tibet-son > *, .tibet-relais .creature { animation: none !important; transition: none !important; } }
`;

registerKit({
  id: 'tibet',
  strings: STRINGS,
  instruments: { dungchen, gyaling, lingbu, dranyen, tibetChant, rolmo, tingsha, tibetTambour, tibetDame, tibetCloche, tibetGoutte, tibetOiseau, tibetNeige, tibetYak, tibetSouffle },
  modes: { tibetNuage: [0, 2, 5, 7, 10] },
  events,
  places,
  accessory: { id: 'tibetBonnet', name: 'Bonnet de nuage', svg: HAT, coversEyes: true },
  memory: {
    sounds: [{ id: 'dranyen', name: 'Dranyen', unlock: ['tibet', 'pont'] }, { id: 'lingbu', name: 'Flûte lingbu', unlock: ['tibet', 'toit'] }],
    levels: [{ id: 'tibetNuage', name: 'La gamme des nuages', desc: '6 notes : Ré, Mi, Sol, La, Do, Ré', midis: [62, 64, 67, 69, 72, 74], sound: 'dranyen', style: 'simple', lights: 'first', color: '#9b3f52', unlock: ['tibet', 'pont'] }],
  },
  challenges: { tibetRelais, tibetCourbe, tibetArka, tibetEcoute },
  rhythms: ['tibetArka'],
  css,
});
