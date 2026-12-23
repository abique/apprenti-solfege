// Kit de l'aventure « Le palais des ragas » (voir ../kit.js) : instruments de l'Inde du Nord, gammes, bruits de décor,
// guirlande, et deux défis inédits : « indeTala » (suivre un cycle avec les mains : frapper, ou faire le geste vide) et
// « indeTihai » (trouver où commencer une phrase dite trois fois pour retomber pile sur le premier temps).
import { registerKit } from '../kit.js';
import { getCtx, stopMusic } from '../../audio.js';
import { voice, osc, gain, filter, noise, playInstrument } from '../../instruments.js';
import { bed, between, calls } from '../../ambience.js';
import { freqOfMidi } from '../../music.js';
import { h, fr, animate } from '../../ui.js';

// ---------- Cordes au son qui « bourdonne » ----------
/**
 * Corde pincée sur un chevalet plat et large (sitar, tanpura) : elle frôle le chevalet, et le son « zzz » doucement.
 * On additionne les harmoniques ; une bosse de brillance descend des aigus vers les graves pendant que la note s'éteint.
 * Fonction pure, juste par construction, pour pouvoir la vérifier dans les tests.
 */
export function buzzSamples(sampleRate, midi, { seconds, decay, damp, pluck, buzz, from, to, sweep, width, attack = 0.002, top = 9000 }) {
  const f = freqOfMidi(midi);
  const out = new Float32Array(Math.floor(sampleRate * seconds));
  const count = Math.max(4, Math.min(34, Math.floor(Math.min(top, sampleRate * 0.42) / f)));
  const BLOCK = 64;
  for (let k = 1; k <= count; k++) {
    const w = (2 * Math.PI * f * k) / sampleRate;
    const base = Math.abs(Math.sin(Math.PI * k * pluck)) / k ** 1.05;
    const level = (t) => base * Math.exp((-t * (1 + damp * (k - 1))) / decay)
      + (buzz / Math.sqrt(k)) * Math.exp((-t * 1.5) / decay) * Math.exp(-(((k - to - (from - to) * Math.exp(-t / sweep)) / width) ** 2));
    // Les harmoniques ne partent pas ensemble : le son est plein, sans claquement.
    const phase = (-Math.PI * k * (k - 1)) / count;
    const turn = 2 * Math.cos(w);
    let s1 = Math.sin(phase - w);
    let s2 = Math.sin(phase - 2 * w);
    let a = level(0);
    for (let i = 0; i < out.length; i += BLOCK) {
      const b = level((i + BLOCK) / sampleRate);
      const step = (b - a) / BLOCK;
      const end = Math.min(BLOCK, out.length - i);
      for (let j = 0; j < end; j++) {
        const s = turn * s1 - s2;
        s2 = s1;
        s1 = s;
        out[i + j] += s * (a + step * j);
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

export const BUZZ = {
  sitar: { seconds: 2.8, decay: 0.95, damp: 0.1, pluck: 0.11, buzz: 0.55, from: 20, to: 4, sweep: 0.2, width: 3.4 },
  tanpura: { seconds: 5.2, decay: 2.3, damp: 0.03, pluck: 0.27, buzz: 0.42, from: 17, to: 3, sweep: 1.3, width: 3, attack: 0.025, top: 6500 },
};
const buffers = new Map();
function stringBuffer(c, name, midi) {
  const key = `${name}${midi}`;
  if (!buffers.has(key)) {
    const data = buzzSamples(c.sampleRate, midi, BUZZ[name]);
    const buf = c.createBuffer(1, data.length, c.sampleRate);
    buf.copyToChannel(data, 0);
    buffers.set(key, buf);
  }
  return buffers.get(key);
}
/** Prépare les cordes les plus jouées, une par une, pendant qu'on regarde le décor : le premier accord part sans attendre. */
let warmed = false;
function warmUp() {
  if (warmed) return;
  warmed = true;
  const todo = [['tanpura', 55], ['tanpura', 60], ['tanpura', 48], ...[60, 62, 64, 67, 69, 72, 57, 74, 76, 79].map((m) => ['sitar', m])];
  const next = () => {
    const item = todo.shift();
    if (!item) return;
    stringBuffer(getCtx(), ...item);
    setTimeout(next, 60);
  };
  setTimeout(next, 400);
}

/**
 * Fait suivre un chemin à une note. `to` : une note d'arrivée (le « meend », un glissement) ou une suite de notes
 * (`[61.8, 61, 61.8, 61]` : la note se balance lentement, c'est l'« andolan »).
 */
function follow(param, valueOf, midi, to, t0, dur) {
  const path = Array.isArray(to) ? to : [to];
  const [hold, end] = path.length > 1 ? [0.1, 0.96] : [0.24, 0.6];
  const curve = new Float32Array(40 * path.length + 1);
  curve.forEach((_, i) => {
    const u = Math.max(0, Math.min(1, (i / (curve.length - 1) - hold) / (end - hold))) * path.length;
    const leg = Math.min(Math.floor(u), path.length - 1);
    const a = leg ? path[leg - 1] : midi;
    curve[i] = valueOf(a + (path[leg] - a) * (0.5 - 0.5 * Math.cos(Math.PI * (u - leg))));
  });
  param.setValueCurveAtTime(curve, t0, dur);
}

/** Sitar : pincé avec un onglet de fil de fer, brillant, avec des glissements (option `to`). */
function sitar(midi, { dur = 1.2, vel = 0.75, to = null, ...opts } = {}) {
  const buf = stringBuffer(getCtx(), 'sitar', midi);
  const length = Math.max(1.2, Math.min(2.7, dur + 0.65));
  return voice(opts, length, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.46, t0);
    env.gain.setTargetAtTime(0, t0 + length - 0.3, 0.07);
    const s = c.createBufferSource();
    s.buffer = buf;
    if (to != null) follow(s.playbackRate, (m) => 2 ** ((m - midi) / 12), midi, to, t0, Math.max(0.2, dur));
    // La caisse en calebasse, et le petit clic de l'onglet.
    const body = filter(c, 'peaking', 420, 0.9);
    body.gain.value = 4;
    s.connect(body).connect(env);
    const click = noise(c);
    const band = filter(c, 'bandpass', 3400, 1.2);
    const cg = gain(c, 0);
    cg.gain.setValueAtTime(0.16, t0);
    cg.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.02);
    click.connect(band).connect(cg).connect(env);
    add.source(s, click);
    add.node(body, band, cg);
  });
}

/** Tanpura : le bourdon. Chaque corde sonne plus de quatre secondes et recouvre la suivante. */
function tanpura(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const buf = stringBuffer(getCtx(), 'tanpura', midi);
  return voice(opts, 5.1, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.5, t0);
    const s = c.createBufferSource();
    s.buffer = buf;
    s.connect(env);
    add.source(s);
  });
}

/** Bansuri : grande flûte de bambou, ronde et pleine de souffle ; ses notes peuvent glisser. */
function bansuri(midi, { dur = 0.8, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.14, dur);
  return voice(opts, dur + 0.32, (c, t0, env, add) => {
    const amp = vel * 0.27;
    const rise = Math.min(0.075, dur * 0.3);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + rise);
    env.gain.setTargetAtTime(amp * 0.82, t0 + rise, 0.16);
    env.gain.setTargetAtTime(0, t0 + dur, 0.06);
    const vib = osc(c, 'sine', 4.6);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.28);
    vibAmt.gain.linearRampToValueAtTime(f * 0.0045, t0 + 0.8);
    vib.connect(vibAmt);
    [[1, 1], [2, 0.24], [3, 0.1], [4, 0.03]].forEach(([k, a]) => {
      const o = osc(c, 'sine', f * k);
      if (to != null) follow(o.frequency, (m) => freqOfMidi(m) * k, midi, to, t0, dur);
      const g = gain(c, a);
      vibAmt.connect(o.frequency);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    const breath = noise(c);
    const band = filter(c, 'bandpass', Math.min(3600, f * 2.6), 0.9);
    const bg = gain(c, 0);
    bg.gain.setValueAtTime(0.34, t0);
    bg.gain.setTargetAtTime(0.1, t0 + 0.05, 0.07);
    breath.connect(band).connect(bg).connect(env);
    add.source(breath, vib);
    add.node(vibAmt, band, bg);
  });
}

/** Sarangi : petite vièle à archet, au son proche de la voix. */
function sarangi(midi, { dur = 0.9, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.18, dur);
  return voice(opts, dur + 0.35, (c, t0, env, add) => {
    const amp = vel * 0.2;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.08);
    env.gain.setTargetAtTime(amp * 0.85, t0 + 0.1, 0.2);
    env.gain.setTargetAtTime(0, t0 + dur, 0.07);
    const vib = osc(c, 'sine', 5.6);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.18);
    vibAmt.gain.linearRampToValueAtTime(f * 0.005, t0 + 0.6);
    vib.connect(vibAmt);
    const chest = filter(c, 'peaking', 520, 1.6);
    chest.gain.value = 8;
    const throat = filter(c, 'peaking', 1350, 1.8);
    throat.gain.value = 9;
    const lp = filter(c, 'lowpass', 4200, 0.6);
    [['sawtooth', -4, 0.5], ['sawtooth', 4, 0.5]].forEach(([type, cents, a]) => {
      const o = osc(c, type, f);
      o.detune.value = cents;
      if (to != null) follow(o.frequency, freqOfMidi, midi, to, t0, dur);
      vibAmt.connect(o.frequency);
      const g = gain(c, a);
      o.connect(g).connect(chest);
      add.source(o);
      add.node(g);
    });
    chest.connect(throat).connect(lp).connect(env);
    add.source(vib);
    add.node(vibAmt, chest, throat, lp);
  });
}

// Voix qui chante les noms des notes : une consonne, puis une voyelle (formants : les résonances de la bouche).
const VOWELS = { a: [[860, 7, 1], [1380, 9, 0.62], [2900, 12, 0.3]], e: [[480, 6, 1], [2150, 12, 0.5], [2950, 13, 0.3]], i: [[340, 6, 1], [2550, 14, 0.42], [3300, 15, 0.3]] };
const SARGAM = ['Sa', 'Re', 'Re', 'Ga', 'Ga', 'Ma', 'Ma', 'Pa', 'Dha', 'Dha', 'Ni', 'Ni']; // du Do au Si, avec Sa = Do
function indeVoix(midi, { dur = 0.8, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const name = SARGAM[((midi % 12) + 12) % 12];
  const first = name[0];
  const nasal = first === 'M' || first === 'N';
  const vowel = VOWELS[name.at(-1)];
  dur = Math.max(0.24, dur);
  return voice(opts, dur + 0.35, (c, t0, env, add) => {
    const amp = vel * 0.95;
    const on = t0 + ({ S: 0.085, P: 0.035 }[first] || 0);
    env.gain.setValueAtTime(1, t0);
    const lips = gain(c, 0); // la voyelle, mise en forme par la consonne
    const g = lips.gain;
    g.setValueAtTime(0.0001, t0);
    if (nasal) { // bouche fermée, puis ouverte
      g.linearRampToValueAtTime(amp * 0.6, on + 0.04);
      g.setValueAtTime(amp * 0.6, on + 0.09);
      g.linearRampToValueAtTime(amp, on + 0.13);
    } else if (first === 'R') { // la langue touche une fois le palais
      g.linearRampToValueAtTime(amp * 0.7, on + 0.03);
      g.linearRampToValueAtTime(amp * 0.12, on + 0.055);
      g.linearRampToValueAtTime(amp, on + 0.09);
    } else {
      g.setValueAtTime(0.0001, on);
      g.linearRampToValueAtTime(amp, on + (first === 'S' ? 0.05 : 0.018));
    }
    g.setTargetAtTime(amp * 0.8, on + 0.15, 0.2);
    g.setTargetAtTime(0, t0 + dur, 0.06);
    lips.connect(env);
    const throat = osc(c, 'sawtooth', f);
    // Un peu de fondamentale, pour que la note reste facile à trouver.
    const hum = osc(c, 'sine', f);
    if (to != null) [throat, hum].forEach((o) => follow(o.frequency, freqOfMidi, midi, to, t0, dur));
    const vib = osc(c, 'sine', 5.1);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.25);
    vibAmt.gain.linearRampToValueAtTime(f * 0.006, t0 + 0.7);
    vib.connect(vibAmt);
    vibAmt.connect(throat.frequency);
    vibAmt.connect(hum.frequency);
    const hg = gain(c, 0.13);
    hum.connect(hg).connect(lips);
    const soft = filter(c, 'lowpass', 2600, 0.5);
    throat.connect(soft);
    vowel.forEach(([hz, Q, a], i) => {
      const band = filter(c, 'bandpass', hz, Q * 0.55);
      if (i === 0) { // la mâchoire s'ouvre
        const shut = first === 'S' ? hz * 0.8 : 290;
        band.frequency.setValueAtTime(shut, t0);
        band.frequency.setValueAtTime(shut, on + (nasal ? 0.085 : 0.004));
        band.frequency.exponentialRampToValueAtTime(hz, on + (nasal ? 0.13 : 0.055));
      }
      const bg = gain(c, a);
      if (i && nasal) {
        bg.gain.setValueAtTime(a * 0.08, t0);
        bg.gain.setValueAtTime(a * 0.08, on + 0.085);
        bg.gain.linearRampToValueAtTime(a, on + 0.13);
      }
      soft.connect(band).connect(bg).connect(lips);
      add.node(band, bg);
    });
    add.source(throat, vib, hum);
    add.node(lips, soft, vibAmt, hg);
    if (first === 'S') {
      const hiss = noise(c);
      const hp = filter(c, 'highpass', 5200, 0.7);
      const sg = gain(c, 0);
      sg.gain.setValueAtTime(0.0001, t0);
      sg.gain.linearRampToValueAtTime(vel * 0.055, t0 + 0.03);
      sg.gain.setValueAtTime(vel * 0.055, t0 + 0.065);
      sg.gain.linearRampToValueAtTime(0.0001, t0 + 0.11);
      hiss.connect(hp).connect(sg).connect(env);
      add.source(hiss);
      add.node(hp, sg);
    }
  });
}

/**
 * Tabla. Chaque frappe a son nom et son numéro : en dessous de 50, le gros tambour (bayan) résonne ; au-dessus, il se tait.
 * Le petit (dayan) est accordé sur Sa : ses harmoniques tombent juste, presque comme celles d'une corde.
 */
export const STROKES = { ge: 43, dha: 45, dhin: 47, ke: 49, na: 60, tin: 62, te: 64 };
function tabla(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const low = midi < 49;
  const ring = { 47: 'tin', 62: 'tin', 45: 'na', 60: 'na' }[midi] || (midi >= 50 && midi !== 64 ? 'na' : null);
  const slap = midi === 49 || midi === 64;
  return voice(opts, low ? 0.95 : 0.7, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (low ? 0.92 : 0.8), t0);
    if (low) { // la paume appuie sur la peau : la note grave remonte, « ouuup »
      [[1, 0.62], [2, 0.2], [3, 0.07]].forEach(([k, a]) => {
        const o = osc(c, 'sine', 92 * k);
        o.frequency.setValueAtTime(130 * k, t0);
        o.frequency.exponentialRampToValueAtTime(82 * k, t0 + 0.045);
        o.frequency.exponentialRampToValueAtTime(118 * k, t0 + 0.32);
        const g = gain(c, a);
        g.gain.setValueAtTime(a, t0);
        g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.72 / k ** 0.4);
        o.connect(g).connect(env);
        add.source(o);
        add.node(g);
      });
    }
    if (ring) {
      const f = 261.63;
      const table = ring === 'tin' ? [[1, 0.34, 0.5], [2, 0.24, 0.42], [3, 0.05, 0.2]] : [[1, 0.06, 0.16], [2, 0.26, 0.3], [3, 0.24, 0.26], [4, 0.09, 0.14], [5, 0.05, 0.09]];
      table.forEach(([k, a, d]) => {
        const o = osc(c, 'sine', f * k);
        const g = gain(c, a);
        g.gain.setValueAtTime(a, t0);
        g.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
        o.connect(g).connect(env);
        add.source(o);
        add.node(g);
      });
    }
    // Le bout du doigt sur la peau.
    const skin = noise(c);
    const band = filter(c, 'bandpass', midi === 49 ? 700 : slap ? 1500 : ring === 'na' ? 3200 : 1900, slap ? 0.7 : 1);
    const g = gain(c, 0);
    const force = slap ? 1.1 : ring === 'na' ? 0.6 : 0.34;
    g.gain.setValueAtTime(force, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + (slap ? 0.075 : 0.03));
    skin.connect(band).connect(g).connect(env);
    add.source(skin);
    add.node(band, g);
  });
}

/** Manjira : deux toutes petites cymbales. Accent (sous 50) : elles sonnent ; sinon, elles se referment aussitôt. */
function manjira(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const open = midi < 50;
  const length = open ? 1.1 : 0.14;
  return voice(opts, length + 0.05, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (open ? 0.24 : 0.2), t0);
    env.gain.exponentialRampToValueAtTime(0.0006, t0 + length);
    [[2310, 0.6], [2322, 0.4], [3870, 0.4], [5210, 0.3], [5236, 0.2], [7020, 0.16]].forEach(([hz, a]) => {
      const o = osc(c, 'sine', hz);
      const g = gain(c, a);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
  });
}

/** Deux mains qui frappent : trois petits éclats serrés, puis un corps bref (plus présent que « mains », pour guider le tala). */
function indeMains(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  return voice(opts, 0.3, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 1.5, t0);
    const clap = noise(c);
    const body = filter(c, 'bandpass', 1150, 1.1);
    const snap = filter(c, 'peaking', 2600, 1);
    snap.gain.value = 7;
    const g = gain(c, 0);
    [0, 0.009, 0.019].forEach((d, i) => {
      g.gain.setValueAtTime([0.7, 0.8, 1][i], t0 + d);
      g.gain.exponentialRampToValueAtTime(i < 2 ? 0.12 : 0.001, t0 + (i < 2 ? d + 0.008 : 0.17));
    });
    clap.connect(snap).connect(body).connect(g).connect(env);
    add.source(clap);
    add.node(body, snap, g);
  });
}

/** Le geste vide : la main ouverte se retourne dans l'air. */
function airSound(delay = 0, quiet = true) {
  voice({ delay, quiet, kind: 'sfx' }, 0.32, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.16, t0 + 0.09);
    env.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.3);
    const wind = noise(c);
    const band = filter(c, 'bandpass', 700, 1.6);
    band.frequency.setValueAtTime(520, t0);
    band.frequency.exponentialRampToValueAtTime(1500, t0 + 0.14);
    band.frequency.exponentialRampToValueAtTime(600, t0 + 0.3);
    wind.connect(band).connect(env);
    add.source(wind);
    add.node(band);
  });
}

// ---------- Talas ----------
const strokesOf = { dha: STROKES.dha, dhin: STROKES.dhin, dhi: STROKES.dhin, tin: STROKES.tin, ti: STROKES.tin, na: STROKES.na, ta: STROKES.na };
/** parts : longueur de chaque groupe ; gestures : le geste au début de chaque groupe ; bols : les frappes récitées. */
export const TALAS = {
  teental: { name: 'Teental', parts: [4, 4, 4, 4], gestures: ['frappe', 'frappe', 'vide', 'frappe'], bols: 'dha dhin dhin dha dha dhin dhin dha dha tin tin ta ta dhin dhin dha'.split(' ') },
  jhaptal: { name: 'Jhaptal', parts: [2, 3, 2, 3], gestures: ['frappe', 'frappe', 'vide', 'frappe'], bols: 'dhi na dhi dhi na ti na dhi dhi na'.split(' ') },
  rupak: { name: 'Rupak', parts: [3, 2, 2], gestures: ['vide', 'frappe', 'frappe'], bols: 'tin tin na dhin na dhin na'.split(' ') },
};
/** Les frappes d'un tala, prêtes pour une partition. */
export function theka(id) {
  const { bols } = TALAS[id];
  return Object.assign(bols.map((b, at) => ({ midi: strokesOf[b], at, len: 1 })), { beats: bols.length });
}
/** Le premier temps de chaque groupe : 0, 4, 8, 12 pour le teental. */
export const partStarts = (parts) => parts.map((_, i) => parts.slice(0, i).reduce((a, b) => a + b, 0));

// ---------- Défi « indeTala » : une roue qui tourne, deux gestes ----------
const FINGERS = '<path d="M-7 3L-9.5 -10M-2.4 1L-3.2 -14M2.4 1L3.2 -14M7 3L9.5 -10M7.5 9L15 2"/>';
const hand = (skin = '#ffe3c0', line = '#7a4a2c') => `<g stroke-linecap="round" fill="none"><g stroke="${line}" stroke-width="8.4">${FINGERS}</g><path d="M-10 3Q0 -1 10 3Q11 12 6 18H-6Q-11 12 -10 3Z" fill="${skin}" stroke="${line}" stroke-width="3.4" stroke-linejoin="round"/><g stroke="${skin}" stroke-width="5">${FINGERS}</g></g>`;
const HANDS = {
  frappe: `<g transform="translate(-6 2) rotate(24)">${hand('#f3c491')}</g><g transform="translate(6 2) rotate(-16)">${hand()}</g><path d="M-15 -17L-20 -22M0 -20V-27M15 -17L20 -22" stroke="#7a4a2c" stroke-width="3" stroke-linecap="round"/>`,
  vide: `${hand()}<path d="M-19 -6Q-23 6 -15 15M20 -8Q25 6 17 16" fill="none" stroke="#7a4a2c" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 5"/>`,
};
export const handIcon = (g) => `<svg viewBox="-28 -30 56 56" aria-hidden="true">${HANDS[g]}</svg>`;
const GESTURES = { frappe: { label: 'Je frappe', color: '#f0a92e' }, vide: { label: 'Geste vide', color: '#6fb6e8' } };

/**
 * spec.rounds[level] : [{ tala, pulse, turns, hide, tune }]
 *   pulse : durée d'un temps ; turns : tours à jouer ; hide : les mains disparaissent quand c'est à toi ;
 *   tune : mélodie de sitar (un tour), pour jouer dans la musique.
 */
function indeTala(api, spec, level) {
  const rounds = spec.rounds[level];
  let round = 0;
  let misses = 0;
  let run = null; // { origin, waiting:[{ at, gesture, cell }], extra, wrong }
  let timers = [];

  const status = h('p', { class: 'adv-ask', 'aria-live': 'assertive' });
  const wheel = h('div', { class: 'inde-roue' });
  const buttons = Object.entries(GESTURES).map(([g, { label, color }], i) => {
    const b = h('button', { class: 'answer inde-geste', type: 'button', style: `--c:${color}`, 'data-geste': g },
      h('span', { class: 'kbd', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'inde-main', html: handIcon(g) }), h('span', { class: 'answer-label' }, label));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); act(g, b); });
    // Clavier (touches 1 et 2, Entrée) et lecteurs d'écran : un clic sans pointeur.
    b.addEventListener('click', (e) => { if (e.detail === 0) act(g, b); });
    return b;
  });
  let cells = [];
  let word = null;

  function draw({ parts, gestures, bols, name }) {
    const n = bols.length;
    const starts = partStarts(parts);
    cells = bols.map((_, i) => {
      const a = (2 * Math.PI * i) / n - Math.PI / 2;
      const part = starts.indexOf(i);
      const cell = h('div', {
        class: `inde-temps${part >= 0 ? ` grand ${gestures[part]}` : ''}`,
        style: `left:${(50 + 41 * Math.cos(a)).toFixed(2)}%;top:${(50 + 41 * Math.sin(a)).toFixed(2)}%`,
        ...(part >= 0 && { 'data-geste': gestures[part] }),
      });
      if (part >= 0) cell.innerHTML = handIcon(gestures[part]);
      return cell;
    });
    word = h('strong', {}, name);
    wheel.className = 'inde-roue';
    wheel.replaceChildren(h('div', { class: 'inde-moyeu' }, word, h('small', {}, `${n} temps`)), ...cells);
  }
  const plan = (fn, seconds) => timers.push(api.later(fn, seconds * 1000));
  const cancel = () => { timers.splice(0).forEach(clearTimeout); run = null; stopMusic(); };

  function start() {
    cancel();
    const r = rounds[round];
    const tala = TALAS[r.tala];
    const starts = partStarts(tala.parts);
    const n = tala.bols.length;
    const pulse = r.pulse * (1 + Math.min(misses, 3) * 0.12);
    draw(tala);
    buttons.forEach((b) => b.classList.remove('pret'));
    status.textContent = fr(`Regarde les mains : ${tala.name}`);
    const lead = 0.35;
    const total = n * (1 + r.turns);
    const zero = getCtx().currentTime + 0.03 + lead;
    for (let i = 0; i <= total; i++) {
      const at = lead + i * pulse;
      const beat = i % n;
      playInstrument('tabla', i === total ? STROKES.dha : strokesOf[tala.bols[beat]], { delay: at, vel: 0.62 });
      if (i === total) playInstrument('manjira', 45, { delay: at, vel: 0.7 });
      const part = starts.indexOf(beat);
      if (i < n && part >= 0) { // le modèle : un tour avec les gestes
        if (tala.gestures[part] === 'frappe') playInstrument('indeMains', 45, { delay: at, vel: 0.6 }); else airSound(at, false);
      }
      // Après deux erreurs, le bon bouton se balance juste avant le temps.
      if (misses > 1 && part >= 0 && i >= n && i < total) plan(() => animate(buttons.find((b) => b.dataset.geste === tala.gestures[part]), 'montre'), at - pulse / 2);
      plan(() => {
        cells.forEach((c, k) => c.classList.toggle('now', k === beat));
        if (part >= 0 && i < n) animate(cells[beat], 'montre');
        word.textContent = i === total ? 'sam !' : tala.bols[beat];
        if (i === n) {
          status.textContent = fr(r.turns > 1 ? `À toi ! ${r.turns} tours` : 'À toi !');
          buttons.forEach((b) => b.classList.add('pret'));
        }
      }, at + 0.03);
    }
    if (r.tune) for (const t of r.tune) for (let k = 0; k < r.turns; k++) playInstrument('sitar', t.midi, { delay: lead + ((1 + k) * n + t.at) * pulse, dur: t.len * pulse * 0.95, vel: 0.5, ...(t.to != null && { to: t.to }) });
    plan(() => { status.textContent = 'Prépare-toi…'; }, lead + (n - tala.parts.at(-1)) * pulse);
    // Les mains se cachent juste avant ton tour ; après deux erreurs, elles restent.
    if (r.hide && misses < 2) plan(() => wheel.classList.add('cache'), lead + (n - 0.5) * pulse);
    run = {
      origin: zero,
      reach: Math.min(0.55, 0.45 * Math.min(...tala.parts) * pulse),
      waiting: Array.from({ length: r.turns }, (_, k) => starts.map((s, i) => ({ at: ((1 + k) * n + s) * pulse, gesture: tala.gestures[i], cell: cells[s] }))).flat(),
      first: (n - 0.7) * pulse,
      last: (total - 0.6) * pulse, // frapper aussi le tout dernier « dha », c'est permis
      extra: 0, wrong: [], done: 0,
    };
    plan(judge, lead + total * pulse + 0.6);
  }

  function act(g, b) {
    animate(b, 'tapHit');
    if (g === 'frappe') playInstrument('indeMains', 45, { quiet: true, kind: 'sfx', vel: 0.8 }); else airSound();
    if (!run) return;
    const t = getCtx().currentTime - run.origin;
    if (t < run.first || t > run.last) return; // pendant le modèle, on peut s'échauffer
    // Un peu de retard (son, doigt) est normal : la fenêtre penche vers l'après.
    const hit = run.waiting.filter((w) => !w.seen && t - w.at > -run.reach && t - w.at < run.reach + 0.12).sort((x, y) => Math.abs(t - x.at) - Math.abs(t - y.at))[0];
    if (!hit) { run.extra++; return; }
    hit.seen = true;
    if (hit.gesture === g) { run.done++; animate(hit.cell, 'juste'); } else { run.wrong.push(hit.gesture); animate(hit.cell, 'faux'); }
  }

  function judge() {
    const { waiting, wrong, extra, done } = run;
    run = null;
    buttons.forEach((b) => b.classList.remove('pret'));
    cells.forEach((c) => c.classList.remove('now'));
    wheel.classList.remove('cache');
    const missed = waiting.length - done;
    if (missed <= (waiting.length >= 8 ? 1 : 0) && extra <= Math.ceil(waiting.length / 3)) {
      round++;
      misses = 0;
      status.textContent = '✨';
      api.progress(round, rounds.length);
      api.good();
      api.later(() => (round >= rounds.length ? api.done() : start()), 1600);
      return;
    }
    misses++;
    status.textContent = fr('On refait un tour ?');
    const silent = waiting.every((w) => !w.seen);
    api.bad(silent ? 'Un geste au début de chaque groupe, quand la lumière arrive sur une main. À toi de choisir le bon !'
      : extra > Math.ceil(waiting.length / 3) ? 'Tu fais trop de gestes ! Un seul au début de chaque groupe, là où il y a une main.'
        : wrong.includes('vide') ? 'Sur la main ouverte, on ne frappe pas : c’est le geste vide. Écoute, le gros tambour s’y repose.'
          : wrong.length ? 'Ici, on frappe ! Le geste vide ne vient qu’une fois par tour.' : spec.hint);
    api.later(start, 2600);
  }

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card inde-tala' }, status, wheel, h('div', { class: 'inde-gestes' }, buttons)));
  api.onCleanup(cancel);
  api.progress(0, rounds.length);
  draw(TALAS[rounds[0].tala]);
  status.textContent = fr('Bats le cycle avec tes mains !');
  api.later(start, 900);
}

// ---------- Défi « indeTihai » : où commencer pour retomber pile sur le 1 ? ----------
export const CYCLE = 16;
/** La case de départ (0 à 15) qui fait tomber la dernière note de la troisième fois sur le premier temps suivant. */
export const tihaiStart = ({ words, gap }) => CYCLE - (2 * (words.length + gap) + words.length - 1);
const FEATHERS = ['#58b368', '#3f9fd8', '#e8604f'];

/**
 * spec.rounds[level] : [{ words, midis, gap, show }]
 *   words : syllabes d'une phrase ; midis : ses notes ; gap : temps de silence entre deux fois ;
 *   show : 'tout' (on voit les trois fois avant de jouer), 'une' (seulement la première) ou 'rien' (seulement le départ).
 */
function indeTihai(api, spec, level) {
  const rounds = spec.rounds[level];
  const EXTRA = 4; // le début du tour suivant : on voit quand on dépasse
  let round = 0;
  let misses = 0;
  let from = null;
  let busy = true;
  let timers = [];

  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const phrase = h('div', { class: 'inde-phrase' });
  const cells = Array.from({ length: CYCLE + EXTRA }, (_, i) => {
    const star = i === CYCLE;
    const c = h(i < CYCLE ? 'button' : 'div', {
      class: `inde-case${star ? ' etoile' : i > CYCLE ? ' apres' : ''}`,
      ...(i < CYCLE && { type: 'button', 'aria-label': `Commencer au temps ${i + 1}`, onclick: () => choose(i) }),
    }, h('small', {}, String((i % CYCLE) + 1)), h('strong', {}));
    if (star) c.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3L30 17L45 18.5L33.5 28.5L37 43.5L24 35.5L11 43.5L14.5 28.5L3 18.5L18 17Z" fill="#ffd84d" stroke="#d99a00" stroke-width="2.6" stroke-linejoin="round"/></svg>');
    return c;
  });
  const grid = h('div', { class: 'inde-grille', role: 'group', 'aria-label': 'Les seize temps, puis le premier temps du tour suivant' }, cells);
  const go = h('button', { class: 'btn big good', type: 'button', onclick: () => play() }, '▶ On essaie !');
  const again = h('button', { class: 'btn ghost', type: 'button', onclick: () => { if (!busy) say(); } }, '🔁 La phrase');

  const cur = () => rounds[round];
  const period = () => cur().words.length + cur().gap;
  const pulse = spec.pulse ?? 0.3;
  const plan = (fn, seconds) => timers.push(api.later(fn, seconds * 1000));
  const cancel = () => { timers.splice(0).forEach(clearTimeout); stopMusic(); };
  /** Remplit une case avec une syllabe ; `time` : première, deuxième ou troisième fois. */
  function fill(i, text, time) {
    const c = cells[i];
    if (!c) return;
    c.classList.add('pleine');
    c.style.setProperty('--p', FEATHERS[time]);
    c.querySelector('strong').textContent = text;
  }
  function clear() {
    cells.forEach((c) => { c.classList.remove('pleine', 'now', 'depart', 'gagne', 'rate'); c.querySelector('strong').textContent = ''; });
  }
  function preview() {
    clear();
    if (from == null) return;
    cells[from].classList.add('depart');
    const times = { tout: 3, une: 1, rien: 0 }[misses > 1 ? 'tout' : cur().show];
    for (let k = 0; k < times; k++) cur().words.forEach((w, j) => fill(from + k * period() + j, w, k));
    if (!times) cells[from].querySelector('strong').textContent = '▶';
  }
  function choose(i) {
    if (busy) return;
    from = i;
    cancel();
    preview();
    go.disabled = false;
    playInstrument('manjira', 60, { quiet: true, kind: 'sfx' });
  }
  function notes(delay, strong = 0.8) {
    const { words, midis } = cur();
    words.forEach((_, j) => {
      const last = j === words.length - 1;
      playInstrument('sitar', midis[j], { delay: delay + j * pulse, dur: pulse * (last ? 1.6 : 0.95), vel: strong });
      playInstrument('tabla', last ? STROKES.dha : STROKES.na, { delay: delay + j * pulse, vel: 0.6 });
    });
  }
  /** Récite la phrase une fois, pour la connaître. */
  function say() {
    cancel();
    const chips = [...phrase.children];
    notes(0.15);
    chips.forEach((c, j) => { if (j < cur().words.length) plan(() => animate(c, 'pop-in'), 0.18 + j * pulse); });
  }
  function ask() {
    const { words, gap } = cur();
    from = null;
    misses = 0;
    busy = false;
    go.disabled = true;
    clear();
    phrase.replaceChildren(...words.map((w) => h('span', {}, w)), ...Array.from({ length: gap }, () => h('span', { class: 'vide', title: 'silence' }, '…')), h('b', {}, '× 3'));
    status.textContent = fr(round ? 'Où commencer, cette fois ?' : 'Touche la case où commencer : le dernier DHA doit tomber sur l’étoile !');
    say();
  }
  function play() {
    if (busy || from == null) return;
    busy = true;
    go.disabled = true;
    cancel();
    clear();
    cells[from].classList.add('depart');
    status.textContent = 'On écoute…';
    const land = from + 2 * period() + cur().words.length - 1;
    const lead = 0.25;
    theka('teental').forEach((n) => playInstrument('tabla', n.midi, { delay: lead + n.at * pulse, vel: 0.24 }));
    playInstrument('manjira', 45, { delay: lead + CYCLE * pulse, vel: 0.85 }); // la clochette sonne toujours sur le 1
    playInstrument('tabla', STROKES.dhin, { delay: lead + CYCLE * pulse, vel: 0.4 });
    for (let k = 0; k < 3; k++) {
      notes(lead + (from + k * period()) * pulse, 0.85);
      cur().words.forEach((w, j) => plan(() => fill(from + k * period() + j, w, k), lead + 0.03 + (from + k * period() + j) * pulse));
    }
    const last = Math.max(CYCLE, land);
    for (let i = 0; i <= last; i++) plan(() => cells.forEach((c, k) => c.classList.toggle('now', k === i)), lead + 0.03 + i * pulse);
    plan(() => judge(land - CYCLE), lead + (last + 1.6) * pulse);
  }
  function judge(late) {
    cells.forEach((c) => c.classList.remove('now'));
    if (!late) {
      cells[CYCLE].classList.add('gagne');
      round++;
      status.textContent = fr('Pile sur le 1 !');
      api.progress(round, rounds.length);
      api.good();
      api.later(() => (round >= rounds.length ? api.done() : ask()), 2000);
      return;
    }
    misses++;
    cells[CYCLE].classList.add('rate');
    const n = Math.abs(late);
    const steps = `${n} case${n > 1 ? 's' : ''}`;
    status.textContent = fr(late < 0 ? 'Trop tôt !' : 'Trop tard !');
    api.bad(late < 0
      ? `Le dernier DHA est tombé avant l’étoile. ${misses > 1 ? `Il manquait ${steps} : commence ${steps} plus loin.` : 'Commence un peu plus loin !'}`
      : `Le dernier DHA a dépassé l’étoile. ${misses > 1 ? `Il y a ${steps} en trop : commence ${steps} plus tôt.` : 'Commence un peu plus tôt !'}`);
    busy = false;
    go.disabled = false;
  }
  const move = (d) => { if (!busy) choose(Math.max(0, Math.min(CYCLE - 1, (from ?? (d > 0 ? -1 : 16)) + d))); };

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card inde-tihai' }, status, phrase, grid, h('div', { class: 'ex-tools' }, again, go)));
  for (const [key, d] of [['ArrowRight', 1], ['ArrowLeft', -1], ['ArrowDown', 4], ['ArrowUp', -4]]) api.key(key, () => move(d));
  api.key(' ', () => play());
  api.onCleanup(cancel);
  api.progress(0, rounds.length);
  api.later(ask, 500);
}

// ---------- Guirlande d'œillets d'Inde ----------
export const marigold = (x, y, r, c = '#ff9f2e') => {
  const edge = c === '#ff9f2e' ? '#d9691a' : '#dd9a10';
  const petals = Array.from({ length: 8 }, (_, i) => { const a = (Math.PI / 4) * i; return `<circle cx="${(x + Math.cos(a) * r * 0.66).toFixed(1)}" cy="${(y + Math.sin(a) * r * 0.66).toFixed(1)}" r="${(r * 0.44).toFixed(1)}"/>`; }).join('');
  return `<g fill="${c}" stroke="${edge}" stroke-width="${(r * 0.16).toFixed(2)}">${petals}</g><circle cx="${x}" cy="${y}" r="${(r * 0.62).toFixed(1)}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${(r * 0.3).toFixed(1)}" fill="none" stroke="${edge}" stroke-width="${(r * 0.16).toFixed(2)}"/>`;
};
/** Points d'une courbe de Bézier, pour y enfiler des fleurs. */
const along = ([x0, y0], [x1, y1], [x2, y2], n) => Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1);
  const u = 1 - t;
  return [+(u * u * x0 + 2 * u * t * x1 + t * t * x2).toFixed(1), +(u * u * y0 + 2 * u * t * y1 + t * t * y2).toFixed(1)];
});
export const garland = (a, b, c, n, r) => along(a, b, c, n).map(([x, y], i) => marigold(x, y, r, i % 2 ? '#ffd24a' : '#ff9f2e')).join('');
const GUIRLANDE = `<path d="M19 86Q60 121 101 86" fill="none" stroke="#5f9a4f" stroke-width="3"/>${garland([19, 86], [60, 122], [101, 86], 11, 6)}<path d="M60 108L55 118M60 108V120M60 108L65 118" stroke="#d9455f" stroke-width="3.4" stroke-linecap="round"/>`;

// ---------- Tabla ----------
/** Les deux tambours : le bayan, gros et rond, pour la main gauche ; le dayan, haut et étroit, pour la main droite. */
export const BAYAN = '<path d="M-50 -34Q-50 -2 -25 -1Q0 -2 0 -34Z" fill="#aab3c6" stroke="#69728a" stroke-width="2"/><path d="M-44 -22Q-39 -8 -28 -5" fill="none" stroke="#e6ebf4" stroke-width="3" stroke-linecap="round"/><ellipse cx="-25" cy="-35" rx="26" ry="10.5" fill="#fff3dc" stroke="#a5672c" stroke-width="3"/><ellipse cx="-29" cy="-35.5" rx="9.5" ry="3.8" fill="#3a3346"/>';
export const DAYAN = '<path d="M11 -40L7 -2H47L43 -40Z" fill="#b06a35" stroke="#74401c" stroke-width="2"/><path d="M12 -34L16 -6L22 -34L27 -6L32 -34L38 -6L42 -34" fill="none" stroke="#f0d9b0" stroke-width="2"/><path d="M12 -20H18M22 -20H32M36 -20H43" stroke="#5a95c9" stroke-width="5" stroke-linecap="round"/><ellipse cx="27" cy="-41" rx="17" ry="7" fill="#fff3dc" stroke="#74401c" stroke-width="3"/><ellipse cx="27" cy="-41" rx="6.5" ry="2.7" fill="#3a3346"/>';
// Chaque frappe montre ce qu'elle fait sonner : un éclat pour na, des ondes pour tin, de grosses ondes pour ge.
const ECHOES = {
  ge: '<path d="M-37 -52Q-25 -60 -13 -52M-43 -61Q-25 -74 -7 -61" stroke="#7a52c7" stroke-width="5"/>',
  na: '<path d="M27 -54V-68M17 -53L10 -64M37 -53L44 -64" stroke="#e0483c" stroke-width="5"/>',
  tin: '<path d="M18 -54Q27 -61 36 -54M12 -62Q27 -73 42 -62" stroke="#2f87c9" stroke-width="4"/>',
};
const SOUNDS = { ge: ['ge'], na: ['na'], tin: ['tin'], dha: ['ge', 'na'], dhin: ['ge', 'tin'] };
const strokeArt = (bol) => {
  const on = SOUNDS[bol];
  const part = (art, lit) => `<g${lit ? '' : ' opacity=".18"'}>${art}</g>`;
  const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-56 -78 112 82"><g stroke-linejoin="round" stroke-linecap="round">${part(BAYAN, on.includes('ge'))}${part(DAYAN, on.at(-1) !== 'ge')}<g fill="none">${on.map((o) => ECHOES[o]).join('')}</g></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(art)}")`;
};

// ---------- Style ----------
// Les pads montrent aussi le nom indien de la note (Sa = Do). La couleur de chaque note sert de repère.
const NAMES = [['#ff6b6b', 'Sa'], ['#ff9f43', 'Re'], ['#f7c531', 'Ga'], ['#51cf66', 'Ma'], ['#4dabf7', 'Pa'], ['#9775fa', 'Dha'], ['#f783ac', 'Ni']];
const BOLS = [['#4dabf7', 'Ge'], ['#9775fa', 'Dha'], ['#f783ac', 'Dhin'], ['#ff6b6b', 'Na'], ['#ff9f43', 'Tin']];
const labels = (scope, list) => list.map(([c, name]) => `${scope} .pad[style*="${c}"] .pad-body::after { content: '${name}'; }`).join('\n');
const css = `
.pads-indeVoix { align-items: flex-end; }
.pads-indeVoix .pad { justify-content: flex-end; }
.pads-indeVoix .pad-body {
  height: calc(62px + var(--i) * 13px); border-radius: 50% 50% 18px 18px / 34px 34px 18px 18px; border: 3px solid color-mix(in srgb, var(--c) 78%, #3b3355);
  background: linear-gradient(color-mix(in srgb, var(--c) 45%, white), var(--c)); display: flex; align-items: center; justify-content: center;
}
.pads-indeVoix .pad-body::after { color: #fff; font-size: clamp(0.92rem, 3.6vw, 1.35rem); text-shadow: 0 1px 3px rgba(59, 51, 85, .75), 0 0 2px rgba(59, 51, 85, .6); }
.pads-sitar { gap: 0; width: min(100%, 620px); }
.pads-sitar .pad { max-width: none; }
.pads-sitar .pad-body {
  height: 112px; margin-bottom: 7px; border-block: 5px solid #5b2f1c; display: flex; align-items: flex-end; justify-content: center;
  background:
    linear-gradient(90deg, transparent calc(100% - 9px), #a86f00 0, #ffe28a calc(100% - 6px), #ffd04a calc(100% - 3px), #a86f00),
    radial-gradient(circle at calc(50% - 4px) 38%, var(--c) 0 14px, #fff 14.5px 17px, transparent 17.5px),
    linear-gradient(#f4ead2, #f4ead2) 0 17% / 100% 2px no-repeat, linear-gradient(#f4ead2, #f4ead2) 0 27% / 100% 2px no-repeat, linear-gradient(#ffd98a, #ffd98a) 0 38% / 100% 3px no-repeat,
    linear-gradient(#f4ead2, #f4ead2) 0 49% / 100% 2px no-repeat, linear-gradient(#e8d5a8, #e8d5a8) 0 59% / 100% 2px no-repeat, linear-gradient(#8a4b2a, #763c1f);
}
.pads-sitar .pad:first-of-type .pad-body { border-radius: 14px 0 0 14px; }
.pads-sitar .pad:last-of-type .pad-body { border-radius: 0 14px 14px 0; }
.pads-sitar .pad-body::after { color: #ffe9b8; font-size: clamp(0.8rem, 3vw, 1rem); padding-bottom: 7px; }
.pads-bansuri { gap: 0; width: min(100%, 620px); }
.pads-bansuri .pad { max-width: none; }
.pads-bansuri .pad-body {
  height: 104px; margin-bottom: 7px; display: flex; align-items: flex-end; justify-content: center;
  background:
    radial-gradient(ellipse 24% 17% at 50% 40%, #4a2f16 0 60%, #a5762c 62% 74%, transparent 78%),
    radial-gradient(ellipse 44% 30% at 50% 40%, color-mix(in srgb, var(--c) 70%, transparent) 0 88%, transparent 92%),
    linear-gradient(90deg, rgba(143, 100, 34, .55) 0 2px, transparent 2px) 0 0,
    linear-gradient(#b98838, #f3d78f 26%, #e3bd66 60%, #a87630);
}
.pads-bansuri .pad:first-of-type .pad-body { border-radius: 18px 0 0 18px; border-left: clamp(4px, 1.3vw, 13px) solid #c8403f; }
.pads-bansuri .pad:last-of-type .pad-body { border-radius: 0 18px 18px 0; border-right: clamp(4px, 1.3vw, 13px) solid #c8403f; }
.pads-bansuri .pad-body::after { color: #4a2f16; font-size: clamp(0.76rem, 2.9vw, 1rem); padding-bottom: 5px; }
${labels('.adv-step .pads-indeVoix', NAMES)}
${labels('.adv-step .pads-sitar', NAMES)}
${labels('.adv-step .pads-bansuri', NAMES)}
.pads-tabla { align-items: flex-end; gap: clamp(3px, 1.2vw, 12px); padding-bottom: 28px; }
.pads-tabla .pad { max-width: 122px; }
.pads-tabla .pad strong, .pads-tabla .pad small { font-size: 0; }
.pads-tabla .pad-body { aspect-ratio: 1.3; border: 0; border-radius: 16px; position: relative; box-shadow: none; background: #fff6e4 center / 96% no-repeat; }
.pads-tabla .pad-body::after { position: absolute; left: -12px; right: -12px; top: calc(100% + 7px); font-size: clamp(0.95rem, 3.8vw, 1.25rem); }
.pads-tabla .pad.lit .pad-body { animation: indeFrappe .28s; }
@keyframes indeFrappe { 40% { transform: scale(.9); filter: brightness(1.15); } }
${labels('.pads-tabla', BOLS)}
${BOLS.map(([c, name]) => `.pads-tabla .pad[style*="${c}"] .pad-body { background-image: ${strokeArt(name.toLowerCase())}; }`).join('\n')}

.inde-tala { gap: 12px; }
.inde-roue { position: relative; width: min(100%, 300px); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, #fff 0 29%, transparent 29.5%), radial-gradient(circle, transparent 0 53%, #f6e9d2 53.5% 63%, transparent 63.5%); }
.inde-moyeu { position: absolute; inset: 25%; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 50%; background: color-mix(in srgb, var(--c) 14%, white); border: 3px solid color-mix(in srgb, var(--c) 35%, white); }
.inde-moyeu strong { font-size: 1.6rem; line-height: 1.1; }
.inde-moyeu small { color: var(--ink-soft); font-weight: 700; }
.inde-temps { position: absolute; width: 17px; height: 17px; margin: -8.5px 0 0 -8.5px; border-radius: 50%; border: 3px solid #cdb98f; background: #fff; }
.inde-temps.grand { width: 54px; height: 54px; margin: -27px 0 0 -27px; border: 3px solid #e0a53a; background: #fff2cf; display: flex; align-items: center; justify-content: center; }
.inde-temps.grand.vide { border-color: #6fb6e8; border-style: dashed; background: #e9f6ff; }
.inde-temps svg { width: 44px; height: 44px; display: block; transition: opacity .2s; }
.inde-temps.now { outline: 5px solid var(--ink); outline-offset: 1px; background: #ffd84d; }
.inde-roue.cache .inde-temps.grand { border: 3px solid #cdb98f; background: #fff; }
.inde-roue.cache .inde-temps.grand.now { background: #ffd84d; }
.inde-roue.cache .inde-temps svg { opacity: 0; }
.inde-roue.cache .inde-temps.grand::after { content: '?'; position: absolute; font-weight: 800; font-size: 1.5rem; color: #a08a5c; }
.inde-temps.montre { animation: indeMontre .5s; }
.inde-geste.montre { animation: indeInvite .5s; }
@keyframes indeInvite { 40% { transform: scale(1.07); background: color-mix(in srgb, var(--c) 75%, white); } }
.inde-temps.juste { animation: indeJuste .9s; }
.inde-temps.faux { animation: indeFaux .9s; }
@keyframes indeMontre { 30% { transform: scale(1.35); } }
@keyframes indeJuste { 0%, 60% { background: var(--good); border-color: var(--good); transform: scale(1.25); } }
@keyframes indeFaux { 0%, 70% { background: #ffc2cc; border-color: var(--bad); } 15%, 45% { transform: translateX(-5px); } 30%, 60% { transform: translateX(5px); } }
.inde-gestes { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; width: min(100%, 420px); }
.inde-geste { min-height: 104px; touch-action: none; -webkit-user-select: none; }
.inde-geste .answer-label { font-size: 1.15rem; }
.inde-main svg { width: 58px; height: 58px; display: block; }
.inde-geste.pret { background: color-mix(in srgb, var(--c) 42%, white); }

.inde-tihai { gap: 12px; }
.inde-phrase { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: center; }
.inde-phrase span { padding: 5px 11px; border-radius: 12px; background: #58b368; color: #fff; font-weight: 800; }
.inde-phrase .vide { background: #eee7f6; color: var(--ink-soft); }
.inde-phrase b { font-size: 1.2rem; margin-left: 4px; }
.inde-grille { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px; width: min(100%, 420px); }
.inde-case { position: relative; min-height: 52px; padding: 0; border-radius: 14px; border: 3px solid #e6d6b4; background: #fffaf0; display: flex; align-items: center; justify-content: center; font-weight: 800; }
.inde-case small { position: absolute; top: 2px; left: 7px; font-size: .74rem; color: #a08a5c; z-index: 1; }
.inde-case strong { font-size: 1.12rem; position: relative; z-index: 1; }
.inde-case.apres { opacity: .5; border-style: dashed; }
.inde-case.apres.pleine { opacity: .85; }
.inde-case.etoile { border-color: #d99a00; background: #fff4c9; }
.inde-case.etoile svg { position: absolute; width: 46px; height: 46px; opacity: .85; }
.inde-case.pleine { background: var(--p); border-color: color-mix(in srgb, var(--p) 75%, #3b3355); color: #fff; }
.inde-case.pleine small { color: #fff; }
.inde-case.etoile.pleine svg { opacity: .35; }
.inde-case.depart { box-shadow: 0 0 0 4px var(--ink); }
.inde-case.now { outline: 4px solid #ffb020; outline-offset: 2px; }
.inde-case.gagne { animation: pop .5s; background: #ffd84d; color: var(--ink); border-color: #d99a00; }
.inde-case.gagne svg { display: none; }
.inde-case.rate { animation: shake .4s; }
@media (hover: hover) { button.inde-case:not(.pleine):hover { background: #fff0cd; } }
`;

registerKit({
  id: 'inde',
  instruments: { sitar, tanpura, bansuri, sarangi, tabla, manjira, indeVoix, indeMains },
  modes: {
    indeBhairav: [0, 1, 4, 5, 7, 8, 11],
    indeYaman: [0, 2, 4, 6, 7, 9, 11],
    indeBhupali: [0, 2, 4, 7, 9],
  },
  events: {
    // Un grillon : une petite rafale très aiguë.
    indeGrillon(level) { const f = between(3900, 4500); calls(level, Array.from({ length: Math.round(between(5, 9)) }, () => [f, f * 1.01, 0.028]), { gain: 0.007, gap: 0.03 }); },
    // Le koël, qui chante au printemps : « kou-ouu », de plus en plus haut.
    indeKoel(level) { const f = between(760, 900); calls(level, [0, 1, 2].slice(0, Math.round(between(1, 3))).flatMap((i) => { const k = 1.09 ** i; return [[f * k, f * 1.12 * k, 0.15], [f * 1.35 * k, f * 1.72 * k, 0.4]]; }), { gain: 0.02, gap: 0.09 }); },
    // Un paon, très loin.
    indePaon(level) { calls(level, [[610, 940, 0.22], [930, 660, 0.5]], { type: 'triangle', gain: 0.011, gap: 0.02 }); },
    indePigeon(level) { const f = between(300, 350); calls(level, [[f, f * 1.1, 0.16], [f * 1.2, f * 1.06, 0.3], [f, f * 0.94, 0.34]], { gain: 0.034, gap: 0.05 }); },
    // Des grelots de danse, à la cheville de quelqu'un qui passe.
    indeGrelot(level) { calls(level, Array.from({ length: Math.round(between(4, 8)) }, () => { const f = between(3600, 5600); return [f, f * 0.995, 0.12]; }), { gain: 0.007, gap: between(0.02, 0.09) }); },
    // Le gecko : « tchik-tchik-tchik ».
    indeGecko(level) { calls(level, Array.from({ length: Math.round(between(4, 7)) }, () => [between(1900, 2200), 1300, 0.032]), { type: 'triangle', gain: 0.02, gap: 0.1 }); },
    // Des perruches, trois fois bien sûr.
    indePerruche(level) { const f = between(2500, 3000); calls(level, [0, 1, 2].flatMap(() => [[f, f * 1.25, 0.05], [f * 1.25, f * 0.9, 0.08]]), { type: 'triangle', gain: 0.012, gap: 0.05 }); },
    indeCloche(level) { const f = between(1150, 1350); calls(level, [[f, f * 0.999, 1.2]], { gain: 0.014 }); calls(level, [[f * 2.71, f * 2.7, 0.6]], { gain: 0.005 }); },
  },
  places: {
    indeTour: { beds: (l) => { warmUp(); bed(l, 'lowpass', 240, { gain: 0.07, lfo: 0.08 }); }, events: [['indeGrillon', 1, 3], ['owl', 9, 17]] },
    indeLotus: { beds: (l) => { warmUp(); bed(l, 'bandpass', 1300, { Q: 0.5, gain: 0.02, lfo: 0.4, depth: 0.4 }); bed(l, 'lowpass', 260, { gain: 0.05, lfo: 0.1 }); }, events: [['drip', 1.5, 4], ['indeKoel', 5, 10], ['indePaon', 9, 17]] },
    indeCour: { beds: (l) => { warmUp(); bed(l, 'lowpass', 280, { gain: 0.07, lfo: 0.2 }); }, events: [['indePigeon', 3, 7], ['indeGrelot', 5, 11]] },
    indeMur: { beds: (l) => { warmUp(); bed(l, 'bandpass', 460, { Q: 1, gain: 0.06, lfo: 0.09, depth: 0.7 }); }, events: [['indeGecko', 4, 9], ['bird', 5, 11]] },
    indeBanian: { beds: (l) => { warmUp(); bed(l, 'bandpass', 760, { Q: 0.5, gain: 0.045, lfo: 0.16, depth: 0.7 }); }, events: [['indePerruche', 2, 6], ['indeKoel', 7, 13]] },
    indeCadran: { beds: (l) => { warmUp(); bed(l, 'bandpass', 540, { Q: 0.6, gain: 0.05, lfo: 0.14, depth: 0.6 }); }, events: [['bird', 1.8, 5], ['indeCloche', 7, 13], ['indeKoel', 8, 15]] },
  },
  accessory: { id: 'indeGuirlande', name: 'Guirlande de fête', onBody: true, svg: GUIRLANDE },
  memory: {
    sounds: [{ id: 'bansuri', name: 'Bansuri', unlock: ['inde', 'jardin'] }, { id: 'sitar', name: 'Sitar', unlock: ['inde', 'mur'] }],
    levels: [{ id: 'indeYaman', name: 'La gamme de Yaman', desc: '7 notes, avec Fa♯, pour le début de la nuit', midis: [60, 62, 64, 66, 67, 69, 71], lights: 'first', color: '#7a6ad8', unlock: ['inde', 'jardin'] }],
  },
  challenges: { indeTala, indeTihai },
  css,
});
