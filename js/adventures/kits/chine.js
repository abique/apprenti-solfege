// Kit de l'aventure « Le rouleau aux mille fleurs » (voir ../kit.js) : instruments chinois, gammes de cinq notes, bruits de
// décor, bonnet-tigre, et trois défis inédits :
//   chineChiffres : lire une mélodie écrite en chiffres (jianpu) et la jouer au guzheng ; le 4 n'a pas de corde, il faut appuyer ;
//   chineLuogu    : réciter un rythme d'opéra (« cāng », « tái »), puis le jouer sur les deux gongs ;
//   chineFleurs   : poser des fleurs sur une mélodie nue, pour qu'elle ressemble à celle qu'on a entendue (« jiahua »).
import { registerKit } from '../kit.js';
import { getCtx, stopMusic } from '../../audio.js';
import { creatureSVG } from '../../avatars.js';
import { filter, gain, noise, osc, playInstrument, voice } from '../../instruments.js';
import { bed, between, calls } from '../../ambience.js';
import { freqOfMidi, midiToNote, noteName, noteSubName, STEP_COLORS } from '../../music.js';
import { keyHint, rhythmGame, rhythmKeys } from '../../rhythmLoop.js';
import { animate, fr, h, onTouch, shuffle } from '../../ui.js';

// ---------- Cordes pincées ----------
/**
 * Une corde pincée, harmonique par harmonique : juste par construction. Fonction pure, pour la vérifier dans les tests.
 *   decay, damp : durée du son, et combien les aigus s'éteignent plus vite ; pluck : où l'on pince (0 : tout près du chevalet) ;
 *   tilt : douceur du timbre ; shimmer : la corde qui « scintille » en vibrant dans deux directions à la fois.
 */
export function silkSamples(sampleRate, midi, { seconds, decay, damp, pluck, tilt, top = 9000, shimmer = 0, attack = 0.002 }) {
  const f = freqOfMidi(midi);
  const out = new Float32Array(Math.floor(sampleRate * seconds));
  const count = Math.max(3, Math.min(30, Math.floor(Math.min(top, sampleRate * 0.42) / f)));
  const tau = decay * (262 / f) ** 0.35;
  const BLOCK = 64;
  for (let k = 1; k <= count; k++) {
    const w = (2 * Math.PI * f * k) / sampleRate;
    const base = Math.abs(Math.sin(Math.PI * k * pluck)) / k ** tilt;
    const life = tau / (1 + damp * (k - 1));
    const sway = 2 * Math.PI * (0.6 + 0.17 * k);
    const level = (t) => base * (0.62 * Math.exp(-t / life) + 0.38 * Math.exp(-t / (2.6 * life))) * (1 - shimmer * (0.5 - 0.5 * Math.cos(sway * t)));
    // Les harmoniques ne partent pas ensemble : le son est plein, sans claquement.
    const phase = (-Math.PI * k * (k - 1)) / count;
    const turn = 2 * Math.cos(w);
    let s1 = Math.sin(phase - w);
    let s2 = Math.sin(phase - 2 * w);
    let a = level(0);
    for (let i = 0; i < out.length; i += BLOCK) {
      const b = level((i + BLOCK) / sampleRate);
      const slope = (b - a) / BLOCK;
      const end = Math.min(BLOCK, out.length - i);
      for (let j = 0; j < end; j++) {
        const s = turn * s1 - s2;
        s2 = s1;
        s1 = s;
        out[i + j] += s * (a + slope * j);
      }
      a = b;
    }
  }
  const rise = Math.floor(sampleRate * attack);
  const fall = Math.floor(sampleRate * 0.25);
  let peak = 0;
  for (let i = 0; i < out.length; i++) {
    out[i] *= Math.min(1, i / rise, (out.length - i) / fall);
    peak = Math.max(peak, Math.abs(out[i]));
  }
  for (let i = 0; i < out.length; i++) out[i] /= peak || 1;
  return out;
}

export const SILK = {
  // Guzheng : cordes d'acier et de nylon, pincées près du bord par un ongle ; clair, brillant, et très long.
  guzheng: { seconds: 4, decay: 1.05, damp: 0.055, pluck: 0.085, tilt: 0.78, shimmer: 0.3, top: 10000 },
  // Guqin : longues cordes graves touchées par la pulpe du doigt : sombre et doux, comme une voix qui parle bas.
  guqin: { seconds: 4, decay: 1.15, damp: 0.2, pluck: 0.21, tilt: 1.12, shimmer: 0.12, top: 5200, attack: 0.005 },
  // Pipa : corde courte sur une table de bois : sec, nerveux, tout près de l'oreille.
  pipa: { seconds: 1.4, decay: 0.34, damp: 0.05, pluck: 0.06, tilt: 0.66, top: 8500 },
};
const buffers = new Map();
function stringBuffer(name, midi) {
  const key = `${name}${midi}`;
  if (!buffers.has(key)) {
    const c = getCtx();
    const data = silkSamples(c.sampleRate, midi, SILK[name]);
    const buf = c.createBuffer(1, data.length, c.sampleRate);
    buf.copyToChannel(data, 0);
    buffers.set(key, buf);
  }
  return buffers.get(key);
}
/** Prépare les cordes les plus jouées, une par une, pendant qu'on regarde le décor. */
let warmed = false;
function warmUp() {
  if (warmed) return;
  warmed = true;
  const todo = [...[60, 62, 64, 67, 69, 72, 57, 74, 76, 79, 55].map((m) => ['guzheng', m]), ...[48, 50, 52, 55, 57, 60, 43, 45].map((m) => ['guqin', m]), ...[60, 64, 67, 69, 72].map((m) => ['pipa', m])];
  const next = () => {
    const item = todo.shift();
    if (!item) return;
    stringBuffer(...item);
    setTimeout(next, 60);
  };
  setTimeout(next, 500);
}

/**
 * Le chemin d'une note qui bouge, en rapport de fréquence (1 : la note écrite).
 *   to : la note d'arrivée ; scoop : elle commence un peu en dessous (demi-tons) ; hold, end : quand elle glisse (0 à 1) ;
 *   shake : la main tremble doucement sur la corde (demi-tons), une fois la note posée.
 */
export function path(midi, to, dur, { scoop = 0, hold = 0.22, end = 0.5, shake = 0, rate = 5.2, from = 0.3 } = {}) {
  const curve = new Float32Array(Math.max(24, Math.ceil(dur * 90)));
  const goal = (to ?? midi) - midi;
  curve.forEach((_, i) => {
    const t = (i / (curve.length - 1)) * dur;
    const u = Math.max(0, Math.min(1, (t / dur - hold) / (end - hold)));
    const slide = goal * (0.5 - 0.5 * Math.cos(Math.PI * u));
    const low = -scoop * Math.max(0, 1 - t / 0.07) ** 2;
    const late = Math.max(0, Math.min(1, (t - Math.max(from, goal ? end * dur : 0)) / 0.25));
    curve[i] = 2 ** ((slide + low + shake * late * Math.sin(2 * Math.PI * rate * t)) / 12);
  });
  return curve;
}
/** Applique un chemin à une fréquence (ou à la vitesse d'un son, avec base = 1). */
const follow = (param, base, curve, t0, dur) => param.setValueCurveAtTime(curve.map((r) => r * base), t0, dur);

/** Le petit bruit de l'ongle, du doigt ou du maillet au départ d'une note. */
function touch(c, t0, env, add, { freq, Q = 1, level, time = 0.025, type = 'bandpass' }) {
  const n = noise(c);
  const f = filter(c, type, freq, Q);
  const g = gain(c, 0);
  g.gain.setValueAtTime(level, t0);
  g.gain.exponentialRampToValueAtTime(0.0004, t0 + time);
  n.connect(f).connect(g).connect(env);
  add.source(n);
  add.node(f, g);
}

/** Guzheng : la main droite pince ; la main gauche appuie de l'autre côté du chevalet, et la note se plie (option `to`). */
function guzheng(midi, { dur = 1.2, vel = 0.75, to = null, ...opts } = {}) {
  const buf = stringBuffer('guzheng', midi);
  const length = Math.max(1.8, Math.min(3.8, dur + 1.6));
  return voice(opts, length, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.5, t0);
    env.gain.setTargetAtTime(0, t0 + length - 0.5, 0.11);
    const s = c.createBufferSource();
    s.buffer = buf;
    if (to != null || dur >= 0.8) {
      const d = Math.max(0.3, Math.min(dur, 2.2));
      follow(s.playbackRate, 1, path(midi, to, d, { hold: 0.18, end: 0.42, shake: dur >= 0.8 ? 0.13 : 0 }), t0, d);
    }
    // La longue caisse de paulownia, puis l'éclat du métal.
    const box = filter(c, 'peaking', 330, 0.8);
    box.gain.value = 3;
    const shine = filter(c, 'highshelf', 3200);
    shine.gain.value = 4;
    s.connect(box).connect(shine).connect(env);
    add.source(s);
    add.node(box, shine);
    touch(c, t0, env, add, { freq: 5200, Q: 1.4, level: 0.2, time: 0.018 });
  });
}

/** Guqin : la note grave et douce, et le doigt qui frotte la corde quand il glisse. */
function guqin(midi, { dur = 1.4, vel = 0.75, to = null, ...opts } = {}) {
  const buf = stringBuffer('guqin', midi);
  const length = Math.max(1.8, Math.min(3.8, dur + 1.4));
  return voice(opts, length, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.72, t0);
    env.gain.setTargetAtTime(0, t0 + length - 0.5, 0.11);
    const s = c.createBufferSource();
    s.buffer = buf;
    const d = Math.max(0.3, Math.min(dur, 2.4));
    if (to != null) follow(s.playbackRate, 1, path(midi, to, d, { hold: 0.2, end: 0.62 }), t0, d);
    else if (dur >= 1.1) follow(s.playbackRate, 1, path(midi, null, d, { shake: 0.1, rate: 3.4, from: 0.5 }), t0, d);
    const box = filter(c, 'peaking', 210, 0.9);
    box.gain.value = 3;
    s.connect(box).connect(env);
    add.source(s);
    add.node(box);
    touch(c, t0, env, add, { freq: 900, level: 0.12, time: 0.03, type: 'lowpass' });
    if (to != null) { // le doigt qui voyage sur la corde
      const n = noise(c);
      const band = filter(c, 'bandpass', 1500, 1.2);
      const g = gain(c, 0);
      g.gain.setValueAtTime(0.0001, t0 + d * 0.2);
      g.gain.linearRampToValueAtTime(0.02, t0 + d * 0.38);
      g.gain.linearRampToValueAtTime(0.0001, t0 + d * 0.62);
      n.connect(band).connect(g).connect(env);
      add.source(n);
      add.node(band, g);
    }
  });
}

/** Les sons flottants du guqin (fanyin) : le doigt effleure la corde sans appuyer, et il ne reste qu'une clochette. */
function chinePerle(midi, { dur = 1.4, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const length = Math.max(1.4, Math.min(3, dur + 1.1));
  return voice(opts, length, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * 0.42, t0 + 0.006);
    env.gain.setTargetAtTime(0, t0 + length - 0.4, 0.09);
    [[1, 0.9, 1.7], [2, 0.26, 0.8], [3, 0.12, 0.45], [4, 0.05, 0.25]].forEach(([k, a, d]) => {
      const o = osc(c, 'sine', f * k);
      const g = gain(c, a);
      g.gain.setValueAtTime(a, t0);
      g.gain.setTargetAtTime(0, t0 + 0.01, d * 0.45);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    touch(c, t0, env, add, { freq: 1800, level: 0.1, time: 0.012 });
  });
}

/** Pipa : un ongle qui part vers l'avant. Une note longue se joue en « roue » (lunzhi) : les doigts se relaient sans arrêt. */
function pipa(midi, { dur = 0.6, vel = 0.75, to = null, ...opts } = {}) {
  const buf = stringBuffer('pipa', midi);
  const GAP = 0.078;
  const f = freqOfMidi(midi);
  const strokes = dur >= 0.85 ? Math.min(36, Math.round(dur / GAP)) : 1;
  return voice(opts, Math.max(0.9, dur + 0.6), (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.62, t0);
    const box = filter(c, 'peaking', 760, 1.1);
    box.gain.value = 5;
    const thin = filter(c, 'highpass', 170, 0.6);
    box.connect(thin).connect(env);
    add.node(box, thin);
    for (let i = 0; i < strokes; i++) {
      // Tous les coups d'ongle partent ensemble, chacun retardé jusqu'à son tour.
      const s = c.createBufferSource();
      s.buffer = buf;
      if (to != null && strokes === 1) follow(s.playbackRate, 1, path(midi, to, Math.max(0.25, dur)), t0, Math.max(0.25, dur));
      const late = Math.round(i * GAP * f) / f; // un nombre entier de vibrations : les coups ne s'effacent pas entre eux
      const wait = c.createDelay(3);
      wait.delayTime.value = late;
      const at = t0 + late;
      const g = gain(c, strokes === 1 ? 1 : 0.42 + 0.3 * Math.sin((Math.PI * (i + 0.5)) / strokes) + (i ? 0 : 0.2));
      g.gain.setTargetAtTime(0, i < strokes - 1 ? at + 0.07 : Math.max(at + 0.15, t0 + dur + 0.1), i < strokes - 1 ? 0.012 : 0.09);
      s.connect(wait).connect(g).connect(box);
      add.source(s);
      add.node(wait, g);
    }
    touch(c, t0, env, add, { freq: 3300, Q: 1.2, level: 0.26, time: 0.016 });
  });
}

// ---------- Archet, flûte et orgue à bouche ----------
/** Erhu : deux cordes et un archet. Il chante du nez, comme une voix, et arrive sur ses notes en glissant. */
function erhu(midi, { dur = 0.9, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.2, dur);
  const total = dur + 0.32;
  return voice(opts, total, (c, t0, env, add) => {
    const amp = vel * 0.27;
    const rise = Math.min(0.07, dur * 0.3);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp * 0.85, t0 + rise);
    env.gain.linearRampToValueAtTime(amp, t0 + Math.max(rise + 0.02, dur * 0.55));
    env.gain.setTargetAtTime(0, t0 + dur, 0.055);
    const curve = path(midi, to, total, { scoop: 0.45, hold: 0.15, end: 0.42, shake: dur > 0.4 ? 0.2 : 0, rate: 5.7, from: 0.22 });
    const skin = filter(c, 'peaking', 980, 1.5); // la peau tendue sur la petite caisse
    skin.gain.value = 9;
    const nose = filter(c, 'peaking', 2500, 2);
    nose.gain.value = 7;
    const hp = filter(c, 'highpass', 230, 0.6);
    const lp = filter(c, 'lowpass', 5200, 0.5);
    for (const cents of [-3, 3]) {
      const o = osc(c, 'sawtooth', f);
      o.detune.value = cents;
      follow(o.frequency, f, curve, t0, total);
      const g = gain(c, 0.42);
      o.connect(g).connect(hp);
      add.source(o);
      add.node(g);
    }
    hp.connect(skin).connect(nose).connect(lp).connect(env);
    add.node(hp, skin, nose, lp);
    // Le crin de l'archet, qu'on entend respirer.
    const bow = noise(c);
    const band = filter(c, 'bandpass', 3000, 0.8);
    const g = gain(c, 0);
    g.gain.setValueAtTime(0.12, t0);
    g.gain.setTargetAtTime(0.035, t0 + 0.03, 0.05);
    bow.connect(band).connect(g).connect(env);
    add.source(bow);
    add.node(band, g);
  });
}

/** Dizi : flûte de bambou. Une peau de roseau très fine vibre sur un de ses trous : le son devient clair et pétillant. */
function dizi(midi, { dur = 0.6, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.1, dur);
  const total = dur + 0.24;
  return voice(opts, total, (c, t0, env, add) => {
    const amp = vel * 0.25;
    const rise = Math.min(0.035, dur * 0.3);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + rise);
    env.gain.setTargetAtTime(amp * 0.82, t0 + rise, 0.14);
    env.gain.setTargetAtTime(0, t0 + dur, 0.035);
    const curve = path(midi, to, total, { hold: 0.2, end: 0.5, shake: dur > 0.45 ? 0.11 : 0, rate: 5, from: 0.28 });
    [[1, 0.85], [2, 0.42], [3, 0.26], [4, 0.1], [5, 0.06]].forEach(([k, a]) => {
      const o = osc(c, 'sine', f * k);
      follow(o.frequency, f * k, curve, t0, total);
      const g = gain(c, a);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    // La membrane : un petit grésillement qui suit la note.
    const skin = osc(c, 'sawtooth', f);
    follow(skin.frequency, f, curve, t0, total);
    const hp = filter(c, 'bandpass', 4300, 0.9);
    const sg = gain(c, 0.3);
    skin.connect(hp).connect(sg).connect(env);
    add.source(skin);
    add.node(hp, sg);
    const breath = noise(c);
    const band = filter(c, 'bandpass', Math.min(5000, f * 3), 1);
    const bg = gain(c, 0);
    bg.gain.setValueAtTime(0.34, t0);
    bg.gain.setTargetAtTime(0.07, t0 + 0.025, 0.035);
    breath.connect(band).connect(bg).connect(env);
    add.source(breath);
    add.node(band, bg);
  });
}

/** Sheng : un bouquet de tuyaux, chacun avec sa languette de métal. On souffle ou on aspire : le son ne s'arrête pas. */
function sheng(midi, { dur = 1.6, vel = 0.75, to, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.2, dur);
  return voice(opts, dur + 0.3, (c, t0, env, add) => {
    const amp = vel * 0.2;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + Math.min(0.09, dur * 0.35));
    env.gain.setTargetAtTime(amp * 0.86, t0 + 0.12, 0.3);
    env.gain.setTargetAtTime(0, t0 + dur, 0.06);
    [[1, 0.8], [2, 0.5], [3, 0.42], [4, 0.24], [5, 0.2], [6, 0.12], [7, 0.1], [9, 0.05]].forEach(([k, a]) => {
      if (f * k > 6500) return;
      const o = osc(c, 'sine', f * k);
      const g = gain(c, a);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    const breath = noise(c);
    const band = filter(c, 'bandpass', 1900, 0.7);
    const g = gain(c, 0.03);
    breath.connect(band).connect(g).connect(env);
    add.source(breath);
    add.node(band, g);
  });
}

// ---------- Bronze et bois ----------
/** Bianzhong : une cloche de bronze sans battant, presque plate : son court et clair, on peut y jouer des mélodies. */
function bianzhong(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const long = Math.max(0.55, Math.min(1.5, (330 / f) ** 0.5));
  return voice(opts, 2.2 * long, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * 0.46, t0 + 0.004);
    env.gain.setValueAtTime(vel * 0.46, t0 + 2.2 * long - 0.08);
    env.gain.linearRampToValueAtTime(0.0001, t0 + 2.2 * long);
    [[1, 0.78, 1.15], [2, 0.3, 0.5], [2.99, 0.17, 0.3], [4.17, 0.13, 0.17], [5.43, 0.09, 0.1], [6.8, 0.05, 0.06]].forEach(([k, a, d]) => {
      if (f * k > 9000) return;
      const o = osc(c, 'sine', f * k);
      const g = gain(c, a);
      g.gain.setValueAtTime(a, t0);
      g.gain.setTargetAtTime(0, t0 + 0.004, d * long * 0.42);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    touch(c, t0, env, add, { freq: 1100, level: 0.2, time: 0.03, type: 'lowpass' }); // le maillet de bois
  });
}

/**
 * Les gongs de l'opéra de Pékin. En dessous de 50 : le grand (daluo), dont le son tombe juste après le coup : « cāng ».
 * Au-dessus : le petit (xiaoluo), dont le son remonte : « tái ».
 */
function chineGong(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const big = midi < 50;
  const length = big ? 1.7 : 0.75;
  const table = big
    ? [[1, 0.5, 1], [1.47, 0.42, 0.85], [1.93, 0.46, 0.75], [2.41, 0.4, 0.6], [3.12, 0.36, 0.45], [4.05, 0.3, 0.32], [5.3, 0.22, 0.22], [7.1, 0.14, 0.13]]
    : [[1, 0.8, 0.42], [1.52, 0.34, 0.28], [2.03, 0.4, 0.24], [2.94, 0.24, 0.15], [4.2, 0.14, 0.08]];
  return voice(opts, length, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (big ? 0.42 : 0.5), t0);
    env.gain.setValueAtTime(vel * (big ? 0.42 : 0.5), t0 + length - 0.08);
    env.gain.linearRampToValueAtTime(0.0001, t0 + length);
    table.forEach(([k, a, d], i) => {
      const o = osc(c, 'sine', 1);
      const hz = (big ? 262 : 700) * k;
      if (big) { // le son tombe : « cāââng »
        o.frequency.setValueAtTime(hz * 1.2, t0);
        o.frequency.setTargetAtTime(hz * 0.9, t0 + 0.02, 0.17);
      } else { // le son remonte : « tái ! »
        o.frequency.setValueAtTime(hz * 0.8, t0);
        o.frequency.setTargetAtTime(hz * 1.1, t0 + 0.01, 0.075);
      }
      const g = gain(c, 0);
      // Le métal s'ouvre : les aigus du grand gong arrivent un instant après le coup.
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(a, t0 + (big ? 0.004 + i * 0.004 : 0.003));
      g.gain.setTargetAtTime(0, t0 + (big ? 0.05 : 0.02), d * 0.42);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    touch(c, t0, env, add, big ? { freq: 1700, Q: 0.5, level: 0.5, time: 0.22 } : { freq: 2600, Q: 0.8, level: 0.3, time: 0.04 });
  });
}

/** Ban : deux planchettes de bois qui claquent. Elles donnent la pulsation. */
function chineBan(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const strong = midi < 50;
  return voice(opts, 0.2, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (strong ? 0.6 : 0.36), t0);
    for (const [hz, a, d] of strong ? [[980, 0.7, 0.07], [1510, 0.4, 0.05], [2480, 0.25, 0.03]] : [[1240, 0.6, 0.045], [2050, 0.35, 0.03]]) {
      const o = osc(c, 'sine', hz);
      const g = gain(c, a);
      g.gain.setValueAtTime(a, t0);
      g.gain.exponentialRampToValueAtTime(0.0006, t0 + d * 2.2);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    }
    touch(c, t0, env, add, { freq: 2400, Q: 0.8, level: 0.7, time: 0.022 });
  });
}

// ---------- Bruits de décor ----------
/** Un petit souffle bref : feuille, plume, eau versée… */
function puff(level, { freq, Q = 1, dur = 0.08, amount = 0.05, at = 0 }) {
  const c = getCtx();
  voice({ delay: at, quiet: true, kind: 'ambient', out: level }, dur + 0.05, (_, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amount, t0 + dur * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0003, t0 + dur);
    const n = noise(c);
    const f = filter(c, 'bandpass', freq, Q);
    n.connect(f).connect(env);
    add.source(n);
    add.node(f);
  });
}
const EVENTS = {
  // Les vers à soie croquent leurs feuilles : on dirait une petite pluie.
  chineCroque(level) { let at = 0; for (let i = 0, n = Math.round(between(9, 16)); i < n; i++) { puff(level, { freq: between(900, 1500), dur: 0.035, amount: between(0.02, 0.05), at }); at += between(0.05, 0.13); } },
  // Le canard mandarin ne fait pas « coin-coin » : il souffle un petit « houuit », tout rond.
  chineOuit(level) { const f = between(420, 520); calls(level, [[f, f * 1.7, 0.16], [f * 1.7, f * 1.35, 0.08]], { gain: 0.026, gap: -0.02 }); },
  chineClapot(level) { const f = between(230, 340); calls(level, [[f, f * 1.8, 0.07], [f * 1.4, f * 0.8, 0.1]], { gain: 0.05, gap: 0.02 }); },
  // Au théâtre : un éventail qui s'ouvre, un banc de bois.
  chineEventail(level) { for (let i = 0; i < 6; i++) puff(level, { freq: 900 + i * 90, dur: 0.03, amount: 0.045, at: i * 0.026 }); puff(level, { freq: 620, Q: 0.6, dur: 0.25, amount: 0.05, at: 0.17 }); },
  chineBanc(level) { calls(level, [[210, 170, 0.09], [150, 190, 0.12]], { type: 'triangle', gain: 0.035, gap: 0.05 }); },
  // À la maison de thé : l'eau qu'on verse (la tasse se remplit, le son monte), et une tasse qu'on repose.
  chineThe(level) { for (let i = 0; i < 14; i++) puff(level, { freq: 520 + i * 38, Q: 3, dur: 0.12, amount: 0.07, at: i * 0.085 }); },
  chineTasse(level) { const f = between(1180, 1420); calls(level, [[f, f * 0.995, 0.11], [f * 0.75, f * 0.745, 0.08]], { gain: 0.016, gap: -0.05 }); },
  // Le soir : les sauterelles chantent, tout bas et tout au loin.
  chineSauterelle(level) { for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) puff(level, { freq: 1500, Q: 4, dur: 0.035, amount: 0.05, at: k * 0.75 + i * 0.048 }); },
  chineOiseau(level) { const f = between(980, 1240); calls(level, [[f, f * 1.18, 0.1], [f * 1.18, f, 0.16]], { gain: 0.018, gap: 0.05 }); },
};
const PLACES = {
  chineJardin: { beds: (l) => { warmUp(); bed(l, 'bandpass', 700, { Q: 0.6, gain: 0.04, lfo: 0.1, depth: 0.8 }); }, events: [['chineCroque', 4, 8], ['chineOiseau', 8, 16]] },
  chineEtang: { beds: (l) => { warmUp(); bed(l, 'lowpass', 340, { gain: 0.06, lfo: 0.22, depth: 0.5 }); bed(l, 'bandpass', 1100, { Q: 0.5, gain: 0.01, lfo: 0.3 }); }, events: [['chineClapot', 2.5, 6], ['chineOuit', 8, 15]] },
  chineTheatre: { beds: (l) => { warmUp(); bed(l, 'bandpass', 380, { Q: 0.8, gain: 0.055, lfo: 0.5, depth: 0.4 }); bed(l, 'bandpass', 720, { Q: 1.1, gain: 0.018, lfo: 0.8, depth: 0.6 }); }, events: [['chineEventail', 6, 12], ['chineBanc', 7, 14]] },
  chineCascade: { beds: (l) => { warmUp(); bed(l, 'bandpass', 520, { Q: 0.4, gain: 0.075, lfo: 0.12, depth: 0.25 }); bed(l, 'bandpass', 1300, { Q: 0.5, gain: 0.02, lfo: 0.2, depth: 0.3 }); }, events: [['drip', 4, 9], ['chineOiseau', 9, 18]] },
  chineMaison: { beds: (l) => { warmUp(); bed(l, 'bandpass', 420, { Q: 0.9, gain: 0.045, lfo: 0.45, depth: 0.5 }); }, events: [['chineThe', 8, 15], ['chineTasse', 4, 9]] },
  chinePavillon: { beds: (l) => { warmUp(); bed(l, 'bandpass', 430, { Q: 0.6, gain: 0.05, lfo: 0.08, depth: 0.8 }); }, events: [['chineSauterelle', 5, 10], ['chineEventail', 14, 24]] },
};

// ---------- Les cinq notes ----------
const FIVE = [0, 2, 4, 7, 9];
/** Place d'une note dans la gamme de cinq notes (0 = Do du milieu, 5 = Do au-dessus…), ou NaN si elle n'y est pas. */
export function rung(midi) {
  const i = FIVE.indexOf((((midi - 60) % 12) + 12) % 12);
  return i < 0 ? NaN : i + 5 * Math.floor((midi - 60) / 12);
}
export const midiOfRung = (r) => 60 + FIVE[((r % 5) + 5) % 5] + 12 * Math.floor(r / 5);

// ---------- Défi 1 : la musique en chiffres (jianpu) ----------
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
/** Do sur la corde du 1, Ré sur la corde du 2… ; de combien monte la note quand la main gauche appuie (en demi-tons). */
export const PRESS = { 1: 2, 2: 2, 3: 1, 5: 2, 6: 2 };
/**
 * Lit une ligne de jianpu : « 3 5_ 6_ 1' - » → des notes, en croches. Une note vaut deux croches ; _ : une seule (elle est
 * soulignée) ; - : la note d'avant dure encore ; ' : un point au-dessus (octave aiguë) ; , : un point en dessous (octave grave).
 */
export function readJianpu(line, tonic = 60) {
  const notes = [];
  let at = 0;
  for (const token of line.trim().split(/\s+/)) {
    if (token === '-') { notes.at(-1).len += 2; notes.at(-1).dashes++; at += 2; continue; }
    const [, digit, dot, half] = /^([1-7])([',]?)(_?)$/.exec(token) || [];
    if (!digit) throw new Error(`Chiffre invalide : ${token}`);
    const octave = dot === '\'' ? 1 : dot === ',' ? -1 : 0;
    const len = half ? 1 : 2;
    notes.push({ digit: Number(digit), octave, half: !!half, dashes: 0, midi: tonic + MAJOR[digit - 1] + 12 * octave, at, len });
    at += len;
  }
  notes.beats = at;
  return notes;
}
/** Un chiffre dessiné comme sur une vraie partition : point au-dessus ou en dessous, trait pour les croches. */
const digitCell = ({ digit, octave, half, dashes }) => h('span', { class: `chine-chiffre${half ? ' demi' : ''}` },
  h('i', { class: 'haut' }, octave > 0 ? '•' : ''), h('b', {}, String(digit)), h('i', { class: 'bas' }, octave < 0 ? '•' : ''),
  Array.from({ length: dashes }, () => h('em', {}, '–')));

const DIGIT_OF = { 60: '1', 62: '2', 64: '3', 65: '4', 67: '5', 69: '6', 71: '7', 72: '1' };
function chineChiffres(api, spec, level) {
  const lines = pickLines(spec.lines[level], spec.goal);
  const midis = spec.strings[level];
  const canPress = lines.some((l) => /[47]/.test(l));
  let round = 0;
  let notes = [];
  let cells = [];
  let pos = 0;
  let misses = 0;
  let busy = true;
  let pressing = false;

  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const paper = h('div', { class: 'chine-papier', role: 'img' });
  // Le code : quel chiffre pour quelle note. Il est montré au début, puis on s'en souvient.
  const code = h('div', { class: 'chine-code' }, [[1, 60], [2, 62], [3, 64], [5, 67], [6, 69]].map(([d, m]) => h('span', { style: `--c:${STEP_COLORS[midiToNote(m).step]}` }, h('b', {}, String(d)), noteName(midiToNote(m)))));
  const codeBtn = h('button', { class: 'btn ghost', type: 'button', onclick: () => showCode(code.classList.contains('cache')) }, '👀 Voir le code');
  function showCode(on) { code.classList.toggle('cache', !on); }

  // Les cordes. Au clavier, on tape le chiffre lui-même : les cases vides gardent la place du 4 et du 7, qui n'ont pas de corde.
  const strings = [...midis].sort((a, b) => a - b).map((midi, i) => {
    const n = midiToNote(midi);
    const b = h('button', { class: 'pad', type: 'button', style: `--c:${STEP_COLORS[n.step]};--i:${i};--n:${midis.length};order:${i}`, ...onTouch(() => pluck(midi, b)) },
      h('span', { class: 'pad-body', 'aria-hidden': 'true' }), h('strong', {}, noteName(n)), h('small', {}, noteSubName(n, api.secondary)));
    return { midi, b };
  });
  const byMidi = (m) => strings.find((s) => s.midi === m)?.b;
  const blank = () => h('button', { class: 'pad', type: 'button', disabled: true, hidden: true });
  const keys = [60, 62, 64, null, 67, 69, null, 72, 57].map((m) => (m && byMidi(m)) || blank());
  const pads = h('div', { class: 'pads pads-guzheng' }, keys, strings.map((s) => s.b).filter((b) => !keys.includes(b)));

  const press = h('button', { class: 'btn chine-appui', type: 'button', 'aria-pressed': 'false', onclick: () => hold(!pressing) }, '✋ La main gauche appuie');
  function hold(on) {
    pressing = on;
    press.classList.toggle('on', on);
    press.setAttribute('aria-pressed', String(on));
    pads.classList.toggle('plie', on);
  }
  const bent = (midi) => midi + PRESS[DIGIT_OF[midi < 60 ? midi + 12 : midi]];

  function mark() { cells.forEach((c, i) => { c.classList.toggle('on', i < pos); c.classList.toggle('now', i === pos && !busy); }); }
  function start() {
    notes = readJianpu(lines[round]);
    cells = notes.map(digitCell);
    paper.setAttribute('aria-label', `Partition en chiffres : ${notes.map((n) => n.digit).join(' ')}`);
    paper.replaceChildren(h('small', {}, '1 = Do'), h('div', { class: 'chine-ligne' }, cells));
    pos = 0;
    misses = 0;
    busy = false;
    hold(false);
    showCode(level === 0 && round < 2);
    const pressed = notes.some((n) => n.digit === 4 || n.digit === 7);
    status.textContent = fr(pressed ? 'Tiens, un 4 ! Il n’a pas de corde… Comment faire ?' : round ? 'Et celle-ci ?' : 'Lis les chiffres, et joue la mélodie sur les cordes.');
    mark();
  }
  function pluck(midi, b) {
    const sounds = pressing ? bent(midi) : midi;
    playInstrument('guzheng', midi, { dur: 0.7, quiet: true, ...(pressing && { to: sounds }) });
    animate(b, 'lit');
    hold(false);
    if (busy) return;
    const want = notes[pos];
    if (sounds === want.midi) {
      pos++;
      misses = 0;
      strings.forEach((s) => s.b.classList.remove('aide'));
      press.classList.remove('aide');
      mark();
      if (pos === notes.length) solved();
      return;
    }
    misses++;
    animate(cells[pos], 'non');
    const noString = want.digit === 4 || want.digit === 7;
    const under = want.digit === 4 ? 3 : 6;
    api.bad(noString ? (misses > 1 ? `Appuie avec la main gauche, puis pince la corde du ${under} : elle va monter jusqu’au ${want.digit}.` : `Pas de corde pour le ${want.digit}… mais la main gauche peut faire monter la corde du ${under} !`)
      : want.octave && midi === want.midi - 12 * want.octave ? `Regarde le petit point ${want.octave > 0 ? 'au-dessus : c’est la note du haut' : 'en dessous : c’est la note du bas'}.`
        : misses > 1 ? 'Je te montre la corde. Retiens bien son chiffre !' : spec.hint);
    if (misses > 1) {
      showCode(true);
      byMidi(noString ? want.midi - PRESS[under] : want.midi)?.classList.add('aide');
      if (noString) press.classList.add('aide');
    }
  }
  /** La mélodie entière, avec son vrai rythme. */
  function solved() {
    busy = true;
    round++;
    status.textContent = fr('Écoute ce que tu viens de lire !');
    api.progress(round, lines.length);
    api.good();
    const step = 0.24;
    notes.forEach((n, i) => {
      const under = n.digit === 4 ? n.midi - 1 : n.digit === 7 ? n.midi - 2 : null;
      playInstrument('guzheng', under ?? n.midi, { delay: 0.8 + n.at * step, dur: n.len * step, ...(under && { to: n.midi }) });
      api.later(() => { cells.forEach((c, k) => c.classList.toggle('now', k === i)); animate(byMidi(under ?? n.midi), 'lit'); }, (0.83 + n.at * step) * 1000);
    });
    const end = 0.8 + notes.beats * step;
    api.later(() => cells.forEach((c) => c.classList.remove('now')), end * 1000);
    api.later(() => (round >= lines.length ? api.done() : start()), (end + 0.9) * 1000);
  }

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, status, paper, code, pads, canPress ? press : null, keyHint(canPress ? 'Au clavier : les chiffres ; barre d’espace = la main gauche appuie' : 'Au clavier : tape les chiffres')),
    h('div', { class: 'ex-tools' }, codeBtn));
  if (canPress) api.key(' ', (e) => { if (!e.repeat) hold(!pressing); });
  api.progress(0, lines.length);
  start();
}
/** Des lignes au hasard ; celles qui ont un 4 ou un 7 viennent en dernier. */
function pickLines(all, goal) {
  const hard = shuffle(all.filter((l) => /[47]/.test(l))).slice(0, 2);
  const easy = shuffle(all.filter((l) => !/[47]/.test(l))).slice(0, goal - hard.length);
  return [...easy, ...hard];
}

// ---------- Défi 2 : le rythme récité de l'opéra (luogu jing) ----------
/** Le grand gong (« cāng ») et le petit (« tái »), vus de face, avec leur cordon. */
export const GONG = {
  cang: '<path d="M34 26Q60 2 86 26" fill="none" stroke="#c8423a" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="68" r="46" fill="#d9a441" stroke="#8a5a1c" stroke-width="3"/><circle cx="60" cy="68" r="37" fill="none" stroke="#b98127" stroke-width="2.4"/><circle cx="60" cy="68" r="19" fill="#f2cf74" stroke="#b98127" stroke-width="2.4"/><path d="M29 56Q34 42 46 36" fill="none" stroke="#fbe9b4" stroke-width="5" stroke-linecap="round"/>',
  tai: '<circle cx="60" cy="68" r="32" fill="#e8bf62" stroke="#8a5a1c" stroke-width="3"/><circle cx="60" cy="68" r="24" fill="none" stroke="#c08a30" stroke-width="2.2"/><circle cx="60" cy="68" r="10.5" fill="#fbe3a0" stroke="#c08a30" stroke-width="2.2"/><path d="M39 60Q42 50 51 46" fill="none" stroke="#fdf1cb" stroke-width="4.4" stroke-linecap="round"/>',
};
const gongSVG = (kind) => `<svg viewBox="8 6 104 112" aria-hidden="true">${GONG[kind]}</svg>`;
export const BEATS = { cang: { say: 'cāng', sign: '仓' }, tai: { say: 'tái', sign: '台' } };
/** « C-T-C--- » → une case par pas : cāng, tái ou silence. */
export const luoguSteps = (hits) => [...hits].map((c) => (c === '-' ? null : { kind: c === 'C' ? 'cang' : 'tai' }));

function chineLuogu(api, spec, level) {
  const patterns = shuffle(spec.patterns[level]).slice(0, spec.draw);
  let round = 0;
  let keyAt = -1000;
  const hit = (kind) => {
    playInstrument('chineGong', kind === 'cang' ? 45 : 60, { quiet: true, kind: 'sfx' });
    animate(buttons[kind], 'hit');
    game.hit(kind);
  };
  const gong = (kind, label, kbd) => {
    const b = h('button', { class: `chine-gong ${kind}`, type: 'button', 'aria-label': label },
      h('span', { class: 'chine-gong-art', html: gongSVG(kind) }), h('strong', {}, BEATS[kind].say), h('small', {}, label), h('span', { class: 'kbd', 'aria-hidden': 'true' }, kbd));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!e.button) hit(kind); });
    // Clavier (Entrée) et lecteurs d'écran : un clic sans doigt ni souris.
    b.addEventListener('click', (e) => { if (e.detail === 0 && performance.now() - keyAt > 600) hit(kind); });
    return b;
  };
  const buttons = { cang: gong('cang', 'Le grand gong', 'F'), tai: gong('tai', 'Le petit gong', 'J') };
  const duo = h('div', { class: 'chine-gongs' }, buttons.cang, buttons.tai);
  // Le petit théâtre : à chaque rythme réussi, le rideau s'ouvre un peu plus, et l'acteur prend la pose.
  const actor = h('div', { class: 'chine-acteur', html: creatureSVG(spec.actor, { mood: 'happy', size: '100%' }) });
  const stage = h('div', { class: 'chine-theatre', 'aria-hidden': 'true', style: '--open:0' }, actor, h('i', { class: 'rideau gauche' }), h('i', { class: 'rideau droite' }), h('i', { class: 'fronton' }));

  const game = rhythmGame({
    later: api.later, kinds: ['tai', 'cang'], hint: spec.hint, ready: (on) => duo.classList.toggle('ready', on),
    listenText: ({ name, steps }, { left }) => (left ? `« ${name} ». Écoute, et récite : ${steps.filter(Boolean).map((s) => BEATS[s.kind].say).join(' ')}` : 'Encore une fois, récite avec les gongs !'),
    cells: ({ steps }) => steps.map((s) => h('div', { class: `chine-coup ${s ? `on ${s.kind}` : 'su'}` }, h('b', {}, s ? BEATS[s.kind].sign : '·'), h('small', {}, s ? BEATS[s.kind].say : ''))),
    guide: (i, lap, delay) => { if (i % 2 === 0) playInstrument('chineBan', i % 4 ? 60 : 45, { delay, vel: lap.mode === 'example' ? 0.24 : 0.42, quiet: true }); },
    model: (step, delay, vel) => playInstrument('chineGong', step.kind === 'cang' ? 45 : 60, { delay, vel }),
    advise: (r) => (r.swapped.length && !r.missed.length && !r.extra.length ? 'Quel bon rythme ! Mais écoute bien : le son du grand gong tombe, celui du petit remonte.' : null),
    onTrouble: api.bad,
    onWin(errors) {
      round++;
      game.status.textContent = fr(spec.poses[(round - 1) % spec.poses.length]);
      stage.style.setProperty('--open', Math.min(1, round / patterns.length + 0.08));
      animate(actor, 'pose');
      api.progress(round, patterns.length);
      api.good(undefined, errors);
      api.later(() => (round >= patterns.length ? api.done() : next()), 1900);
    },
  });
  const next = () => game.start({ name: patterns[round].name, steps: luoguSteps(patterns[round].hits), pulse: spec.pulse[level] });
  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, stage, game.status, game.lights, h('div', { class: 'rythme' }, game.grid, game.line.el), game.word, duo, keyHint('Au clavier : main gauche (F) = cāng, main droite (J) = tái')),
    h('div', { class: 'ex-tools' }, game.button));
  rhythmKeys(api.key, ...['cang', 'tai'].map((kind) => () => { keyAt = performance.now(); hit(kind); }));
  api.onCleanup(game.stop);
  api.progress(0, patterns.length);
  next();
}

// ---------- Défi 3 : ajouter des fleurs (jiahua) ----------
const ring = (n, art) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * i})">${art}</g>`).join('');
/** Les fleurs, dessinées autour du point 0,0 (rayon : 20 environ). */
export const BLOOM = {
  bouton: '<path d="M0 -15Q11 -5 8 6Q0 13 -8 6Q-11 -5 0 -15Z" fill="#d9e8b4" stroke="#7d9a4a" stroke-width="2" stroke-linejoin="round"/><path d="M0 -14Q3 -4 0 8M-9 4Q-3 6 0 12Q3 6 9 4" fill="none" stroke="#7d9a4a" stroke-width="1.8" stroke-linecap="round"/>',
  jasmin: `<g fill="#fffdf6" stroke="#b9ae86" stroke-width="1.7" stroke-linejoin="round">${ring(5, '<path d="M0 -3Q-8.5 -10 0 -20Q8.5 -10 0 -3Z"/>')}</g><circle r="4.2" fill="#ffd24a" stroke="#c79a1e" stroke-width="1.4"/>`,
  lotus: '<g fill="#ffb3cf" stroke="#cf6a96" stroke-width="1.7" stroke-linejoin="round"><path d="M0 9Q-23 8 -21 -5Q-9 -6 0 9ZM0 9Q23 8 21 -5Q9 -6 0 9Z"/><path d="M0 9Q-17 -1 -13 -14Q-2 -8 0 9ZM0 9Q17 -1 13 -14Q2 -8 0 9Z" fill="#ffc9dd"/><path d="M0 10Q-9 -4 0 -20Q9 -4 0 10Z" fill="#ffe3ed"/></g>',
  prunier: `<g fill="#f26d7d" stroke="#b03a50" stroke-width="1.7">${ring(5, '<circle cy="-11" r="7.6"/>')}</g><circle r="6" fill="#f26d7d"/><g stroke="#ffe9b0" stroke-width="1.5" stroke-linecap="round">${ring(5, '<path d="M0 -3V-11"/>')}</g><circle r="3.4" fill="#ffd24a"/>`,
};
export const flowerSVG = (kind) => `<svg viewBox="-24 -24 48 48" aria-hidden="true">${BLOOM[kind]}</svg>`;
/** Combien de notes chante chaque fleur, et ce qu'elle fait. */
export const FLOWERS = {
  bouton: { name: 'Le bouton', notes: 1, say: 'une seule note, toute simple' },
  jasmin: { name: 'Le jasmin', notes: 2, say: 'la note se dit deux fois' },
  lotus: { name: 'Le lotus', notes: 3, say: 'une vague : la note monte chez sa voisine, et revient' },
  prunier: { name: 'Le prunier', notes: 4, say: 'quatre petites notes qui courent vers la suivante' },
};
/**
 * Fait chanter une fleur sur une note de la mélodie nue (quatre petits temps).
 * La première note est toujours celle du bouton : la mélodie reste cachée dessous. next : la note du bouton suivant.
 */
export function petals(kind, midi, next = midi) {
  const at = (r) => midiOfRung(r);
  const r = rung(midi);
  if (kind === 'jasmin') return [[midi, 2], [midi, 2]];
  if (kind === 'lotus') return [[midi, 1], [at(r + 1), 1], [midi, 2]];
  if (kind !== 'prunier') return [[midi, 4]];
  // Trois pas pour arriver juste à côté de la note suivante, sans la jouer d'avance ni piétiner.
  const goal = Number.isNaN(rung(next)) ? rung(next - 1) : rung(next); // le 4 et le 7 : on vise la corde juste en dessous
  let best = null;
  for (let way = 0; way < 8; way++) {
    const steps = [0, 1, 2].map((b) => (way & (1 << b) ? 1 : -1));
    const line = steps.reduce((l, s) => [...l, l.at(-1) + s], [r]);
    const last = line.at(-1);
    let cost = 6 * Math.abs(Math.abs(last - goal) - 1);
    if (last === goal) cost += 9;
    if (line.at(-2) === goal) cost += 1;
    cost += 1.5 * steps.filter((s, i) => i && s !== steps[i - 1]).length;
    if (Math.min(...line) < -2 || Math.max(...line) > 9) cost += 20;
    if (!best || cost < best.cost) best = { cost, line };
  }
  return best.line.map((x) => [at(x), 1]);
}
/** La branche entière : les notes, chacune avec le rang de son bouton. buds : [note…] ; kinds : [fleur…]. */
export function singBranch(buds, kinds) {
  const notes = buds.flatMap((midi, bud) => {
    let at = bud * 4;
    return petals(kinds[bud], midi, buds[bud + 1]).map(([m, len], i) => { const n = { midi: m, at, len, bud, first: !i }; at += len; return n; });
  });
  notes.beats = buds.length * 4 + 2;
  notes.at(-1).len = 6;
  return notes;
}
/**
 * Fait fleurir une mélodie écrite (durées en pulsations), comme les musiciens des maisons de thé : la mélodie nue reste
 * dessous, chaque note longue s'orne. much : 0 (nue), 1 (quelques fleurs), 2 (toutes les fleurs).
 */
export function bloom(phrase, much) {
  const out = [];
  phrase.forEach((n, i) => {
    const next = phrase[i + 1]?.midi ?? n.midi;
    const push = (list) => { const all = list.reduce((s, [, l]) => s + l, 0); let at = n.at; for (const [midi, l] of list) { const len = (l / all) * n.len; out.push({ ...n, midi, at, len, to: undefined }); at += len; } };
    const last = i === phrase.length - 1;
    if (!much || last || Number.isNaN(rung(n.midi))) out.push(n);
    else if (n.len >= 3) push([...petals('lotus', n.midi), ...petals(much > 1 ? 'prunier' : 'bouton', n.midi, next)]);
    else if (n.len === 2) push(petals(much > 1 ? 'prunier' : i % 2 ? 'jasmin' : 'lotus', n.midi, next));
    else if (much > 1 && n.len === 1 && i % 2) push(petals('jasmin', n.midi));
    else out.push(n);
  });
  out.beats = phrase.beats;
  return out;
}

function chineFleurs(api, spec, level) {
  const { unit, kinds, flowers } = spec.levels[level];
  const branches = shuffle(spec.branches[level]).slice(0, flowers.length);
  let round = 0;
  let buds = [];
  let wanted = [];
  let mine = [];
  let misses = 0;
  let busy = true;
  let timers = [];
  let els = [];

  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const branch = h('div', { class: 'chine-branche' });
  const hers = h('button', { class: 'btn ghost', type: 'button', onclick: () => sing(wanted, 'Écoute la branche de Huahua…') }, '🐦 Huahua');
  const own = h('button', { class: 'btn ghost', type: 'button', onclick: () => sing(mine, 'Voilà la tienne…') }, '🎵 La mienne');
  const check = h('button', { class: 'btn big good', type: 'button', onclick: () => compare() }, 'C’est la même !');
  // Le panier : ce que chante chaque fleur, pour réécouter quand on veut.
  const basket = h('div', { class: 'chine-panier' }, kinds.map((k) => h('button', { class: 'chine-sorte', type: 'button', title: FLOWERS[k].say, onclick: () => { quiet(); petals(k, 67, 72).reduce((at, [m, len]) => { playInstrument('dizi', m, { delay: at * unit, dur: len * unit * 0.88, quiet: true }); return at + len; }, 0); } },
    h('span', { html: flowerSVG(k) }), h('strong', {}, FLOWERS[k].name), h('small', {}, `${FLOWERS[k].notes} note${FLOWERS[k].notes > 1 ? 's' : ''}`))));

  function quiet() {
    stopMusic();
    timers.splice(0).forEach(clearTimeout);
    els.forEach((el) => el.classList.remove('now'));
  }
  /** Joue une branche ; les boutons s'allument l'un après l'autre. up : 12 pour chanter une octave au-dessus de l'erhu. */
  function sing(list, text, after, up = 0) {
    quiet();
    if (text) status.textContent = fr(text);
    const notes = singBranch(buds, list);
    for (const n of notes) {
      playInstrument('dizi', n.midi + up, { delay: 0.15 + n.at * unit, dur: n.len * unit * 0.88 });
      if (n.first) timers.push(api.later(() => els.forEach((el, i) => el.classList.toggle('now', i === n.bud)), (0.18 + n.at * unit) * 1000));
    }
    timers.push(api.later(() => {
      els.forEach((el) => el.classList.remove('now'));
      if (after) after(); else if (!busy) status.textContent = fr('Touche un bouton pour changer sa fleur.');
    }, (0.15 + notes.beats * unit) * 1000));
  }
  function draw(i) {
    const el = els[i];
    const kind = mine[i];
    el.querySelector('.chine-fleur').innerHTML = i === buds.length - 1 ? '🏠' : flowerSVG(kind);
    el.setAttribute('aria-label', `${noteName(midiToNote(buds[i]))} : ${i === buds.length - 1 ? 'la fin' : FLOWERS[kind].name.toLowerCase()}`);
  }
  /** Toucher un bouton : il devient la fleur suivante, et la chante. */
  function turn(i) {
    if (busy) return;
    quiet();
    mine[i] = kinds[(kinds.indexOf(mine[i]) + 1) % kinds.length];
    els[i].classList.remove('doute');
    els[i].querySelector('.chine-compte').textContent = '';
    draw(i);
    animate(els[i], 'eclot');
    petals(mine[i], buds[i], buds[i + 1]).reduce((at, [m, len]) => { playInstrument('dizi', m, { delay: at * unit, dur: len * unit * 0.88, quiet: true }); return at + len; }, 0);
  }
  function start() {
    const line = branches[round];
    buds = line;
    const free = buds.length - 1;
    const spots = new Set(shuffle([...Array(free).keys()]).slice(0, Math.min(flowers[round], free)));
    const real = kinds.filter((k) => k !== 'bouton');
    let last = '';
    // Toutes les sortes de fleurs servent, et deux voisines ne sont pas pareilles quand on a le choix.
    const pool = shuffle([...real, ...real]);
    wanted = buds.map((_, i) => {
      if (!spots.has(i)) { last = ''; return 'bouton'; }
      const k = pool.findIndex((x) => x !== last);
      last = pool.splice(Math.max(0, k), 1)[0] || real[0];
      return last;
    });
    mine = buds.map(() => 'bouton');
    misses = 0;
    busy = true;
    const low = Math.min(...buds.map(rung));
    const high = Math.max(...buds.map(rung));
    const y = (m) => 58 - (46 * (rung(m) - low)) / Math.max(1, high - low);
    const x = (i) => ((i + 0.5) / buds.length) * 100;
    els = buds.map((m, i) => {
      const n = midiToNote(m);
      const home = i === buds.length - 1;
      return h('button', { class: `pad chine-bouton${home ? ' maison' : ''}`, type: 'button', disabled: home, style: `--c:${STEP_COLORS[n.step]};--y:${y(m).toFixed(1)}%`, onclick: () => turn(i) },
        h('span', { class: 'chine-fleur' }), h('strong', {}, noteName(n)), h('b', { class: 'chine-compte', 'aria-hidden': 'true' }));
    });
    // La branche passe sous chaque bouton : elle monte et descend comme la mélodie.
    const pts = buds.map((m, i) => [x(i), y(m) + 19]);
    const d = pts.map(([a, b], i) => (i ? `S${(a - 6).toFixed(1)} ${b.toFixed(1)} ${a.toFixed(1)} ${b.toFixed(1)}` : `M-2 ${(b + 8).toFixed(1)}Q${(a / 2).toFixed(1)} ${(b + 6).toFixed(1)} ${a.toFixed(1)} ${b.toFixed(1)}`)).join('');
    branch.replaceChildren(
      h('div', { class: 'chine-bois', 'aria-hidden': 'true', html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#8a6148" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>` }), ...els);
    buds.forEach((_, i) => draw(i));
    check.disabled = own.disabled = true;
    sing(wanted, round ? 'Une autre branche ! Écoute Huahua…' : 'Écoute Huahua : où met-elle des fleurs ?', () => {
      busy = false;
      check.disabled = own.disabled = false;
      status.textContent = fr(`À toi ! Il y a ${flowers[round] > 1 ? `${Math.min(flowers[round], free)} fleurs` : 'une fleur'} à trouver. Touche les boutons.`);
    });
  }
  function compare() {
    if (busy) return;
    quiet();
    const wrong = mine.flatMap((k, i) => (k === wanted[i] ? [] : [i]));
    if (!wrong.length) { solved(); return; }
    misses++;
    const many = wrong.length > 1;
    status.textContent = fr(many ? `${wrong.length} boutons ne sont pas pareils.` : 'Un seul bouton n’est pas pareil !');
    if (misses > 1) wrong.forEach((i) => els[i].classList.add('doute'));
    if (misses > 2) wrong.forEach((i) => { els[i].querySelector('.chine-compte').textContent = String(FLOWERS[wanted[i]].notes); });
    api.bad(misses > 2 ? 'Le petit chiffre te dit combien de notes chante la fleur que tu cherches.' : misses > 1 ? `Écoute bien quand ${many ? 'ces boutons-là s’allument' : 'ce bouton-là s’allume'} : combien de notes entends-tu ?` : `Compte les notes sur chaque bouton : ${kinds.map((k) => `${FLOWERS[k].notes} pour ${FLOWERS[k].name.toLowerCase()}`).join(', ')}.`);
    timers.push(api.later(() => sing(wanted, 'Réécoute celle de Huahua…'), 1500));
  }
  /** Gagné : la mélodie nue et la mélodie fleurie chantent ensemble, comme à la maison de thé. */
  function solved() {
    busy = true;
    check.disabled = own.disabled = true;
    round++;
    misses = 0;
    api.progress(round, branches.length);
    api.good();
    els.forEach((el, i) => { el.classList.remove('doute'); timers.push(api.later(() => animate(el, 'eclot'), 90 * i)); });
    status.textContent = fr('Maintenant, tous ensemble : l’erhu joue la mélodie nue, et la flûte joue tes fleurs !');
    timers.push(api.later(() => {
      for (const n of singBranch(buds, buds.map(() => 'bouton'))) playInstrument('erhu', n.midi, { delay: 0.15 + n.at * unit, dur: n.len * unit * 0.95, vel: 0.62 });
      sing(mine, null, () => (round >= branches.length ? api.done() : start()), 12);
    }, 900));
  }

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, status, branch, basket, keyHint('Au clavier : les chiffres changent les fleurs')),
    h('div', { class: 'ex-tools' }, hers, own, check));
  api.key(' ', () => { if (!busy) sing(wanted, 'Écoute la branche de Huahua…'); });
  api.onCleanup(quiet);
  api.progress(0, branches.length);
  api.later(start, 400);
}

// ---------- Tenue : le bonnet-tigre des petits enfants ----------
const TIGER = `<g stroke-linejoin="round" stroke-linecap="round">
  <path d="M27 34Q22 14 34 12Q46 13 47 27ZM93 34Q98 14 86 12Q74 13 73 27Z" fill="#e8434a" stroke="#9c2430" stroke-width="2.2"/><path d="M31 30Q28 19 35 18Q42 19 43 27ZM89 30Q92 19 85 18Q78 19 77 27Z" fill="#ffd24a"/>
  <path d="M18 60Q17 27 60 25Q103 27 102 60Q92 52 80 53Q60 49 40 53Q28 52 18 60Z" fill="#e8434a" stroke="#9c2430" stroke-width="2.4"/>
  <path d="M18 60Q28 52 40 53Q60 49 80 53Q92 52 102 60L101 53Q90 46 78 47Q60 43.5 42 47Q30 46 19 53Z" fill="#fffaf0" stroke="#cdb894" stroke-width="1.4"/>
  <path d="M53 28.5H67M54.5 33H65.5M53 37.5H67M60 28.5V37.5" stroke="#ffd24a" stroke-width="2.4" fill="none"/>
  <g><circle cx="41" cy="38" r="5.6" fill="#fffaf0" stroke="#3b3355" stroke-width="1.5"/><circle cx="79" cy="38" r="5.6" fill="#fffaf0" stroke="#3b3355" stroke-width="1.5"/><circle cx="42" cy="38.6" r="2.7" fill="#3b3355"/><circle cx="78" cy="38.6" r="2.7" fill="#3b3355"/><path d="M34 31Q40 27 47 31M86 31Q80 27 73 31" stroke="#3fa06a" stroke-width="2.6" fill="none"/></g>
  <path d="M56 41Q60 39.5 64 41Q63 44.5 60 45Q57 44.5 56 41Z" fill="#ffd24a" stroke="#a87412" stroke-width="1.1"/>
  <path d="M25 47L31 44M95 47L89 44M24 42L29.5 39.5M96 42L90.5 39.5" stroke="#ffd24a" stroke-width="2.2"/>
  <g fill="#ffd24a" stroke="#b98a18" stroke-width="1.2"><circle cx="18" cy="62" r="3.6"/><circle cx="102" cy="62" r="3.6"/></g><path d="M18 66V74M102 66V74" stroke="#3fa06a" stroke-width="3.4"/>
</g>`;

// ---------- Style ----------
const css = `
/* Guzheng : des cordes sur une table claire, chacune sur son chevalet ; les chevalets dessinent un vol d'oies. */
.pads-guzheng { gap: 0; padding: 0 10px; background: linear-gradient(#5d3a25 0 10px, #e9c78d 10px calc(100% - 10px), #5d3a25 calc(100% - 10px)) top / 100% var(--len) no-repeat; border-radius: 16px; }
.pads-guzheng .pad { max-width: none; }
.pads-guzheng .pad-body { height: var(--len); position: relative; background: linear-gradient(var(--c), var(--c)) center / calc(7px - var(--i) * 0.5px) 100% no-repeat; }
.pads-guzheng .pad-body::before { content: ''; position: absolute; left: calc(50% + 1px); top: 0; width: 2px; height: 100%; background: rgba(255,255,255,.55); }
.pads-guzheng .pad-body::after { content: ''; position: absolute; left: 50%; top: calc(20% + var(--i) * 8%); width: 24px; height: 17px; transform: translateX(-50%); background: #4b2c1c; clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%); }
.pads-guzheng .pad.aide .pad-body { box-shadow: inset 0 0 0 4px var(--good); border-radius: 12px; }
.pads-guzheng.plie .pad-body { background-color: rgba(31,154,120,.16); }
/* Guqin : une longue table de laque sombre, les points de nacre, et sept cordes posées à plat. */
.pads-guqin { gap: 0; }
.pads-guqin .pad { max-width: none; }
.pads-guqin .pad-body { height: 128px; background:
  radial-gradient(circle at 50% 15px, #fff7de 0 5px, transparent 5.6px),
  repeating-linear-gradient(transparent 0 11.4px, rgba(255,246,222,.85) 11.4px 13px) 0 30px / 100% 88px no-repeat,
  radial-gradient(circle at 50% 74px, var(--c) 0 14px, #fff 14px 17px, transparent 17.6px),
  linear-gradient(#5b2f27, #351a1b); }
.pads-guqin .pad:first-of-type .pad-body { border-radius: 34px 0 0 26px; }
.pads-guqin .pad:last-of-type .pad-body { border-radius: 0 12px 12px 0; }
/* Erhu : un long manche mince, sans touche ni cases, et deux cordes que l'on effleure en l'air. */
.pads-erhu { gap: 0; width: min(100%, 620px); }
.pads-erhu .pad { max-width: none; }
.pads-erhu .pad-body { height: 96px; background:
  radial-gradient(circle at 50% 30px, var(--c) 0 14px, #fff 14px 17px, transparent 17.6px),
  linear-gradient(#a7adbd, #a7adbd) 0 24px / 100% 2.5px no-repeat, linear-gradient(#a7adbd, #a7adbd) 0 34px / 100% 4px no-repeat,
  linear-gradient(#8a4630, #5d2b20) 0 62px / 100% 22px no-repeat; }
.pads-erhu .pad:first-of-type .pad-body { border-radius: 12px 0 0 12px; }
/* Dizi : un seul tube de bambou, avec ses trous et ses anneaux de fil rouge. */
.pads-dizi { gap: 0; width: min(100%, 620px); }
.pads-dizi .pad { max-width: none; }
.pads-dizi .pad-body { height: 74px; background:
  radial-gradient(circle at 50% 50%, #3d2714 0 9px, var(--c) 9.5px 15px, #fff 15.5px 17.5px, transparent 18px),
  linear-gradient(90deg, #b8433c, #b8433c) 0 0 / 5px 100% no-repeat,
  linear-gradient(#f1d896, #e0b75f 45%, #b98635); }
.pads-dizi .pad:first-of-type .pad-body { border-radius: 14px 0 0 14px; }
.pads-dizi .pad:last-of-type .pad-body { border-radius: 0 14px 14px 0; }
/* Bianzhong : deux touches voisines sont une seule cloche. On la frappe au milieu, ou sur le côté. */
.pads-bianzhong { --k: 0; gap: 0; padding-top: 16px; background: linear-gradient(#a33b32, #7d2622) top / 100% 15px no-repeat; border-radius: 8px; }
.pads-bianzhong .pad { max-width: 92px; } .pads-bianzhong .pad:nth-of-type(n+3) { --k: 1; } .pads-bianzhong .pad:nth-of-type(n+5) { --k: 2; }
.pads-bianzhong .pad-body { height: calc(var(--len) * (0.98 - var(--k) * 0.13)); position: relative; background: radial-gradient(circle at 50% 50%, #dcebc6 0 3.6px, #39705a 4px 5px, transparent 5.4px) 0 12% / 33.3% 17%, linear-gradient(transparent 56%, #39705a 56% 58%, transparent 58% 92%, #39705a 92%), linear-gradient(90deg, var(--a), var(--b)); background-repeat: repeat-x, no-repeat, no-repeat; }
.pads-bianzhong .pad:nth-of-type(odd) .pad-body { --a: #3f7a63; --b: #86c2a4; margin-left: 8px; width: calc(100% - 8px); clip-path: polygon(24% 0, 100% 0, 100% 90%, 62% 92.5%, 30% 96%, 0 100%); }
.pads-bianzhong .pad:nth-of-type(even) .pad-body { --a: #86c2a4; --b: #3f7a63; margin-right: 8px; width: calc(100% - 8px); clip-path: polygon(0 0, 76% 0, 100% 100%, 70% 96%, 38% 92.5%, 0 90%); }
.pads-bianzhong .pad-body::after { content: ''; position: absolute; bottom: 14%; width: 30px; height: 30px; border-radius: 50%; background: var(--c); border: 3px solid #fff; box-sizing: border-box; }
.pads-bianzhong .pad:nth-of-type(odd) .pad-body::after { right: 4px; }
.pads-bianzhong .pad:nth-of-type(even) .pad-body::after { right: 9px; }

/* Le rouleau : dessiné à l'encre pâle ; chaque étape réussie lui rend un peu de ses couleurs. */
.chine-teinte { opacity: 0; transition: opacity 1.6s ease-in; }
.adv-map.finished .chine-teinte, .adv-card-art.finished .chine-teinte, .adv-main:has(.adv-award) .chine-teinte, .adv-scene-art.reussie .chine-teinte, .adv-card-art .chine-t1, .adv-card-art .chine-t2 { opacity: 1; }
${[1, 2, 3, 4, 5, 6].map((i) => `.adv-map:has(.adv-node:nth-of-type(${i}).done) .chine-t${i} { opacity: 1; }`).join('\n')}

/* Défi des chiffres : une feuille de papier, et le code. */
.chine-papier { position: relative; width: min(100%, 560px); padding: 30px 14px 12px; border-radius: 10px; background: #fffaf0; border: 2px solid #e3d3b2; box-shadow: 0 3px 0 #e3d3b2; }
.chine-papier > small { position: absolute; top: 6px; left: 12px; font-weight: 800; color: #9a8455; }
.chine-ligne { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px clamp(5px, 2.2vw, 15px); }
.chine-chiffre { position: relative; display: grid; grid-template: 14px auto 14px / auto; justify-items: center; font-size: clamp(1.7rem, 7.4vw, 2.5rem); line-height: 1; padding: 0 5px 2px; border-radius: 10px; color: #5a4b3a; }
.chine-chiffre b { grid-row: 2; font-weight: 800; }
.chine-chiffre i { font-style: normal; font-size: 1.05rem; line-height: 14px; height: 14px; }
.chine-chiffre i.haut { grid-row: 1; } .chine-chiffre i.bas { grid-row: 3; }
.chine-chiffre em { grid-row: 2; font-style: normal; color: #a99a7c; margin-left: 7px; }
.chine-chiffre.demi b { border-bottom: 4px solid currentColor; padding-bottom: 1px; }
.chine-chiffre.on { color: #1f9a78; }
.chine-chiffre.now { background: #ffeaa8; }
.chine-chiffre.non { animation: shake 0.4s; }
.chine-code { display: flex; gap: clamp(6px, 2vw, 14px); justify-content: center; flex-wrap: wrap; font-weight: 800; }
.chine-code span { display: flex; align-items: center; gap: 6px; } .chine-code b { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; background: var(--c); color: #fff; }
.chine-code.cache { visibility: hidden; }
@media (max-width: 480px) { .chine-code { gap: 5px; flex-wrap: nowrap; font-size: 0.94rem; } .chine-code span { gap: 4px; } .chine-code b { width: 25px; height: 25px; } }
.chine-appui { --c: #1f9a78; min-height: 58px; }
.chine-appui.on { background: #ffd76a; color: #6b4a00; box-shadow: 0 1px 0 #d8a62c; transform: translateY(4px); }
.chine-appui.aide { outline: 4px solid var(--good); outline-offset: 3px; }

/* Défi de l'opéra : le petit théâtre, le rythme récité, et les deux gongs. */
.chine-theatre { position: relative; width: min(100%, 330px); height: 118px; overflow: hidden; border-radius: 16px 16px 8px 8px; background: linear-gradient(#ffe3a8 0 78%, #b5754a 78%); border: 4px solid #8f2b2b; }
.chine-acteur { position: absolute; left: 50%; bottom: 0; width: 98px; margin-left: -49px; }
.chine-acteur svg { width: 100%; height: auto; display: block; }
.chine-acteur.pose { animation: chinePose 1.5s ease-out; }
@keyframes chinePose { 0% { transform: none; } 18% { transform: translateY(-14px) rotate(-14deg); } 34% { transform: translateY(0) rotate(-14deg); } 52% { transform: translateY(-14px) rotate(14deg); } 68%, 90% { transform: rotate(12deg); } 100% { transform: none; } }
.chine-theatre .rideau { position: absolute; top: 0; bottom: 0; width: 51%; background: repeating-linear-gradient(90deg, #d5433f 0 11px, #b7302f 11px 22px); transition: transform 1s ease-in-out; }
.chine-theatre .rideau.gauche { left: 0; transform: translateX(calc(var(--open) * -78%)); border-right: 4px solid #ffd24a; }
.chine-theatre .rideau.droite { right: 0; transform: translateX(calc(var(--open) * 78%)); border-left: 4px solid #ffd24a; }
.chine-theatre .fronton { position: absolute; inset: 0 0 auto; height: 15px; background: radial-gradient(circle at 50% 0, #ffd24a 0 10px, #1f9a78 10.5px 13px, transparent 13.5px) 0 0 / 30px 15px; }
.chine-coup { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; border-radius: 12px; padding: 5px 0 3px; font-weight: 800; line-height: 1.15; }
.chine-coup b { display: grid; place-items: center; width: clamp(28px, 8.4vw, 44px); aspect-ratio: 1; border-radius: 50%; font-size: clamp(0.95rem, 4vw, 1.35rem); font-family: "Hiragino Sans", "Noto Sans SC", "PingFang SC", sans-serif; }
.chine-coup.cang b { background: #c8423a; color: #fff; } .chine-coup.tai b { background: #ffe08a; color: #6b4a00; transform: scale(0.82); }
.chine-coup.su b { color: #b9b1cf; }
.chine-coup small { min-height: 1.2em; font-size: clamp(0.68rem, 2.9vw, 0.88rem); color: var(--ink-soft); }
.chine-coup.now { background: #ffeaa8; }
.chine-gongs { display: flex; align-items: flex-end; justify-content: center; gap: clamp(14px, 6vw, 44px); touch-action: none; border-radius: 26px; padding: 6px 14px; }
.chine-gong { position: relative; border: 0; background: none; padding: 0; display: flex; flex-direction: column; align-items: center; font-weight: 800; color: inherit; line-height: 1.2; touch-action: none; user-select: none; -webkit-user-select: none; }
.chine-gong-art svg { display: block; } .chine-gong.cang .chine-gong-art svg { width: 138px; height: 148px; } .chine-gong.tai .chine-gong-art svg { width: 112px; height: 120px; }
.chine-gong strong { font-size: 1.3rem; } .chine-gong small { color: var(--ink-soft); font-size: 0.86rem; }
.chine-gong .kbd { position: absolute; top: 0; right: 0; min-width: 28px; padding: 3px 7px; border-radius: 8px; background: #fff; border: 2px solid #ded5ee; font-size: 0.85rem; }
@media (hover: none) { .chine-gong .kbd { display: none; } }
.chine-gongs.ready { box-shadow: 0 0 0 5px #ffd76a; }
.chine-gong.hit .chine-gong-art { animation: chineGong 0.32s; }
@keyframes chineGong { 0% { transform: scale(0.93); } 30% { transform: rotate(4deg); } 65% { transform: rotate(-3deg); } 100% { transform: none; } }
@media (max-width: 480px) { .chine-theatre { height: 82px; } .chine-acteur { width: 66px; margin-left: -33px; } .chine-gong.cang .chine-gong-art svg { width: 108px; height: 116px; } .chine-gong.tai .chine-gong-art svg { width: 90px; height: 96px; } }

/* Défi des fleurs : la branche monte et descend comme la mélodie. */
.chine-branche { position: relative; display: flex; width: min(100%, 640px); height: 212px; }
.chine-bois { position: absolute; inset: 0; } .chine-bois svg { width: 100%; height: 100%; display: block; overflow: visible; }
.chine-branche { --f: clamp(44px, 12vw, 66px); }
.pad.chine-bouton { position: relative; max-width: none; height: 100%; }
.chine-fleur { position: absolute; top: var(--y); left: 50%; margin-left: calc(var(--f) / -2); display: grid; place-items: center; width: var(--f); height: var(--f); border-radius: 50%; }
.chine-fleur svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 2px 0 rgba(90, 60, 40, 0.18)); }
.chine-bouton.maison .chine-fleur { font-size: 1.7rem; }
.chine-bouton.maison:disabled { opacity: 1; color: inherit; }
.chine-bouton strong { position: absolute; top: calc(var(--y) + var(--f) + 8px); left: 50%; transform: translateX(-50%); padding: 1px 9px; border-radius: 999px; background: color-mix(in srgb, var(--c) 30%, white); font-size: clamp(0.85rem, 3.4vw, 1.05rem); }
.chine-bouton.now .chine-fleur { background: #ffeaa8; box-shadow: 0 0 0 5px #ffeaa8; }
.chine-bouton.doute .chine-fleur { animation: chineDoute 0.7s infinite; }
.chine-bouton.eclot .chine-fleur { animation: pop 0.35s; }
@keyframes chineDoute { 25% { transform: rotate(-9deg); } 75% { transform: rotate(9deg); } }
.chine-compte { position: absolute; top: calc(var(--y) - 6px); left: calc(50% + var(--f) / 3); min-width: 26px; border-radius: 999px; background: var(--ink); color: #fff; font-size: 0.95rem; line-height: 26px; }
.chine-compte:empty { display: none; }
.chine-panier { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.chine-sorte { display: flex; flex-direction: column; align-items: center; width: 92px; padding: 6px 4px; border: 2px solid var(--line, #e6def3); border-radius: 16px; background: #fffaf0; font-weight: 800; color: inherit; line-height: 1.15; }
.chine-sorte svg { width: 44px; height: 44px; display: block; } .chine-sorte strong { font-size: 0.82rem; } .chine-sorte small { color: var(--ink-soft); font-size: 0.8rem; }
@media (max-width: 420px) { .chine-panier { gap: 5px; } .chine-sorte { width: 66px; padding: 5px 2px; } .chine-sorte strong { font-size: 0.74rem; } .chine-branche { height: 190px; } }
`;

registerKit({
  id: 'chine',
  instruments: { guzheng, guqin, chinePerle, pipa, erhu, dizi, sheng, bianzhong, chineGong, chineBan },
  // Les cinq notes, selon celle qui sert de maison : gong (Do), zhi (Sol), yu (La).
  modes: { chineModeGong: [0, 2, 4, 7, 9], chineModeZhi: [0, 2, 5, 7, 9], chineModeYu: [0, 3, 5, 7, 10] },
  events: EVENTS,
  places: PLACES,
  accessory: { id: 'chineTigre', name: 'Bonnet-tigre', coversEyes: true, svg: TIGER },
  memory: {
    sounds: [{ id: 'guzheng', name: 'Guzheng', unlock: ['chine', 'murier'] }, { id: 'bianzhong', name: 'Cloches de bronze', unlock: ['chine', 'etang'] }],
    levels: [{ id: 'chineZhi', name: 'Les cinq notes de Sol', desc: '6 notes : Sol La Do Ré Mi Sol', midis: [55, 57, 60, 62, 64, 67], sound: 'guzheng', style: 'vif', lights: 'first', color: '#1f9a78', unlock: ['chine', 'murier'] }],
  },
  challenges: { chineChiffres, chineLuogu, chineFleurs },
  rhythms: ['chineLuogu'],
  css,
});
