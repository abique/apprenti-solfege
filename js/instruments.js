// Instruments des aventures, entièrement synthétisés (donc disponibles hors ligne).
// Chaque instrument est une fonction (midi, { delay, dur, vel, quiet, kind, out }) → instant de début, comme playNote.
import { getCtx, makeVoice, startSources, markBusy, playNote, startTime } from './audio.js';
import { freqOfMidi } from './music.js';

/**
 * Corde pincée (algorithme de Karplus-Strong) : une onde qui tourne en boucle et s'adoucit à chaque tour.
 * Fonction pure, pour pouvoir vérifier sa justesse dans les tests.
 */
export function pluckSamples(sampleRate, midi, { seconds = 2.4, t60 = 2.2, bright = 0.5 } = {}) {
  const f = freqOfMidi(midi);
  const period = sampleRate / f;
  // Durée d'un tour = n échantillons + 0,5 (filtre moyenneur) + une fraction (filtre passe-tout), pour jouer juste.
  let n = Math.floor(period - 0.5);
  let frac = period - 0.5 - n;
  if (frac < 0.1) { n -= 1; frac += 1; }
  const ap = (1 - frac) / (1 + frac);
  const loss = 0.001 ** (1 / (f * t60));

  // Forme de départ : une corde tirée au cinquième de sa longueur (un triangle), plus un peu de bruit pour l'attaque.
  const line = new Float32Array(n);
  const peakAt = Math.max(1, Math.round(n / 5));
  let lp = 0;
  let mean = 0;
  for (let i = 0; i < n; i++) {
    lp += bright * (Math.random() * 2 - 1 - lp);
    line[i] = (i < peakAt ? i / peakAt : (n - i) / (n - peakAt)) + 0.35 * lp;
    mean += line[i] / n;
  }
  for (let i = 0; i < n; i++) line[i] -= mean;

  const out = new Float32Array(Math.floor(sampleRate * seconds));
  let prev = 0, apX = 0, apY = 0, idx = 0, peak = 0;
  for (let i = 0; i < out.length; i++) {
    const x = line[idx];
    const avg = 0.5 * (x + prev) * loss;
    prev = x;
    const y = ap * avg + apX - ap * apY;
    apX = avg;
    apY = y;
    line[idx] = y;
    idx = (idx + 1) % n;
    out[i] = x;
    peak = Math.max(peak, Math.abs(x));
  }
  const fade = Math.floor(sampleRate * 0.2);
  for (let i = 0; i < out.length; i++) out[i] = (out[i] / (peak || 1)) * Math.min(1, (out.length - i) / fade);
  return out;
}

const pluckCache = new Map();
let noiseBuf = null;

/** Deux secondes de bruit blanc, partagées par tous les souffles et percussions. */
export function noiseBuffer(c) {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

export function osc(c, type, freq) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  return o;
}
export function gain(c, value) {
  const g = c.createGain();
  g.gain.value = value;
  return g;
}
export function filter(c, type, freq, Q = 0.7) {
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = Q;
  return f;
}
export function noise(c) {
  const s = c.createBufferSource();
  s.buffer = noiseBuffer(c);
  s.loop = true;
  s.loopStart = Math.random();
  return s;
}

/**
 * Prépare une voix de `length` secondes, laisse `build(c, t0, env, add)` brancher ses sons sur `env`, puis la programme.
 * Sans `delay`, le son répond à un geste et part aussitôt ; avec `delay` (même 0), il est programmé.
 * add.source(...) : ce qui démarre et s'arrête (oscillateurs, bruit) ; add.node(...) : le reste (filtres, gains).
 */
export function voice({ delay, quiet = false, kind = 'music', out = null }, length, build) {
  const c = getCtx();
  const t0 = startTime(delay);
  const v = makeVoice(kind, out, delay === undefined);
  const env = gain(c, 0.0001);
  env.connect(v.vca);
  v.nodes.push(env);
  build(c, t0, env, {
    source: (...s) => { v.sources.push(...s); v.nodes.push(...s); },
    node: (...n) => v.nodes.push(...n),
  });
  startSources(v, t0, t0 + length);
  if (!quiet) markBusy(t0 + Math.min(length, 1.2));
  return t0;
}

/**
 * Fabrique un instrument à cordes pincées, d'après les réglages STRINGS[name].
 * `ring` : résonance après la note ; `body` : timbre de la caisse. L'option `to` fait glisser la note vers une autre.
 */
export function plucked(name, { level, ring, max, body = null }) {
  return (midi, { dur = 1.4, vel = 0.75, to = midi, ...opts } = {}) => {
    const length = Math.max(1.2, Math.min(max, dur + ring));
    return voice(opts, length, (c, t0, env, add) => {
      const key = `${name}${midi}`;
      if (!pluckCache.has(key)) {
        const data = pluckSamples(c.sampleRate, midi, STRINGS[name]);
        const buf = c.createBuffer(1, data.length, c.sampleRate);
        buf.copyToChannel(data, 0);
        pluckCache.set(key, buf);
      }
      const s = c.createBufferSource();
      s.buffer = pluckCache.get(key);
      if (to !== midi) {
        s.playbackRate.setValueAtTime(1, t0 + dur * 0.25);
        s.playbackRate.exponentialRampToValueAtTime(2 ** ((to - midi) / 12), t0 + dur * 0.6);
      }
      env.gain.setValueAtTime(vel * level, t0);
      env.gain.setTargetAtTime(0, t0 + length - 0.25, 0.06);
      if (body) {
        const f = filter(c, ...body(freqOfMidi(midi)));
        if (f.type === 'peaking') f.gain.value = 7;
        s.connect(f).connect(env);
        add.node(f);
      } else s.connect(env);
      add.source(s);
    });
  };
}

/** Fait glisser une fréquence d'une note à une autre (glissando, vibrato lent), pour l'option `to`. */
export function glide(param, midi, to, t0, dur) {
  param.setValueAtTime(freqOfMidi(midi), t0 + dur * 0.25);
  param.exponentialRampToValueAtTime(freqOfMidi(to), t0 + dur * 0.6);
}

/** Réglages des cordes, pour pluckSamples. */
export const STRINGS = {
  lyre: { seconds: 2.4, t60: 2.2, bright: 0.5 },
  harpe: { seconds: 3.2, t60: 3.4, bright: 0.25 },
  luth: { seconds: 1.5, t60: 0.95, bright: 0.8 },
};
const lyre = plucked('lyre', { level: 0.42, ring: 0.8, max: 2.4 });
// Harpe : cordes longues et douces, qui résonnent longtemps.
const harpe = plucked('harpe', { level: 0.52, ring: 1.6, max: 3.2, body: (f) => ['lowpass', Math.min(5200, f * 7), 0.5] });
// Luth : son court et nasillard, avec une petite caisse de bois.
const luth = plucked('luth', { level: 0.4, ring: 0.35, max: 1.5, body: () => ['peaking', 1250, 1.1] });

function flute(midi, { dur = 0.8, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.12, dur);
  return voice(opts, dur + 0.25, (c, t0, env, add) => {
    const amp = vel * 0.26;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.05);
    env.gain.setTargetAtTime(amp * 0.8, t0 + 0.06, 0.12);
    env.gain.setTargetAtTime(0, t0 + dur, 0.045);
    const vib = osc(c, 'sine', 5.2);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.2);
    vibAmt.gain.linearRampToValueAtTime(f * 0.004, t0 + 0.55);
    vib.connect(vibAmt);
    [[1, 1], [2, 0.16], [3, 0.07]].forEach(([k, a]) => {
      const o = osc(c, 'sine', f * k);
      const g = gain(c, a);
      vibAmt.connect(o.frequency);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    // Le souffle : bien présent à l'attaque, discret ensuite.
    const breath = noise(c);
    const band = filter(c, 'bandpass', f * 2, 2.5);
    const bg = gain(c, 0);
    bg.gain.setValueAtTime(0.5, t0);
    bg.gain.setTargetAtTime(0.13, t0 + 0.03, 0.05);
    breath.connect(band).connect(bg).connect(env);
    add.source(breath, vib);
    add.node(vibAmt, band, bg);
  });
}

function bourdon(midi, { dur = 3, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  return voice(opts, dur + 0.7, (c, t0, env, add) => {
    const amp = vel * 0.12;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.25);
    env.gain.setTargetAtTime(0, t0 + dur, 0.15);
    const lp = filter(c, 'lowpass', Math.min(2200, f * 6), 0.8);
    const lfo = osc(c, 'sine', 0.35);
    const lfoAmt = gain(c, f * 1.6);
    lfo.connect(lfoAmt).connect(lp.frequency);
    lp.connect(env);
    [-3, 3].forEach((cents) => {
      const o = osc(c, 'sawtooth', f);
      o.detune.value = cents;
      o.connect(lp);
      add.source(o);
    });
    add.source(lfo);
    add.node(lp, lfoAmt);
  });
}

function carnyx(midi, { dur = 1.2, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.25, dur);
  return voice(opts, dur + 0.45, (c, t0, env, add) => {
    const amp = vel * 0.2;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.09);
    env.gain.setTargetAtTime(amp * 0.75, t0 + 0.12, 0.2);
    env.gain.setTargetAtTime(0, t0 + dur, 0.09);
    // Son cuivré : le timbre s'ouvre avec le souffle, puis se referme.
    const lp = filter(c, 'lowpass', f * 2, 1.2);
    lp.frequency.setValueAtTime(f * 1.5, t0);
    lp.frequency.linearRampToValueAtTime(f * 8, t0 + 0.16);
    lp.frequency.setTargetAtTime(f * 5, t0 + 0.2, 0.25);
    const horn = filter(c, 'peaking', 750, 1.4);
    horn.gain.value = 7;
    // Le grognement de la bête : le volume tremble très vite.
    const trem = gain(c, 0.85);
    const growl = osc(c, 'sine', 27);
    const growlAmt = gain(c, 0.16);
    growl.connect(growlAmt).connect(trem.gain);
    [-5, 4].forEach((cents) => {
      const o = osc(c, 'sawtooth', f);
      o.detune.value = cents;
      o.frequency.setValueAtTime(f * 0.93, t0);
      o.frequency.exponentialRampToValueAtTime(f, t0 + 0.13);
      o.connect(lp);
      add.source(o);
    });
    lp.connect(horn).connect(trem).connect(env);
    add.source(growl);
    add.node(lp, horn, trem, growlAmt);
  });
}

/** Double chalumeau de roseau : deux tuyaux presque identiques, au son nasillard. */
function roseau(midi, { dur = 0.8, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.12, dur);
  return voice(opts, dur + 0.25, (c, t0, env, add) => {
    const amp = vel * 0.13;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.03);
    env.gain.setTargetAtTime(amp * 0.8, t0 + 0.05, 0.1);
    env.gain.setTargetAtTime(0, t0 + dur, 0.035);
    const nose = filter(c, 'peaking', 1150, 1.6);
    nose.gain.value = 9;
    const lp = filter(c, 'lowpass', Math.min(5200, f * 9), 0.6);
    // Les deux tuyaux ne sont jamais tout à fait d'accord : le son ondule doucement.
    [['square', -4, 0.62], ['sawtooth', 4, 0.5]].forEach(([type, cents, a]) => {
      const o = osc(c, type, f);
      o.detune.value = cents;
      const g = gain(c, a);
      o.connect(g).connect(nose);
      add.source(o);
      add.node(g);
    });
    nose.connect(lp).connect(env);
    add.node(nose, lp);
  });
}

/** Trompette d'argent : claire et droite. Plus on souffle fort, plus le son brille. */
function trompette(midi, { dur = 0.8, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.14, dur);
  return voice(opts, dur + 0.3, (c, t0, env, add) => {
    const amp = vel * 0.17;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.035);
    env.gain.setTargetAtTime(amp * 0.82, t0 + 0.05, 0.1);
    env.gain.setTargetAtTime(0, t0 + dur, 0.05);
    const lp = filter(c, 'lowpass', f * 2, 0.9);
    lp.frequency.setValueAtTime(f * 1.5, t0);
    lp.frequency.linearRampToValueAtTime(f * (3 + 9 * vel), t0 + 0.06);
    lp.frequency.setTargetAtTime(f * (2.5 + 6 * vel), t0 + 0.08, 0.15);
    const bell = filter(c, 'peaking', 1500, 1);
    bell.gain.value = 5;
    [-2, 3].forEach((cents) => {
      const o = osc(c, 'sawtooth', f);
      o.detune.value = cents;
      o.connect(lp);
      add.source(o);
    });
    lp.connect(bell).connect(env);
    add.node(lp, bell);
  });
}

/** Sistre : de petites tringles et des disques de métal qui tintent quand on secoue. Accent en dessous de 50. */
function sistre(midi, { vel = 0.75, ...opts } = {}) {
  const strong = midi < 50;
  const length = strong ? 0.34 : 0.17;
  return voice(opts, length + 0.03, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * (strong ? 0.34 : 0.2), t0 + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0006, t0 + length);
    const rattle = noise(c);
    const hp = filter(c, 'highpass', 5200, 0.8);
    const rg = gain(c, 0.55);
    // Le métal retombe : un deuxième petit choc juste après le premier.
    rg.gain.setValueAtTime(0.55, t0);
    rg.gain.exponentialRampToValueAtTime(0.12, t0 + 0.035);
    rg.gain.setValueAtTime(strong ? 0.5 : 0.3, t0 + 0.055);
    rg.gain.exponentialRampToValueAtTime(0.01, t0 + length);
    rattle.connect(hp).connect(rg).connect(env);
    add.source(rattle);
    add.node(hp, rg);
    [3170, 4530, 6110].forEach((hz, i) => {
      const o = osc(c, 'triangle', hz * (strong ? 1 : 1.12));
      const g = gain(c, 0.16 / (i + 1));
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
  });
}

/** Claquettes d'ivoire ou mains qui claquent : trois petits chocs très serrés. */
function mains(midi, { vel = 0.75, ...opts } = {}) {
  const strong = midi < 50;
  return voice(opts, 0.2, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (strong ? 0.8 : 0.42), t0);
    const clap = noise(c);
    const band = filter(c, 'bandpass', strong ? 1150 : 1650, 1.3);
    const g = gain(c, 0);
    g.gain.setValueAtTime(0.0001, t0);
    [0, 0.011, 0.023].forEach((d, i) => {
      g.gain.setValueAtTime(0.8 + i * 0.1, t0 + d);
      g.gain.exponentialRampToValueAtTime(i < 2 ? 0.2 : 0.001, t0 + d + (i < 2 ? 0.01 : 0.12));
    });
    clap.connect(band).connect(g).connect(env);
    add.source(clap);
    add.node(band, g);
  });
}

/** Tambour sur cadre. En dessous de 50 : coup grave (temps fort) ; au-dessus : coup léger. */
function tambour(midi, { vel = 0.75, ...opts } = {}) {
  const low = midi < 50;
  const length = low ? 0.5 : 0.22;
  return voice(opts, length + 0.05, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (low ? 0.75 : 0.36), t0);
    env.gain.exponentialRampToValueAtTime(0.0006, t0 + length);
    const o = osc(c, 'sine', 100);
    o.frequency.setValueAtTime(low ? 165 : 270, t0);
    o.frequency.exponentialRampToValueAtTime(low ? 72 : 165, t0 + 0.09);
    const skin = noise(c);
    const lp = filter(c, 'lowpass', low ? 1100 : 2600);
    const g = gain(c, 0.5);
    g.gain.setValueAtTime(low ? 0.5 : 0.9, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
    o.connect(env);
    skin.connect(lp).connect(g).connect(env);
    add.source(o, skin);
    add.node(lp, g);
  });
}

/** Marteau sur l'enclume. Coup accentué en dessous de 50. */
function enclume(midi, { vel = 0.75, ...opts } = {}) {
  const base = midi < 50 ? 690 : 1030;
  return voice(opts, 0.85, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (midi < 50 ? 0.2 : 0.13), t0);
    [[1, 1, 0.7], [2.32, 0.7, 0.42], [3.71, 0.45, 0.25], [5.43, 0.3, 0.12]].forEach(([k, a, d]) => {
      const o = osc(c, 'sine', base * k);
      const g = gain(c, a);
      g.gain.setValueAtTime(a, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
  });
}

export const INSTRUMENTS = { piano: playNote, lyre, flute, bourdon, carnyx, tambour, enclume, harpe, luth, roseau, trompette, sistre, mains };

export function playInstrument(id, midi, opts) {
  return INSTRUMENTS[id](midi, opts);
}
