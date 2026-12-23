// Kit de l'aventure « La nuit des lanternes » (Japon) : koto, shamisen, flûtes de bambou, tambours et petits métaux, deux
// gammes de cinq notes (plus celle d'Okinawa), les bruits d'un soir d'été, et deux défis inédits :
//   japonDonka : chanter le rythme (« don », « ka »), puis le jouer au milieu ou sur le bord du taiko ;
//   japonMa    : sentir la longueur d'un silence (le « ma »), et jouer la dernière note au bon moment.
import { registerKit } from '../kit.js';
import { judgeTaps } from '../challenges.js';
import { getCtx, stopMusic } from '../../audio.js';
import { filter, gain, noise, osc, playInstrument, plucked, pluckSamples, voice } from '../../instruments.js';
import { bed, between, calls } from '../../ambience.js';
import { freqOfMidi } from '../../music.js';
import { animate, fr, h, shuffle } from '../../ui.js';

// ---------- Cordes ----------
const STRINGS = {
  koto: { seconds: 3, t60: 2.8, bright: 0.72 },
  shamisen: { seconds: 1.5, t60: 0.85, bright: 0.95 },
};

/** Koto : de longues cordes sur une caisse de paulownia, pincées par un onglet qui claque un peu. */
const kotoString = plucked('koto', { level: 0.44, ring: 1.4, max: 3, body: () => ['peaking', 1500, 0.8] });
function koto(midi, opts = {}) {
  const { vel = 0.75, ...rest } = opts;
  voice(rest, 0.06, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.09, t0);
    env.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.03);
    const nail = noise(c);
    const hp = filter(c, 'bandpass', 3800, 1.2);
    nail.connect(hp).connect(env);
    add.source(nail);
    add.node(hp);
  });
  return kotoString(midi, opts);
}

const shamiBuffers = new Map();
let buzzCurve = null;
/** Une courbe qui « froisse » le son : la corde frôle le bois et ajoute plein d'harmoniques aiguës. */
function buzz() {
  if (!buzzCurve) {
    buzzCurve = new Float32Array(1025);
    for (let i = 0; i <= 1024; i++) {
      const x = i / 512 - 1;
      buzzCurve[i] = Math.max(0, x - 0.02) ** 0.5 * 0.9 - Math.max(0, -x - 0.35) * 0.8;
    }
  }
  return buzzCurve;
}

/** Shamisen : corde courte et claquante, plectre qui frappe aussi la caisse. sawari : le bourdonnement de la corde. */
const shami = (sawari) => (midi, { dur = 0.6, vel = 0.75, to = midi, ...opts } = {}) => {
  const length = Math.max(0.7, Math.min(1.5, dur + 0.55));
  return voice(opts, length, (c, t0, env, add) => {
    if (!shamiBuffers.has(midi)) {
      const data = pluckSamples(c.sampleRate, midi, STRINGS.shamisen);
      const buf = c.createBuffer(1, data.length, c.sampleRate);
      buf.copyToChannel(data, 0);
      shamiBuffers.set(midi, buf);
    }
    const s = c.createBufferSource();
    s.buffer = shamiBuffers.get(midi);
    if (to !== midi) {
      s.playbackRate.setValueAtTime(1, t0 + dur * 0.25);
      s.playbackRate.exponentialRampToValueAtTime(2 ** ((to - midi) / 12), t0 + dur * 0.55);
    }
    env.gain.setValueAtTime(vel * 0.4, t0);
    env.gain.setTargetAtTime(0, t0 + length - 0.2, 0.05);
    const box = filter(c, 'peaking', 820, 1);
    box.gain.value = 8;
    const thin = filter(c, 'highpass', 150, 0.6);
    s.connect(thin).connect(box).connect(env);
    add.node(thin, box);
    if (sawari) {
      // Plus la corde est grave, plus elle bourdonne (c'est la première corde qui frôle le manche).
      const depth = Math.max(0.25, Math.min(1, (72 - midi) / 16));
      const shape = c.createWaveShaper();
      shape.curve = buzz();
      const hp = filter(c, 'highpass', 1500, 0.8);
      const nose = filter(c, 'peaking', 2700, 1.4);
      nose.gain.value = 9;
      const g = gain(c, 0);
      g.gain.setValueAtTime(0.12 * depth, t0);
      g.gain.linearRampToValueAtTime(0.62 * depth, t0 + 0.09);
      g.gain.exponentialRampToValueAtTime(0.04, t0 + length);
      s.connect(shape).connect(hp).connect(nose).connect(g).connect(env);
      add.node(shape, hp, nose, g);
    }
    // Le plectre (bachi) frappe la peau en même temps que la corde.
    const slap = noise(c);
    const lp = filter(c, 'bandpass', 950, 0.8);
    const sg = gain(c, 0.55);
    sg.gain.setValueAtTime(0.55, t0);
    sg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
    slap.connect(lp).connect(sg).connect(env);
    const skin = osc(c, 'sine', 240);
    skin.frequency.setValueAtTime(300, t0);
    skin.frequency.exponentialRampToValueAtTime(190, t0 + 0.05);
    const kg = gain(c, 0.3);
    kg.gain.setValueAtTime(0.3, t0);
    kg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.09);
    skin.connect(kg).connect(env);
    add.source(s, slap, skin);
    add.node(lp, sg, kg);
  });
};

// ---------- Flûtes de bambou ----------
/**
 * air : force du souffle ; scoop : la note part d'un peu plus bas (centièmes de ton) ; yuri : ampleur du vibrato, qui
 * n'arrive que sur les notes longues ; parts : harmoniques ; attack : douceur du début.
 */
const bamboo = ({ air, scoop, yuri, parts, attack, level }) => (midi, { dur = 0.9, vel = 0.75, to = midi, ...opts } = {}) => {
  const f = freqOfMidi(midi);
  dur = Math.max(0.14, dur);
  return voice(opts, dur + 0.4, (c, t0, env, add) => {
    const amp = vel * level;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp * 0.85, t0 + attack);
    env.gain.linearRampToValueAtTime(amp, t0 + Math.max(attack + 0.02, dur * 0.45));
    env.gain.setTargetAtTime(amp * 0.7, t0 + Math.max(attack + 0.03, dur * 0.6), 0.2);
    env.gain.setTargetAtTime(0, t0 + dur, 0.07);
    const vib = osc(c, 'sine', 4.6);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.45);
    vibAmt.gain.linearRampToValueAtTime(yuri, t0 + 1.3);
    vib.connect(vibAmt);
    add.source(vib);
    add.node(vibAmt);
    for (const [k, a] of parts) {
      const o = osc(c, 'sine', f * k);
      o.detune.setValueAtTime(-scoop, t0);
      o.detune.linearRampToValueAtTime(0, t0 + 0.09);
      if (to !== midi) {
        o.detune.setValueAtTime(0, t0 + dur * 0.35);
        o.detune.linearRampToValueAtTime((to - midi) * 100, t0 + dur * 0.65);
      }
      vibAmt.connect(o.detune);
      const g = gain(c, a);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    }
    // Le souffle : un « fff » bien net au départ, puis un filet d'air qui reste dans le son.
    const breath = noise(c);
    const near = filter(c, 'bandpass', f * 2, 1.6);
    const high = filter(c, 'bandpass', 4200, 0.7);
    const bg = gain(c, 0);
    bg.gain.setValueAtTime(air * 1.6, t0);
    bg.gain.setTargetAtTime(air * 0.34, t0 + 0.05, 0.07);
    const hg = gain(c, 0.35);
    breath.connect(near).connect(bg).connect(env);
    breath.connect(high).connect(hg).connect(bg);
    add.source(breath);
    add.node(near, high, bg, hg);
  });
};
const shakuhachi = bamboo({ air: 0.62, scoop: 70, yuri: 22, attack: 0.07, level: 0.27, parts: [[1, 1], [2, 0.3], [3, 0.12], [4, 0.04]] });
/** Shinobue : la petite flûte de travers des fêtes, claire et légère. */
const japonFue = bamboo({ air: 0.24, scoop: 30, yuri: 9, attack: 0.03, level: 0.2, parts: [[1, 1], [2, 0.38], [3, 0.2], [4, 0.09], [5, 0.04]] });

// ---------- Tambours et petits chocs ----------
/** Un petit choc de bois : quelques fréquences qui s'éteignent très vite, et un peu de bruit. */
function knock(c, t0, env, add, partials, { click = 0.4, band = 2200 } = {}) {
  for (const [hz, a, d] of partials) {
    const o = osc(c, 'sine', hz);
    const g = gain(c, a);
    g.gain.setValueAtTime(a, t0);
    g.gain.exponentialRampToValueAtTime(0.0006, t0 + d);
    o.connect(g).connect(env);
    add.source(o);
    add.node(g);
  }
  const n = noise(c);
  const bp = filter(c, 'bandpass', band, 1);
  const ng = gain(c, click);
  ng.gain.setValueAtTime(click, t0);
  ng.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.03);
  n.connect(bp).connect(ng).connect(env);
  add.source(n);
  add.node(bp, ng);
}

/** Taiko. En dessous de 50 : « don », au milieu de la peau ; au-dessus : « ka », sur le bord en bois. */
function taiko(midi, { vel = 0.75, ...opts } = {}) {
  if (midi >= 50) {
    return voice(opts, 0.24, (c, t0, env, add) => {
      env.gain.setValueAtTime(vel * 0.62, t0);
      knock(c, t0, env, add, [[760, 0.62, 0.15], [1180, 0.5, 0.1], [1930, 0.3, 0.05]], { click: 0.9 });
    });
  }
  return voice(opts, 1.1, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.62, t0);
    env.gain.exponentialRampToValueAtTime(0.0006, t0 + 1.05);
    // La peau : une note grave qui descend, et deux modes plus aigus pour qu'on l'entende aussi sur une tablette.
    for (const [type, from, to, a, d] of [['sine', 150, 82, 1, 1], ['triangle', 205, 131, 0.42, 0.32], ['sine', 320, 214, 0.22, 0.16]]) {
      const o = osc(c, type, to);
      o.frequency.setValueAtTime(from, t0);
      o.frequency.exponentialRampToValueAtTime(to, t0 + 0.07);
      const g = gain(c, a);
      g.gain.setValueAtTime(a, t0);
      g.gain.exponentialRampToValueAtTime(0.0006, t0 + d);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    }
    const stick = noise(c);
    const lp = filter(c, 'lowpass', 1300);
    const g = gain(c, 0.5);
    g.gain.setValueAtTime(0.5, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
    stick.connect(lp).connect(g).connect(env);
    add.source(stick);
    add.node(lp, g);
  });
}

/** Shime-daiko : le petit tambour très tendu qui garde la pulsation. */
function japonShime(midi, { vel = 0.75, ...opts } = {}) {
  const strong = midi < 50;
  return voice(opts, 0.24, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (strong ? 0.5 : 0.26), t0);
    knock(c, t0, env, add, [[strong ? 392 : 415, 0.9, strong ? 0.18 : 0.09], [655, 0.4, 0.08], [1010, 0.2, 0.05]], { click: 0.7, band: 3000 });
  });
}

/** Kotsuzumi, le petit tambour en sablier du nō. En dessous de 50 : « pon », dont la note remonte ; au-dessus : « ta ». */
function japonTsuzumi(midi, { vel = 0.75, ...opts } = {}) {
  if (midi >= 50) {
    return voice(opts, 0.12, (c, t0, env, add) => {
      env.gain.setValueAtTime(vel * 0.42, t0);
      knock(c, t0, env, add, [[880, 0.7, 0.06], [1420, 0.4, 0.04]], { click: 0.8, band: 2600 });
    });
  }
  return voice(opts, 0.62, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.6, t0);
    env.gain.setTargetAtTime(vel * 0.4, t0 + 0.05, 0.1);
    env.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.6);
    for (const [k, a] of [[1, 0.9], [2.02, 0.28], [3.1, 0.1]]) {
      const o = osc(c, 'sine', 205 * k);
      // La main serre les cordes juste après le coup : le son se relève, « po-on ».
      o.frequency.setValueAtTime(186 * k, t0);
      o.frequency.exponentialRampToValueAtTime(232 * k, t0 + 0.2);
      const g = gain(c, a);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    }
    const tap = noise(c);
    const bp = filter(c, 'bandpass', 900, 1);
    const g = gain(c, 0.5);
    g.gain.setValueAtTime(0.5, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.03);
    tap.connect(bp).connect(g).connect(env);
    add.source(tap);
    add.node(bp, g);
  });
}

/** Des lames de métal : chaque fréquence s'éteint à son rythme. */
function metal(opts, length, amp, partials) {
  return voice(opts, length, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.004);
    env.gain.setValueAtTime(amp, t0 + length - 0.05);
    env.gain.linearRampToValueAtTime(0.0001, t0 + length);
    for (const [hz, a, d] of partials) {
      const o = osc(c, 'sine', hz);
      const g = gain(c, a);
      g.gain.setValueAtTime(a, t0);
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + d);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    }
  });
}

/** Kane : le petit gong de main des fêtes. En dessous de 50 : « chan », qui sonne ; au-dessus : « chiki », étouffé. */
function kane(midi, { vel = 0.75, ...opts } = {}) {
  return midi < 50
    ? metal(opts, 0.6, vel * 0.22, [[1240, 0.7, 0.5], [2090, 0.8, 0.42], [3320, 0.6, 0.26], [4870, 0.4, 0.14], [6900, 0.2, 0.07]])
    : metal(opts, 0.12, vel * 0.17, [[2090, 0.8, 0.07], [3320, 0.7, 0.05], [4870, 0.5, 0.04], [6900, 0.3, 0.03]]);
}

/** Fūrin : la clochette de verre suspendue à la fenêtre, l'été. */
function furin(midi, { vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  return metal(opts, 2, vel * 0.34, [[f, 0.9, 1.9], [f * 2.76, 0.24, 0.8], [f * 5.4, 0.12, 0.3]]);
}

/** Shishi-odoshi : le bambou du jardin qui bascule et tape sur sa pierre : « kon ! » */
function japonBambou(midi, { vel = 0.75, ...opts } = {}) {
  return voice(opts, 0.4, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.85, t0);
    knock(c, t0, env, add, [[392, 0.8, 0.3], [588, 0.35, 0.16], [1130, 0.3, 0.07]], { click: 0.5, band: 1500 });
  });
}

/** Une goutte d'eau, qui monte un tout petit peu en tombant. */
function japonGoutte(midi, { vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi + 12);
  return voice(opts, 0.16, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * 0.26, t0 + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.15);
    const o = osc(c, 'sine', f);
    o.frequency.setValueAtTime(f * 0.94, t0);
    o.frequency.exponentialRampToValueAtTime(f * 1.12, t0 + 0.1);
    o.connect(env);
    add.source(o);
  });
}

/** Feu d'artifice : un sifflement qui monte, un « don » très loin, puis des étincelles. */
function japonHanabi(midi, { vel = 0.75, ...opts } = {}) {
  return voice(opts, 2.6, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel, t0);
    const up = osc(c, 'sine', 700);
    up.frequency.setValueAtTime(620, t0);
    up.frequency.exponentialRampToValueAtTime(1900, t0 + 0.85);
    const ug = gain(c, 0);
    ug.gain.setValueAtTime(0.0001, t0);
    ug.gain.linearRampToValueAtTime(0.055, t0 + 0.2);
    ug.gain.linearRampToValueAtTime(0.0001, t0 + 0.85);
    up.connect(ug).connect(env);
    const boom = osc(c, 'sine', 70);
    boom.frequency.setValueAtTime(130, t0 + 0.98);
    boom.frequency.exponentialRampToValueAtTime(52, t0 + 1.25);
    const bg = gain(c, 0);
    bg.gain.setValueAtTime(0, t0 + 0.97);
    bg.gain.linearRampToValueAtTime(0.42, t0 + 0.99);
    bg.gain.exponentialRampToValueAtTime(0.0008, t0 + 1.9);
    boom.connect(bg).connect(env);
    const crackle = noise(c);
    const hp = filter(c, 'bandpass', 2600, 0.6);
    const cg = gain(c, 0);
    cg.gain.setValueAtTime(0, t0 + 0.97);
    cg.gain.linearRampToValueAtTime(0.2, t0 + 0.99);
    cg.gain.exponentialRampToValueAtTime(0.02, t0 + 1.2);
    // Les étincelles : de petits éclats de plus en plus espacés.
    for (let i = 0, t = 1.25; t < 2.4; i++, t += 0.045 + i * 0.006) {
      cg.gain.setValueAtTime(0.05 * (1 - i / 30), t0 + t);
      cg.gain.exponentialRampToValueAtTime(0.0008, t0 + t + 0.03);
    }
    crackle.connect(hp).connect(cg).connect(env);
    add.source(up, boom, crackle);
    add.node(ug, bg, hp, cg);
  });
}

// ---------- Bruits d'un soir d'été ----------
const EVENTS = {
  japonKon(level) { calls(level, [[405, 390, 0.2]], { type: 'triangle', gain: 0.05 }); calls(level, [[1140, 1120, 0.05]], { gain: 0.03 }); },
  japonPlouf(level) { const f = between(260, 420); calls(level, [[f, f * 2.3, 0.07], [f * 1.7, f * 0.8, 0.1]], { gain: 0.05, gap: 0.015 }); },
  // La cigale du soir (higurashi) : « kana-kana-kana… », de plus en plus doucement.
  japonHigurashi(level) {
    const f = between(2700, 3100);
    const n = Math.round(between(9, 14));
    for (let i = 0; i < n; i++) setTimeout(() => calls(level, [[f, f * 1.05, 0.045], [f * 0.94, f * 0.92, 0.05]], { type: 'triangle', gain: 0.009 * (1 - i / (n + 3)), gap: 0.01 }), i * (125 + i * 5));
  },
  // Le grillon-clochette (suzumushi) : « riiin, riiin ».
  japonSuzumushi(level) {
    const f = between(3300, 3700);
    for (let k = 0; k < 2; k++) setTimeout(() => calls(level, Array.from({ length: 13 }, () => [f, f * 0.995, 0.03]), { gain: 0.007, gap: 0.012 }), k * 900);
  },
  japonFurin(level) { const f = [2093, 2349.3, 2637][Math.floor(Math.random() * 3)]; calls(level, [[f, f * 0.999, 1.3], [f * 1.335, f * 1.333, 1]], { gain: 0.016, gap: -1 }); },
  japonChun(level) { const f = between(3500, 4300); calls(level, Array.from({ length: Math.round(between(2, 4)) }, () => [f * 1.1, f * 0.72, 0.055]), { gain: 0.016, gap: 0.09 }); },
  japonLoin(level) { calls(level, [[120, 68, 0.3], [120, 68, 0.16], [120, 68, 0.3]], { type: 'triangle', gain: 0.07, gap: 0.12 }); },
};
const PLACES = {
  japonEtang: { beds: (l) => { bed(l, 'bandpass', 1300, { Q: 0.5, gain: 0.022, lfo: 0.35, depth: 0.4 }); bed(l, 'lowpass', 260, { gain: 0.04, lfo: 0.1 }); }, events: [['japonKon', 5, 9], ['japonPlouf', 2.5, 7]] },
  japonRiviere: { beds: (l) => { bed(l, 'bandpass', 760, { Q: 0.5, gain: 0.05, lfo: 0.24, depth: 0.5 }); bed(l, 'bandpass', 1900, { Q: 0.5, gain: 0.016, lfo: 0.5, depth: 0.4 }); }, events: [['japonHigurashi', 4, 9], ['frog', 4, 9]] },
  japonBambous: { beds: (l) => { bed(l, 'bandpass', 640, { Q: 0.8, gain: 0.05, lfo: 0.09, depth: 0.85 }); bed(l, 'bandpass', 2600, { Q: 0.6, gain: 0.012, lfo: 0.13, depth: 0.9 }); }, events: [['japonKon', 7, 12], ['japonSuzumushi', 5, 10]] },
  japonOnsen: { beds: (l) => { bed(l, 'lowpass', 420, { gain: 0.075, lfo: 0.3 }); bed(l, 'bandpass', 1500, { Q: 0.5, gain: 0.014, lfo: 0.2 }); }, events: [['bubble', 0.7, 2], ['drip', 2, 5]] },
  japonNo: { beds: (l) => bed(l, 'lowpass', 300, { gain: 0.07, lfo: 0.45 }), events: [['crackle', 0.4, 1.5], ['japonSuzumushi', 5, 10], ['japonChun', 5, 11]] },
  japonFete: { beds: (l) => { bed(l, 'bandpass', 420, { Q: 0.7, gain: 0.05, lfo: 0.2, depth: 0.4 }); bed(l, 'lowpass', 240, { gain: 0.05, lfo: 0.12 }); }, events: [['japonFurin', 2, 5], ['japonLoin', 5, 10], ['japonHigurashi', 8, 15]] },
};

// ---------- Défi « don / ka » ----------
/**
 * Les syllabes d'un rythme écrit avec D (don), K (ka) et - (silence) : deux coups collés se disent « doko » ou « kara ».
 * @returns {Array<null|{kind:'don'|'ka', say:string, kana:string}>} une case par pulsation
 */
export function donkaSyllables(pattern) {
  const out = Array(pattern.length).fill(null);
  for (let i = 0; i < pattern.length; i++) {
    const p = pattern[i];
    if (p === '-') continue;
    const don = p === 'D';
    const kind = don ? 'don' : 'ka';
    if (pattern[i + 1] === p) {
      out[i] = don ? { kind, say: 'do', kana: 'ド' } : { kind, say: 'ka', kana: 'カ' };
      out[++i] = don ? { kind, say: 'ko', kana: 'コ' } : { kind, say: 'ra', kana: 'ラ' };
    } else out[i] = don ? { kind, say: 'don', kana: 'ドン' } : { kind, say: 'ka', kana: 'カッ' };
  }
  return out;
}

/**
 * Compare les coups joués au rythme : d'abord les « don », puis les « ka », chacun avec la tolérance de judgeTaps.
 * @param {{t:number, kind:'don'|'ka'}[]} expected @param {{t:number, kind:'don'|'ka'}[]} taps
 * @returns {{ok:boolean, rhythm:boolean}} rhythm : le rythme était bon, même si un coup s'est trompé de place
 */
export function judgeDonka(expected, taps, tolerance) {
  const times = (list, kind) => list.filter((x) => !kind || x.kind === kind).map((x) => x.t);
  const ok = ['don', 'ka'].every((kind) => {
    const want = times(expected, kind);
    const got = times(taps, kind);
    return want.length ? judgeTaps(want, got, tolerance).ok : !got.length;
  });
  return { ok, rhythm: judgeTaps(times(expected), times(taps), tolerance).ok };
}

const DRUM = `<svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="116" fill="#8c3527" stroke="#5f2017" stroke-width="4"/><circle cx="120" cy="120" r="94" fill="none" stroke="#a8503e" stroke-width="5"/>${Array.from({ length: 24 }, (_, i) => { const a = (Math.PI / 12) * i; return `<circle cx="${(120 + Math.cos(a) * 107).toFixed(1)}" cy="${(120 + Math.sin(a) * 107).toFixed(1)}" r="4.6" fill="#2f2a3c"/>`; }).join('')}<circle cx="120" cy="120" r="74" fill="#fbf0d9" stroke="#d9c29a" stroke-width="3"/></svg>`;

function japonDonka(api, spec, level) {
  const patterns = shuffle(spec.patterns[level]);
  const goal = patterns.length;
  const REPEAT = 2;
  let round = 0;
  let misses = 0;
  let taps = null;
  let origin = 0;
  let turn = 0; // un numéro par essai : « Réécouter » annule l'essai en cours
  let bar = patterns[0].hits.length;

  const track = h('div', { class: 'japon-score', 'aria-hidden': 'true' });
  const status = h('p', { class: 'adv-ask', 'aria-live': 'assertive' });
  let cells = [];
  const hit = (kind) => {
    playInstrument('taiko', kind === 'don' ? 45 : 60, { quiet: true, kind: 'sfx' });
    animate(kind === 'don' ? donBtn : kaBtn, 'hit');
    taps?.push({ t: getCtx().currentTime - origin, kind });
  };
  const zone = (kind, label, kana) => {
    const b = h('button', { class: `japon-${kind}`, type: 'button', 'aria-label': kind === 'don' ? 'Don : au milieu de la peau' : 'Ka : sur le bord en bois' }, h('strong', {}, label), h('small', {}, kana));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(kind); });
    // Clavier (Entrée) et lecteurs d'écran : un clic sans doigt ni souris.
    b.addEventListener('click', (e) => { if (e.detail === 0 && performance.now() - keyAt > 600) hit(kind); });
    return b;
  };
  let keyAt = -1000;
  const kaBtn = zone('ka', 'ka', 'カッ');
  const donBtn = zone('don', 'don', 'ドン');
  const drum = h('div', { class: 'japon-drum', role: 'group', 'aria-label': 'Le taiko' }, h('div', { class: 'japon-drum-art', html: DRUM }), kaBtn, donBtn);

  const pulseLen = () => spec.pulse[level] * (1 + Math.min(misses, 3) * 0.12); // plus lent après une erreur
  const strokes = (p) => donkaSyllables(p).flatMap((s, i) => (s ? [{ i, kind: s.kind }] : []));
  function light(count, pulse, fromMs, mine) {
    for (let i = 0; i < count; i++) api.later(() => { if (mine === turn) cells.forEach((c, k) => c.classList.toggle('now', k === i % bar)); }, fromMs + i * pulse * 1000);
    api.later(() => { if (mine === turn) cells.forEach((c) => c.classList.remove('now')); }, fromMs + count * pulse * 1000);
  }
  function show(p) {
    bar = p.hits.length;
    cells = donkaSyllables(p.hits).map((s) => h('div', { class: `japon-cell ${s ? s.kind : 'su'}` }, h('i', {}), h('strong', {}, s ? s.say : '·'), h('small', {}, s ? s.kana : '')));
    track.replaceChildren(...cells);
  }
  function listen() {
    stopMusic();
    const mine = ++turn;
    taps = null;
    drum.classList.remove('ready');
    const p = patterns[round];
    show(p);
    const pulse = pulseLen();
    status.textContent = fr(`Écoute, et chante : « ${p.name} »`);
    for (let r = 0; r < REPEAT; r++) for (const { i, kind } of strokes(p.hits)) playInstrument('taiko', kind === 'don' ? 45 : 60, { delay: 0.3 + (r * bar + i) * pulse, vel: 0.8 });
    light(bar * REPEAT, pulse, 330, mine);
    api.later(() => { if (mine === turn) play(); }, (0.3 + bar * REPEAT * pulse) * 1000 + 350);
  }
  function play() {
    const mine = turn;
    const p = patterns[round];
    const pulse = pulseLen();
    status.textContent = 'Prépare-toi… 1, 2, 3, 4…';
    // Le kane compte une mesure, puis continue tout doucement.
    for (let i = 0; i < bar * (1 + REPEAT); i += 2) playInstrument('kane', i % bar ? 60 : 45, { delay: i * pulse, vel: i < bar ? 0.6 : 0.34, quiet: true });
    origin = getCtx().currentTime + 0.03 + bar * pulse;
    light(bar * (1 + REPEAT), pulse, 30, mine);
    api.later(() => { if (mine === turn) { status.textContent = fr('À toi, joue !'); drum.classList.add('ready'); } }, bar * pulse * 1000 - 200);
    taps = [];
    api.later(() => { if (mine === turn) judge(p, pulse); }, bar * (1 + REPEAT) * pulse * 1000 + 350);
  }
  function judge(p, pulse) {
    const expected = Array.from({ length: REPEAT }, (_, r) => strokes(p.hits).map(({ i, kind }) => ({ t: (r * bar + i) * pulse, kind }))).flat();
    const mine = taps.filter((x) => x.t > -pulse * 0.8); // les coups d'échauffement ne comptent pas
    taps = null;
    drum.classList.remove('ready');
    const result = judgeDonka(expected, mine, Math.min(pulse * 0.62, 0.13 + misses * 0.03));
    if (result.ok) {
      round++;
      misses = 0;
      status.textContent = fr('ドンドン！ ✨');
      api.progress(round, goal);
      api.good();
      api.later(() => (round >= goal ? api.done() : listen()), 1500);
      return;
    }
    misses++;
    status.textContent = fr('On réessaie ?');
    api.bad(!mine.length ? 'Joue sur le tambour quand je dis « À toi » : au milieu, ou sur le bord !'
      : result.rhythm ? 'Quel bon rythme ! Mais un coup s’est trompé de place : « don » au milieu, « ka » sur le bord.'
        : mine.length > expected.length ? 'Un peu trop de coups ! Chante d’abord le rythme, puis joue-le.'
          : mine.length < expected.length ? 'Il manque des coups ! Chante d’abord le rythme, puis joue-le.' : spec.hint);
    // Sauf si l'enfant a déjà touché « Réécouter ».
    const now = turn;
    api.later(() => { if (now === turn) listen(); }, 2600);
  }
  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, status, track, drum, h('p', { class: 'kbd-hint muted' }, 'Au clavier : barre d’espace = don, touche K = ka')),
    h('div', { class: 'ex-tools' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => { if (round < goal && !status.textContent.includes('✨')) listen(); } }, '🔁 Réécouter')));
  const press = (kind) => (e) => { if (!e.repeat) { keyAt = performance.now(); hit(kind); } };
  for (const k of [' ', 'd', 'D']) api.key(k, press('don'));
  for (const k of ['k', 'K']) api.key(k, press('ka'));
  show(patterns[0]);
  api.progress(0, goal);
  api.later(listen, 600);
}

// ---------- Défi du « ma » ----------
/** Tolérance (secondes) autour de la fin d'un silence de `beats` temps : plus il est long, plus elle est grande. */
export const maTolerance = (beats, pulse, misses = 0) => pulse * Math.min(0.5, 0.3 + 0.03 * beats + 0.05 * misses);

/** La note jouée après un silence : -1 trop tôt, 0 au bon moment, 1 trop tard. Même tolérance au retard que judgeTaps. */
export function judgeMa(target, tap, beats, pulse, misses = 0) {
  if (judgeTaps([target], [tap], maTolerance(beats, pulse, misses)).ok) return 0;
  return tap < target ? -1 : 1;
}

// Le bambou se remplit pendant le silence. On voit l'eau à travers, sauf quand la brume le cache.
const SHISHI = `<svg viewBox="0 0 320 190" aria-hidden="true">
  <path d="M0 152Q70 138 160 150T320 144V190H0Z" fill="#8fc6a0"/><path d="M150 166Q230 148 320 162V190H138Q128 178 150 166Z" fill="#79bfe0"/><path d="M196 172q8 -5 16 0t16 0M252 180q8 -5 16 0t16 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
  <path d="M34 152Q36 124 66 124Q98 124 100 154Q66 166 34 152Z" fill="#a9acb8" stroke="#7b7f90" stroke-width="2.4"/><path d="M48 138Q56 131 66 131" fill="none" stroke="#d5d8e2" stroke-width="4" stroke-linecap="round"/>
  <path d="M296 156V16" stroke="#5f9a4c" stroke-width="13" stroke-linecap="round"/><path d="M289 60H303M289 108H303" stroke="#447536" stroke-width="3"/><path d="M302 34L246 42" stroke="#447536" stroke-width="13" stroke-linecap="round"/><path d="M302 34L246 42" stroke="#86bf6b" stroke-width="8" stroke-linecap="round"/>
  <path class="japon-water" d="M243 46Q236 52 236 68" fill="none" stroke="#5fb4e6" stroke-width="5" stroke-linecap="round"/>
  <g class="japon-tube"><path d="M72 84H232L246 108H72Q64 96 72 84Z" fill="#a5d380" stroke="#4f8a3e" stroke-width="3" stroke-linejoin="round"/><path d="M168 89H231L240 104H168Z" fill="#f4fbe9"/><g class="japon-fill"><path d="M168 89H231L240 104H168Z" fill="#5fb4e6"/></g><path d="M112 84V108M160 84V108" stroke="#4f8a3e" stroke-width="3.4"/><path d="M80 90H106" stroke="#dcf2c6" stroke-width="3.4" stroke-linecap="round"/></g>
  <path d="M150 156V88M170 156V88" stroke="#6d8f4b" stroke-width="8" stroke-linecap="round"/><circle cx="160" cy="96" r="6" fill="#4f6d34"/><path d="M142 96H178" stroke="#4f6d34" stroke-width="4" stroke-linecap="round"/>
  <g class="japon-mist" fill="#fff"><ellipse cx="176" cy="92" rx="62" ry="22"/><ellipse cx="222" cy="106" rx="54" ry="18"/><ellipse cx="206" cy="78" rx="44" ry="16"/><g fill="none" stroke="#cfd6ea" stroke-width="3" stroke-linecap="round"><path d="M136 92q12 -9 24 0t24 0M196 104q12 -9 24 0t24 0"/></g></g>
  <text class="japon-kon" x="66" y="112" text-anchor="middle">コン！</text></svg>`;

function japonMa(api, spec, level) {
  const rounds = spec.rounds[level];
  const pulse = spec.pulse[level];
  const phrases = shuffle(spec.phrases);
  let round = 0;
  let misses = 0;
  let turn = 0;
  let waiting = null; // l'essai en cours : { target, from, beats }
  let beads = [];

  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const line = h('div', { class: 'japon-ma-line', 'aria-hidden': 'true' });
  const pad = h('button', { class: 'japon-shishi', type: 'button', 'aria-label': 'Le bambou : jouer la dernière note', html: SHISHI });
  const fill = pad.querySelector('.japon-fill');
  const lead = () => phrases[round % phrases.length].lead;
  /** Le bambou bascule, se vide, et retombe sur sa pierre dans `delay` secondes : « kon ! » */
  function kon(delay) {
    const mine = turn;
    const start = Math.max(0, delay * 1000 - 380);
    playInstrument('japonBambou', 60, { delay, vel: 0.7, quiet: true });
    api.later(() => animate(pad, 'tip'), start);
    api.later(() => { if (mine === turn) water(0, 0.2); }, start + 220);
  }

  /** L'eau monte jusqu'à `level` (0 à 1) en `seconds`. */
  function water(to, seconds) {
    fill.style.transition = seconds ? `transform ${seconds}s linear` : 'none';
    fill.style.transform = `scaleX(${to})`;
  }
  function draw() {
    const { beats } = rounds[round];
    beads = [
      ...lead().map(() => h('span', { class: 'note' }, '♪')),
      ...Array.from({ length: beats }, () => h('span', { class: 'ma' }, 'ま')),
      h('span', { class: 'last' }, '♪')];
    line.replaceChildren(...beads);
  }
  function light(i, at, mine) { api.later(() => { if (mine === turn) beads.forEach((b, k) => b.classList.toggle('now', k === i)); }, at * 1000); }
  /** Joue le début de la phrase. shown : nombre de temps du silence qu'on voit passer. @returns l'instant de la dernière note */
  function phrase(mine, shown, tick) {
    const { beats } = rounds[round];
    const notes = lead();
    const start = 0.5;
    notes.forEach((n, i) => {
      playInstrument(spec.instrument, n.midi, { delay: start + i * pulse, dur: pulse * 0.92, vel: 0.8 });
      light(i, start + i * pulse + 0.03, mine);
    });
    const silence = start + notes.length * pulse + 0.03;
    for (let b = 0; b < beats; b++) {
      if (b < shown) light(notes.length + b, silence + b * pulse, mine);
      if (tick) playInstrument('japonGoutte', 64 + b, { delay: silence - 0.03 + b * pulse, vel: 0.5, quiet: true });
    }
    pad.classList.toggle('foggy', false);
    water(0, 0);
    api.later(() => { if (mine === turn) water(shown >= beats ? 1 : shown / beats, Math.max(0.01, Math.min(shown, beats) * pulse)); }, silence * 1000);
    if (shown < beats) {
      // La brume arrive : maintenant, on compte dans sa tête.
      api.later(() => { if (mine === turn) { pad.classList.add('foggy'); beads.forEach((b) => b.classList.remove('now')); } }, (silence + shown * pulse) * 1000);
    }
    return silence + beats * pulse;
  }
  function listen() {
    stopMusic();
    const mine = ++turn;
    waiting = null;
    pad.classList.remove('ready');
    draw();
    const { beats } = rounds[round];
    status.textContent = fr(`Écoute : ${lead().length} notes, un silence de ${beats} temps… et la dernière note !`);
    const end = phrase(mine, beats, false);
    playInstrument(spec.instrument, phrases[round % phrases.length].last, { delay: end - 0.03, dur: pulse * 1.8, vel: 0.85 });
    light(beads.length - 1, end, mine);
    kon(end + 0.36);
    api.later(() => { if (mine === turn) play(); }, end * 1000 + 2100);
  }
  function play() {
    const mine = turn;
    const { beats, help } = rounds[round];
    const rescue = misses > 1;
    const now = getCtx().currentTime;
    const end = phrase(mine, rescue ? beats : Math.min(beats, help), rescue);
    const target = now + end;
    waiting = { target, from: target - (beats + 0.45) * pulse, beats };
    status.textContent = fr('À toi ! Quand le silence est plein, touche le bambou.');
    pad.classList.add('ready');
    api.later(() => { if (mine === turn && waiting) miss(1, true); }, end * 1000 + Math.max(1100, pulse * 1300));
  }
  function tap() {
    if (!waiting) { animate(pad, 'nudge'); return; }
    const t = getCtx().currentTime;
    if (t < waiting.from) { animate(pad, 'nudge'); return; } // la grue n'a pas fini sa phrase
    const { target, beats } = waiting;
    const verdict = judgeMa(target, t, beats, pulse, misses);
    // On montre où la note est tombée sur la ligne.
    const at = Math.max(lead().length, Math.min(beads.length - 1, Math.round((t - target) / pulse) + beads.length - 1));
    beads.forEach((b) => b.classList.remove('now'));
    beads[at].classList.add(verdict ? 'mine' : 'yes');
    if (verdict) { playInstrument('japonGoutte', 57, { quiet: true, kind: 'sfx' }); miss(verdict); return; }
    waiting = null;
    turn++;
    pad.classList.remove('ready', 'foggy');
    water(1, 0.08);
    playInstrument(spec.instrument, phrases[round % phrases.length].last, { dur: pulse * 1.9, vel: 0.9, quiet: true });
    kon(0.38);
    round++;
    misses = 0;
    status.textContent = fr('Kon ! ✨');
    api.progress(round, rounds.length);
    api.later(() => api.good(spec.praise[(round - 1) % spec.praise.length]), 900); // on laisse d'abord la note fleurir
    api.later(() => (round >= rounds.length ? api.done() : listen()), 3000);
  }
  function miss(verdict, silent = false) {
    waiting = null;
    turn++;
    misses++;
    pad.classList.remove('ready', 'foggy');
    status.textContent = fr('On réécoute…');
    if (verdict > 0) { water(1, 0.1); animate(pad, 'spill'); }
    api.bad(silent ? 'Le silence s’est endormi ! Touche le bambou quand tu sens que la note arrive.'
      : verdict < 0 ? (misses > 1 ? 'Encore un peu trop tôt. Écoute les gouttes : je les fais tomber avec toi.' : 'Trop tôt : le bambou n’est pas encore plein. Laisse le silence grandir !')
        : (misses > 1 ? 'Un peu trop tard. Écoute les gouttes : je les fais tomber avec toi.' : 'Un peu tard : l’eau déborde ! Compte les temps dans ta tête.'));
    const now = turn;
    api.later(() => { if (now === turn) listen(); }, 2600); // sauf si l'enfant a déjà touché « Réécouter »
  }
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
  let keyAt = -1000;
  pad.addEventListener('click', (e) => { if (e.detail === 0 && performance.now() - keyAt > 600) tap(); });
  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card' }, status, line, pad),
    h('div', { class: 'ex-tools' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => { if (round < rounds.length && !status.textContent.includes('✨')) listen(); } }, '🔁 Réécouter')));
  api.key(' ', (e) => { if (!e.repeat) { keyAt = performance.now(); tap(); } });
  draw();
  api.progress(0, rounds.length);
  api.later(listen, 600);
}

// ---------- Tenue : un masque de renard, porté sur le côté de la tête ----------
const FOX = '<path d="M-14 -6L-13 -21Q-12 -24 -9 -22L-2 -14H2L9 -22Q12 -24 13 -21L14 -6Q14 6 5 14Q0 18 -5 14Q-14 6 -14 -6Z" fill="#fffdf8" stroke="#4a3b52" stroke-width="1.7" stroke-linejoin="round"/><path d="M-11 -11L-10.4 -18L-5.4 -12.6ZM11 -11L10.4 -18L5.4 -12.6Z" fill="#e5484d"/><path d="M-10 -1Q-6.5 -5 -2.6 -0.6Q-6.5 0.6 -10 -1ZM10 -1Q6.5 -5 2.6 -0.6Q6.5 0.6 10 -1Z" fill="#4a3b52"/><path d="M-9.6 -5.4Q-6 -8.4 -3 -5.6M9.6 -5.4Q6 -8.4 3 -5.6" fill="none" stroke="#e5484d" stroke-width="1.7" stroke-linecap="round"/><path d="M-1.8 8.6H1.8L0 11Z" fill="#4a3b52" stroke="#4a3b52" stroke-width="1" stroke-linejoin="round"/><path d="M-11 4L-6.4 5.4M-9.6 8L-5.8 7.8M11 4L6.4 5.4M9.6 8L5.8 7.8" stroke="#e5484d" stroke-width="1.6" stroke-linecap="round"/><path d="M0 -12V-7.6M-2.6 -10.4L0 -7.6L2.6 -10.4" fill="none" stroke="#f0b429" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
export const FOX_MASK = FOX;
const accessory = {
  id: 'japonRenard', name: 'Masque de renard', coversEyes: true,
  svg: `<path d="M21 57Q52 28 92 34" fill="none" stroke="#8f2530" stroke-width="4.6" stroke-linecap="round"/><path d="M21 57Q52 28 92 34" fill="none" stroke="#e5484d" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(98 38) rotate(20) scale(1.12)">${FOX}</g>`,
};

// ---------- Style ----------
const css = `
/* Koto : des cordes sur le bois de paulownia, chacune avec son chevalet blanc. */
.pads-koto { gap: 0; padding: 0 10px; background: linear-gradient(#c98d52, #dba766 14% 86%, #b97a40) top / 100% var(--len) no-repeat; border-radius: 16px; }
.pads-koto .pad { max-width: none; }
.pads-koto .pad-body { height: var(--len); position: relative; background: linear-gradient(var(--c), var(--c)) center / calc(6px - var(--i) * 0.4px) 100% no-repeat; }
.pads-koto .pad-body::after { content: ''; position: absolute; left: 50%; top: calc(16% + var(--i) * 9%); width: 26px; height: 22px; transform: translateX(-50%); background: #fffdf6; clip-path: polygon(38% 0, 62% 0, 100% 100%, 72% 100%, 50% 58%, 28% 100%, 0 100%); }
/* Shamisen : un long manche sombre et lisse, sans cases, avec ses trois cordes. */
.pads-shamisen { gap: 0; width: min(100%, 620px); }
.pads-shamisen .pad { flex: var(--w) 1 0; max-width: none; }
.pads-shamisen .pad-body { height: 104px; background:
  radial-gradient(circle at 50% 50%, var(--c) 0 13px, #fff 13px 16px, transparent 16.5px),
  linear-gradient(#fff6e0, #fff6e0) 0 24% / 100% 5px no-repeat, linear-gradient(#fff6e0, #fff6e0) 0 50% / 100% 3.5px no-repeat, linear-gradient(#fff6e0, #fff6e0) 0 76% / 100% 2px no-repeat,
  linear-gradient(#7d3b34, #58261f); }
.pads-shamisen .pad:first-of-type .pad-body { border-radius: 14px 0 0 14px; }
.pads-shamisen .pad:last-of-type .pad-body { border-radius: 0 14px 14px 0; }
/* Shakuhachi : des morceaux de bambou, avec leur nœud et leur trou. */
.pads-shakuhachi .pad-body { height: calc(var(--len) * (1 - var(--i) * 0.09)); border-radius: 12px 12px 18px 18px; border: 2px solid #a07a35; background:
  radial-gradient(circle at 50% 24%, #5b4021 0 8px, var(--c) 8px 13px, transparent 13.5px),
  linear-gradient(#a07a35, #a07a35) 0 58% / 100% 3px no-repeat, linear-gradient(#f8e9bd, #f8e9bd) 0 calc(58% + 4px) / 100% 3px no-repeat,
  linear-gradient(90deg, #cfa650, #f5dda0 42%, #c0953f); }
/* Une lanterne se rallume à chaque étape réussie, sur la carte et dans le décor. */
.japon-lit { opacity: 0; transition: opacity 1.2s ease-in; }
.adv-map.finished .japon-lit, .adv-card-art.finished .japon-lit, .adv-main:has(.adv-award) .japon-lit { opacity: 1; }
${[1, 2, 3, 4, 5, 6].map((i) => `.adv-map:has(.adv-node:nth-of-type(${i}).done) .japon-l${i} { opacity: 1; }`).join('\n')}
.japon-bloom { transform-box: fill-box; transform-origin: center; animation: japonBloom 3.6s ease-out infinite; }
.japon-bloom:nth-of-type(2) { animation-delay: -1.3s; } .japon-bloom:nth-of-type(3) { animation-delay: -2.4s; } .japon-bloom:nth-of-type(4) { animation-delay: -0.6s; }
@keyframes japonBloom { 0% { transform: scale(0.72); opacity: 0.55; } 22%, 78% { transform: none; opacity: 1; } 100% { transform: scale(1.04); opacity: 0.55; } }
/* Défi don / ka : la partition chantée, puis le tambour. */
.japon-score { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: clamp(2px, 1vw, 8px); width: min(100%, 460px); }
.japon-cell { display: flex; flex-direction: column; align-items: center; font-weight: 800; line-height: 1.15; border-radius: 14px; padding: 6px 0 4px; }
.japon-cell i { width: clamp(24px, 7vw, 38px); aspect-ratio: 1; border-radius: 50%; margin-bottom: 4px; }
.japon-cell.don i { background: #c8452f; } .japon-cell.ka i { border: clamp(5px, 1.5vw, 8px) solid #8c5a34; background: #fff; }
.japon-cell.su i { background: #e4dcf2; transform: scale(0.28); } .japon-cell.su { color: #b9b1cf; }
.japon-cell small { font-size: 0.72rem; color: var(--ink-soft); min-height: 1.1em; }
.japon-cell.now { background: #ffeaa8; }
.japon-drum { position: relative; width: min(290px, 76vw); aspect-ratio: 1; border-radius: 50%; }
.japon-drum-art svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.japon-drum button { position: absolute; border: 0; border-radius: 50%; background: none; color: inherit; font-weight: 800; padding: 0; touch-action: none; user-select: none; -webkit-user-select: none; display: flex; flex-direction: column; align-items: center; line-height: 1.05; }
.japon-drum .japon-ka { inset: 0; color: #fff; justify-content: flex-start; padding-top: 3.4%; }
.japon-drum .japon-ka strong { font-size: 1.1rem; background: #5f2017; border-radius: 999px; padding: 2px 12px 3px; }
.japon-drum .japon-ka small { display: none; }
.japon-drum .japon-don { inset: 19.5%; justify-content: center; color: #5f2017; }
.japon-drum .japon-don strong { font-size: 1.9rem; } .japon-drum .japon-don small { font-size: 1rem; }
.japon-drum.ready { box-shadow: 0 0 0 7px #ffd76a; }
.japon-drum button.hit { animation: japonHit 0.18s; }
.japon-don.hit { background: rgba(255, 190, 90, 0.55) !important; } .japon-ka.hit { box-shadow: inset 0 0 0 40px rgba(255, 190, 90, 0.4); }
@keyframes japonHit { 0% { transform: scale(0.94); } 100% { transform: none; background: none; box-shadow: none; } }
/* Défi du ma : la ligne du temps, et le bambou qui se remplit. */
.japon-ma-line { display: flex; justify-content: center; align-items: center; gap: clamp(3px, 1.4vw, 10px); width: 100%; min-height: 52px; }
.japon-ma-line span { flex: 0 1 44px; min-width: 0; aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; font-weight: 800; font-size: clamp(0.8rem, 3.6vw, 1.2rem); border: 3px solid transparent; }
.japon-ma-line .note { background: var(--c); color: #fff; }
.japon-ma-line .ma { border: 3px dashed #b9b1cf; color: #a49bc0; background: #fff; }
.japon-ma-line .last { background: #ffd76a; color: #6b4a00; border-color: #e0a92a; }
.japon-ma-line .now { outline: 4px solid var(--ink); outline-offset: 2px; }
.japon-ma-line .mine { box-shadow: 0 0 0 4px var(--bad); } .japon-ma-line .yes { box-shadow: 0 0 0 5px var(--good); }
.japon-shishi { width: min(100%, 420px); border: 5px solid #fff; border-radius: 28px; padding: 0; overflow: hidden; background: #dcefe4; box-shadow: 0 6px 0 #a9d2b8; touch-action: none; user-select: none; -webkit-user-select: none; }
.japon-shishi svg { width: 100%; height: auto; display: block; }
.japon-shishi.ready { border-color: #ffd76a; }
.japon-tube { transform-origin: 160px 96px; transform: rotate(-13deg); }
.japon-fill { transform-origin: 168px 96px; transform: scaleX(0); }
.japon-mist { opacity: 0; transition: opacity 0.35s; } .foggy .japon-mist { opacity: 0.97; }
.japon-kon { opacity: 0; font: 800 26px var(--font); fill: #c8452f; }
.japon-shishi.tip .japon-tube { animation: japonTip 0.95s ease-in; } .japon-shishi.tip .japon-kon { animation: japonKon 1.3s 0.38s; }
.japon-shishi.spill .japon-water { animation: japonSpill 0.5s 3; } .japon-shishi.nudge { animation: tapHit 0.16s; }
@keyframes japonTip { 0% { transform: rotate(-13deg); } 26% { transform: rotate(20deg); } 40% { transform: rotate(-15deg); } 50% { transform: rotate(-9deg); } 62%, 100% { transform: rotate(-13deg); } }
@keyframes japonKon { 0% { opacity: 0; transform: translateY(8px); } 15%, 70% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(-10px); } }
@keyframes japonSpill { 50% { stroke-width: 11; } }
`;

registerKit({
  id: 'japon',
  strings: STRINGS,
  instruments: { koto, shamisen: shami(true), japonShamiSec: shami(false), shakuhachi, japonFue, taiko, japonShime, japonTsuzumi, kane, furin, japonBambou, japonGoutte, japonHanabi },
  // Gammes de cinq notes, d'après les quatre « tétracordes » de Koizumi Fumio : les piliers (degrés 1, 3, 4) sont les mêmes.
  modes: { japonMinyo: [0, 3, 5, 7, 10], japonMiyako: [0, 1, 5, 7, 8], japonRyukyu: [0, 4, 5, 7, 11] },
  events: EVENTS,
  places: PLACES,
  accessory,
  memory: {
    sounds: [{ id: 'koto', name: 'Koto', unlock: ['japon', 'etang'] }, { id: 'shamisen', name: 'Shamisen', unlock: ['japon', 'onsen'] }],
    levels: [{ id: 'japonMiyako', name: 'La gamme miyako-bushi', desc: '6 notes : Mi Fa La Si Do Mi', midis: [64, 65, 69, 71, 72, 76], lights: 'first', color: '#d64550', unlock: ['japon', 'etang'] }],
  },
  challenges: { japonDonka, japonMa },
  css,
});
