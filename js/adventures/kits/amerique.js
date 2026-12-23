// Kit de l'aventure « Les voix du sentier » (voir ../kit.js) : flûte en cèdre, tambours, hochet, gamme pentatonique,
// bruits de six paysages d'Amérique du Nord, écharpe de l'aurore, et deux défis qui n'existent qu'ici :
//   sentierAccord : tendre ou détendre la peau d'un tambour d'eau jusqu'à entendre la même note que le modèle ;
//   sentierTour   : « chacun son tour », on pose ses sons dans les silences de l'autre… jusqu'au fou rire.
// Rien ici n'imite une cérémonie, ni la voix de chanteuses ou de chanteurs autochtones : « gorge » est un hululement de
// harfang, « sentierVoix » et « sentierChoeur » sont des animaux qui fredonnent (voir docs/aventures/amerique.md).
import { registerKit } from '../kit.js';
import { getCtx, stopMusic } from '../../audio.js';
import { bed, between, calls } from '../../ambience.js';
import { creatureSVG } from '../../avatars.js';
import { companionSVG } from '../../companion.js';
import { filter, gain, glide, noise, osc, playInstrument, voice } from '../../instruments.js';
import { freqOfMidi } from '../../music.js';
import { animate, fr, h } from '../../ui.js';

// ---------- Instruments mélodiques ----------
/** Flûte de cèdre : une attaque soufflée qui part un peu plus bas, un son rond, un vibrato lent qui arrive après coup. */
function cedre(midi, { dur = 0.9, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.14, dur);
  return voice(opts, dur + 0.32, (c, t0, env, add) => {
    const amp = vel * 0.27;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.045);
    env.gain.setTargetAtTime(amp * 0.86, t0 + 0.06, 0.15);
    env.gain.setTargetAtTime(0, t0 + dur, 0.06);
    const vib = osc(c, 'sine', 4.7);
    const cents = gain(c, 0);
    cents.gain.setValueAtTime(0, t0 + 0.32);
    cents.gain.linearRampToValueAtTime(11, t0 + 0.95);
    vib.connect(cents);
    [[1, 1], [2, 0.2], [3, 0.1], [4, 0.03]].forEach(([k, a]) => {
      const o = osc(c, 'sine', f * k);
      o.frequency.setValueAtTime(f * k * 0.972, t0);
      o.frequency.exponentialRampToValueAtTime(f * k, t0 + Math.min(0.05, dur * 0.2));
      if (to != null) glide(o.frequency, midi + 12 * Math.log2(k), to + 12 * Math.log2(k), t0, dur);
      cents.connect(o.detune);
      const g = gain(c, a);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    // Le souffle : un petit « tch » de bois au départ, puis un filet d'air autour de la note.
    const breath = noise(c);
    const near = filter(c, 'bandpass', f * 1.5, 1.6);
    const ng = gain(c, 0);
    ng.gain.setValueAtTime(0.34, t0);
    ng.gain.setTargetAtTime(0.085, t0 + 0.03, 0.05);
    const air = filter(c, 'bandpass', 3400, 0.8);
    const ag = gain(c, 0);
    ag.gain.setValueAtTime(0.13, t0);
    ag.gain.setTargetAtTime(0.022, t0 + 0.02, 0.035);
    breath.connect(near).connect(ng).connect(env);
    breath.connect(air).connect(ag).connect(env);
    add.source(breath, vib);
    add.node(cents, near, ng, air, ag);
  });
}

/** Animaux qui fredonnent « ou », bouche fermée. voices : [écart en centièmes, octave, retard, force]. */
const hum = (voices, level) => (midi, { dur = 0.9, vel = 0.75, ...opts } = {}) => {
  const f = freqOfMidi(midi);
  dur = Math.max(0.16, dur);
  return voice(opts, dur + 0.35, (c, t0, env, add) => {
    const amp = vel * level;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.06);
    env.gain.setTargetAtTime(amp * 0.85, t0 + 0.08, 0.15);
    env.gain.setTargetAtTime(0, t0 + dur, 0.07);
    // Deux résonances de la gorge, et un passe-bas pour rester doux.
    const low = filter(c, 'peaking', 340, 1);
    low.gain.value = 6;
    const mid = filter(c, 'peaking', 820, 2);
    mid.gain.value = 3;
    const soft = filter(c, 'lowpass', Math.min(2600, 700 + f * 2.2), 0.6);
    low.connect(mid).connect(soft).connect(env);
    const vib = osc(c, 'sine', 5);
    const cents = gain(c, 0);
    cents.gain.setValueAtTime(0, t0 + 0.2);
    cents.gain.linearRampToValueAtTime(9, t0 + 0.6);
    vib.connect(cents);
    voices.forEach(([off, octave, late, a]) => {
      [['triangle', 1], ['sawtooth', 0.28]].forEach(([type, part]) => {
        const o = osc(c, type, f * octave);
        o.detune.value = off;
        cents.connect(o.detune);
        const g = gain(c, 0);
        g.gain.setValueAtTime(0.0001, t0 + late);
        g.gain.linearRampToValueAtTime(a * part, t0 + late + 0.05);
        o.connect(g).connect(low);
        add.source(o);
        add.node(g);
      });
    });
    add.source(vib);
    add.node(low, mid, soft, cents);
  });
};
const sentierVoix = hum([[0, 1, 0, 1]], 0.2);
const sentierChoeur = hum([[0, 1, 0, 0.6], [-9, 1, 0.022, 0.5], [8, 1, 0.012, 0.5], [3, 0.5, 0.018, 0.55]], 0.145);

/** Hululement de harfang : « hou » rond dans le grave, « ha » clair dans l'aigu (la voix du compagnon qui répond). */
function gorge(midi, { dur = 0.3, vel = 0.75, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const bright = midi >= 64;
  dur = Math.max(0.12, dur);
  return voice(opts, dur + 0.22, (c, t0, env, add) => {
    const amp = vel * (bright ? 0.25 : 0.34);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.03);
    env.gain.setTargetAtTime(amp * 0.8, t0 + 0.05, 0.1);
    env.gain.setTargetAtTime(0, t0 + dur, 0.045);
    const lips = filter(c, 'peaking', bright ? 950 : 420, 1.6);
    lips.gain.value = 9;
    const soft = filter(c, 'lowpass', bright ? 3200 : 1500, 0.6);
    lips.connect(soft).connect(env);
    [['triangle', 1], ['sawtooth', 0.2]].forEach(([type, a]) => {
      const o = osc(c, type, f);
      o.frequency.setValueAtTime(f * 0.84, t0);
      o.frequency.exponentialRampToValueAtTime(f, t0 + 0.07);
      const g = gain(c, a);
      o.connect(g).connect(lips);
      add.source(o);
      add.node(g);
    });
    const breath = noise(c);
    const band = filter(c, 'bandpass', bright ? 1900 : 900, 0.9);
    const bg = gain(c, 0.3);
    bg.gain.setValueAtTime(0.3, t0);
    bg.gain.setTargetAtTime(0.06, t0 + 0.02, 0.05);
    breath.connect(band).connect(bg).connect(env);
    add.source(breath);
    add.node(lips, soft, band, bg);
  });
}

// ---------- Percussions (note sous 50 : coup accentué) ----------
/** Partiels qui s'éteignent chacun à leur vitesse : [fréquence, force, durée]. */
function partials(c, t0, env, add, list, type = 'sine') {
  for (const [hz, a, d] of list) {
    const o = osc(c, type, hz);
    const g = gain(c, a);
    g.gain.setValueAtTime(a, t0);
    g.gain.exponentialRampToValueAtTime(0.0006, t0 + d);
    o.connect(g).connect(env);
    add.source(o);
    add.node(g);
  }
}
/** Une bouffée de bruit filtré. */
function puff(c, at, env, add, type, hz, Q, a, d) {
  const s = noise(c);
  const f = filter(c, type, hz, Q);
  const g = gain(c, 0);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(a, at + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0006, at + d);
  s.connect(f).connect(g).connect(env);
  add.source(s);
  add.node(f, g);
}

/** Tambour d'eau : une petite peau mouillée, au son clair, avec l'eau qui ondule juste après le coup. Il a une vraie hauteur. */
function tambourEau(midi, { dur = 0.4, vel = 0.75, ...opts } = {}) {
  const accent = midi < 50;
  const f = freqOfMidi(accent ? 64 : midi);
  const ring = Math.max(0.32, Math.min(0.95, dur));
  return voice(opts, ring + 0.06, (c, t0, env, add) => {
    env.gain.value = vel * (accent ? 0.62 : 0.5);
    env.gain.setValueAtTime(env.gain.value, t0);
    const water = osc(c, 'sine', 8.5);
    const cents = gain(c, 22);
    cents.gain.setValueAtTime(22, t0);
    cents.gain.exponentialRampToValueAtTime(0.5, t0 + 0.22);
    water.connect(cents);
    [[1, 1, ring], [1.59, 0.26, ring * 0.35], [2.14, 0.16, ring * 0.25], [3.1, 0.06, 0.07]].forEach(([k, a, d]) => {
      const o = osc(c, 'sine', f * k);
      o.frequency.setValueAtTime(f * k * 1.16, t0);
      o.frequency.exponentialRampToValueAtTime(f * k, t0 + 0.045);
      cents.connect(o.detune);
      const g = gain(c, a);
      g.gain.setValueAtTime(a, t0);
      g.gain.exponentialRampToValueAtTime(0.0006, t0 + d);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    puff(c, t0, env, add, 'bandpass', 1500, 0.8, 0.45, 0.03);
    add.source(water);
    add.node(cents);
  });
}

/** Grand tambour : plusieurs baguettes sur la même peau, jamais tout à fait au même instant, et un long grave. */
function grandTambour(midi, { vel = 0.75, ...opts } = {}) {
  const strong = midi < 50;
  const length = strong ? 1.05 : 0.6;
  return voice(opts, length + 0.05, (c, t0, env, add) => {
    env.gain.value = vel * (strong ? 0.6 : 0.34);
    env.gain.setValueAtTime(env.gain.value, t0);
    partials(c, t0, env, add, [[74, 1, length], [111, 0.5, length * 0.6], [158, 0.45, length * 0.36], [231, 0.28, 0.18]]);
    [0, 0.007, 0.013, 0.021].forEach((d, i) => puff(c, t0 + d, env, add, 'lowpass', 900 - i * 90, 0.7, 0.34, 0.05));
  });
}

/** Hochet de corne : des graines qui se suivent de très près dans une petite chambre bien sèche. */
function hochet(midi, { vel = 0.75, ...opts } = {}) {
  const strong = midi < 50;
  return voice(opts, 0.26, (c, t0, env, add) => {
    env.gain.value = vel * (strong ? 1.5 : 0.95);
    env.gain.setValueAtTime(env.gain.value, t0);
    (strong ? [0, 0.012, 0.021, 0.037, 0.058, 0.085] : [0, 0.014, 0.03, 0.05]).forEach((d, i) => puff(c, t0 + d, env, add, 'bandpass', 3300 + (i % 3) * 750, 1.5, 0.75 * 0.8 ** i, 0.045));
    puff(c, t0, env, add, 'bandpass', 1250, 2.5, 0.35, 0.05);
  });
}

/** Coquillage contre caillou : « toc », net et sec. */
function sentierGalet(midi, { vel = 0.75, ...opts } = {}) {
  const strong = midi < 50;
  const k = strong ? 1 : 1.19;
  return voice(opts, 0.2, (c, t0, env, add) => {
    env.gain.value = vel * (strong ? 0.8 : 0.5);
    env.gain.setValueAtTime(env.gain.value, t0);
    partials(c, t0, env, add, [[880 * k, 0.75, 0.085], [1730 * k, 0.42, 0.06], [2950 * k, 0.2, 0.035], [410 * k, 0.35, 0.05]]);
    puff(c, t0, env, add, 'bandpass', 2600, 0.9, 0.6, 0.016);
  });
}

/** Coup de pagaie : le bois touche la coque, puis l'eau glisse. */
function sentierPagaie(midi, { vel = 0.75, ...opts } = {}) {
  const strong = midi < 50;
  return voice(opts, 0.55, (c, t0, env, add) => {
    env.gain.value = vel * (strong ? 0.85 : 0.5);
    env.gain.setValueAtTime(env.gain.value, t0);
    partials(c, t0, env, add, [[196, 0.75, 0.13], [331, 0.3, 0.07]]);
    puff(c, t0, env, add, 'lowpass', 700, 0.7, 0.4, 0.05);
    const s = noise(c);
    const f = filter(c, 'bandpass', 600, 1.1);
    f.frequency.setValueAtTime(420, t0 + 0.05);
    f.frequency.exponentialRampToValueAtTime(1500, t0 + 0.42);
    const g = gain(c, 0);
    g.gain.setValueAtTime(0.0001, t0 + 0.05);
    g.gain.linearRampToValueAtTime(0.42, t0 + 0.16);
    g.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.52);
    s.connect(f).connect(g).connect(env);
    add.source(s);
    add.node(f, g);
  });
}

// ---------- Bruits des paysages ----------
const events = {
  // Des goélands qui se répondent au-dessus de la baie.
  sentierGoeland(level) {
    const f = between(900, 1150);
    calls(level, Array.from({ length: Math.round(between(2, 4)) }, (_, i) => [f * 1.35, f * (0.95 - i * 0.03), 0.26]), { type: 'triangle', gain: 0.018, gap: 0.09 });
  },
  // Le troglodyte des canyons : un sifflet qui descend l'escalier.
  sentierCascade(level) {
    const f = between(3000, 3600);
    calls(level, Array.from({ length: 9 }, (_, i) => [f * 0.9 ** i, f * 0.9 ** i * 0.86, 0.09 + i * 0.012]), { gain: 0.017, gap: 0.045 });
  },
  sentierGrillon(level) {
    const f = between(3900, 4300);
    calls(level, Array.from({ length: Math.round(between(5, 9)) }, () => [f, f * 1.01, 0.035]), { gain: 0.009, gap: 0.035 });
  },
  // La sturnelle des prairies : quelques notes flûtées qui dégringolent.
  sentierSturnelle(level) {
    const f = between(1900, 2200);
    calls(level, [[f, f * 1.02, 0.2], [f * 1.32, f * 1.3, 0.16], [f * 1.18, f * 0.98, 0.09], [f * 1.05, f * 0.84, 0.09], [f * 0.9, f * 0.72, 0.16]], { gain: 0.02, gap: 0.04 });
  },
  // Le plongeon huard, sur un lac le soir.
  sentierPlongeon(level) {
    calls(level, [[520, 545, 0.35], [545, 860, 0.3], [860, 830, 0.75], [830, 560, 0.35]], { gain: 0.028, gap: -0.045 });
  },
  sentierNeige(level) {
    // De petits pas dans la neige fraîche.
    calls(level, Array.from({ length: Math.round(between(2, 5)) }, () => [between(1500, 2100), between(500, 800), 0.07]), { type: 'sawtooth', gain: 0.008, gap: 0.2 });
  },
  sentierGlace(level) {
    const f = between(1500, 2300);
    calls(level, [[f, f * 0.995, 0.6], [f * 1.5, f * 1.49, 0.5]], { gain: 0.011, gap: -0.35 });
  },
};
const places = {
  sentierBaie: { beds: (l) => { bed(l, 'lowpass', 520, { gain: 0.08, lfo: 0.13, depth: 0.85 }); bed(l, 'bandpass', 1700, { Q: 0.5, gain: 0.022, lfo: 0.13, depth: 0.9 }); }, events: [['sentierGoeland', 4, 9], ['drip', 2, 6]] },
  sentierCanyon: { beds: (l) => { bed(l, 'bandpass', 380, { Q: 1.5, gain: 0.085, lfo: 0.08, depth: 0.8 }); bed(l, 'bandpass', 820, { Q: 2.4, gain: 0.022, lfo: 0.13, depth: 0.9 }); }, events: [['sentierCascade', 5, 11]] },
  sentierPlaine: { beds: (l) => { bed(l, 'bandpass', 700, { Q: 0.5, gain: 0.045, lfo: 0.17, depth: 0.8 }); bed(l, 'lowpass', 240, { gain: 0.05, lfo: 0.09 }); }, events: [['sentierGrillon', 1, 3], ['sentierSturnelle', 5, 11]] },
  sentierLac: { beds: (l) => { bed(l, 'bandpass', 560, { Q: 0.7, gain: 0.05, lfo: 0.3, depth: 0.7 }); bed(l, 'lowpass', 220, { gain: 0.04, lfo: 0.1 }); }, events: [['drip', 1.2, 3.5], ['frog', 4, 9], ['sentierPlongeon', 9, 17]] },
  sentierNord: { beds: (l) => { bed(l, 'bandpass', 520, { Q: 1.6, gain: 0.07, lfo: 0.07, depth: 0.85 }); bed(l, 'bandpass', 1400, { Q: 2.4, gain: 0.016, lfo: 0.11, depth: 0.9 }); }, events: [['sentierNeige', 3, 7], ['sentierGlace', 5, 11]] },
  sentierAurore: { beds: (l) => { bed(l, 'bandpass', 540, { Q: 0.6, gain: 0.045, lfo: 0.15, depth: 0.7 }); bed(l, 'lowpass', 260, { gain: 0.04, lfo: 0.1 }); }, events: [['bird', 1.4, 4], ['sentierSturnelle', 6, 13]] },
};

// ---------- Tenue : l'écharpe de l'aurore, passée dans un anneau soleil, un pan au vent ----------
// L'anneau laisse voir le médaillon des accords, que les grands musiciens portent au milieu du ventre.
const scarf = (() => {
  const line = '#a8475f';
  const mirror = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${120 - x} ${y}`);
  const piece = (d) => `<path d="${d}" fill="#ffb35c" stroke="${line}" stroke-width="1.8"/>`;
  const stripe = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
  const band = 'M 14.5 74 Q 25 91 53 93 L 53 105 Q 21 104 13.5 86 Z';
  const [pink, gold] = ['M 15.6 78 Q 26 94 53 96.2', 'M 15 83.5 Q 24 100 53 101.8'];
  return `<g stroke-linejoin="round" stroke-linecap="round">`
    + piece('M 97 78 Q 107 70 112 78 Q 116 85 123 79 L 123 93 Q 114 99 107 92 Q 102 88 97 92 Z') + stripe('M 100 80.5 Q 107 75 111.500 82 Q 116 88.500 122 83.500', '#ff7f8e', 3.4) + stripe('M 101 87 Q 107 82.500 111 88 Q 116 94 122 89', '#ffe08a', 2.6)
    + piece('M 55 107 L 47.500 117.500 L 57.500 120.500 L 62 109 Z') + piece('M 58.500 109 L 63 120.500 L 73 116.500 L 65.500 106.500 Z')
    + stripe('M 52 112.500 L 60 115', '#ff7f8e', 3) + stripe('M 61.500 115 L 69 112', '#ff7f8e', 3)
    + piece(band) + piece(mirror(band)) + [pink, mirror(pink)].map((d) => stripe(d, '#ff7f8e', 3.6)).join('') + [gold, mirror(gold)].map((d) => stripe(d, '#ffe08a', 2.8)).join('')
    + '<circle cx="60" cy="99" r="10" fill="none" stroke="#a87400" stroke-width="5.4"/><circle cx="60" cy="99" r="10" fill="none" stroke="#ffd23f" stroke-width="3"/></g>';
})();

// ---------- Défi : accorder le tambour d'eau ----------
/**
 * Choisit la note du modèle et celle de départ, à `gap` crans d'écart.
 * @returns {{target:number, start:number}} rangs dans la liste des notes possibles
 */
export function pickTuning(count, gap, rnd = Math.random, last = -1) {
  const ways = [];
  for (let target = 0; target < count; target++) for (const start of [target - gap, target + gap]) if (target !== last && start >= 0 && start < count) ways.push({ target, start });
  return ways[Math.floor(rnd() * ways.length)];
}

/** Un petit tambour d'eau coupé pour qu'on voie l'eau ; tension : 0 (peau molle) à 1 (bien tendue). */
export const drumSVG = (tension) => {
  const sag = 44 + (1 - tension) * 24;
  return `<svg viewBox="0 0 140 116" aria-hidden="true"><ellipse cx="70" cy="106" rx="46" ry="7" fill="#000" opacity=".08"/><path d="M20 42Q24 78 32 98Q70 112 108 98Q116 78 120 42Z" fill="#c98a4f" stroke="#8a5a30" stroke-width="2.6" stroke-linejoin="round"/>`
    + '<path d="M34 62Q36 80 41 93Q70 102 99 93Q104 80 106 62Z" fill="#fff6e6"/><path d="M35.500 72q8.700 -6 17.300 0t17.300 0t17.300 0t17.300 0Q102 84 99 93Q70 102 41 93Q37 84 35.500 72Z" fill="#6cc0ea"/><path d="M35.500 72q8.700 -6 17.300 0t17.300 0t17.300 0t17.300 0" fill="none" stroke="#fff" stroke-width="2.6"/>'
    + '<path d="M34 62Q36 80 41 93Q70 102 99 93Q104 80 106 62Z" fill="none" stroke="#8a5a30" stroke-width="2"/>'
    + `<path d="M18 42Q18 30 70 30T122 42Q122 54 70 54T18 42Z" fill="#f6e3c0" stroke="#8a5a30" stroke-width="2.4"/><path d="M27 42Q70 ${34 + (1 - tension) * 8} 113 42Q70 ${sag + 8} 27 42Z" fill="#dcbf90" opacity="${(0.25 + (1 - tension) * 0.75).toFixed(2)}"/>`
    + '<path d="M18 42Q18 54 70 54T122 42V50Q122 63 70 63T18 50Z" fill="#a8693a" stroke="#8a5a30" stroke-width="2.2" stroke-linejoin="round"/></svg>';
};

function sentierAccord(api, spec, level) {
  const { notes, gaps } = spec.levels[level];
  let round = 0;
  let target = 0;
  let pos = 0;
  let last = -1;
  let misses = 0;
  let busy = false;
  let timers = [];

  const drum = (label, who) => h('button', { class: `accord-tambour ${who}`, type: 'button', onclick: () => { hush(); hit(who); } }, h('span', { class: 'accord-dessin' }), h('strong', {}, label));
  const model = drum(spec.modelLabel, 'modele');
  const mine = drum('Le tien', 'mien');
  const looser = h('button', { class: 'btn accord-plus', type: 'button', onclick: () => turn(-1) }, h('span', { 'aria-hidden': 'true' }, '⬇'), h('span', {}, 'Détendre', h('small', {}, 'plus grave')));
  const tighter = h('button', { class: 'btn accord-plus', type: 'button', onclick: () => turn(1) }, h('span', { 'aria-hidden': 'true' }, '⬆'), h('span', {}, 'Tendre', h('small', {}, 'plus aigu')));
  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const both = h('button', { class: 'btn ghost', type: 'button', onclick: () => compare() }, '🔁 Les deux');
  const same = h('button', { class: 'btn big good', type: 'button', onclick: () => check() }, 'C’est la même note !');

  const sound = (who) => notes[who === 'mien' ? pos : target];
  function hush() { stopMusic(); timers.splice(0).forEach(clearTimeout); }
  function hit(who, delay = 0) {
    playInstrument('tambourEau', sound(who), { delay, dur: 0.9, vel: 0.95 });
    timers.push(api.later(() => animate(who === 'mien' ? mine : model, 'frappe'), delay * 1000 + 20));
  }
  /** Le modèle, puis le sien : c'est en comparant qu'on accorde. */
  function compare() { if (busy) return; hush(); hit('modele'); hit('mien', 0.75); }
  function draw() {
    mine.firstChild.innerHTML = drumSVG(notes.length > 1 ? pos / (notes.length - 1) : 1);
    looser.disabled = busy || pos === 0;
    tighter.disabled = busy || pos === notes.length - 1;
    same.disabled = busy;
  }
  function turn(by) {
    if (busy || pos + by < 0 || pos + by >= notes.length) return;
    pos += by;
    [looser, tighter].forEach((b) => b.classList.remove('aide'));
    draw();
    compare();
  }
  function start() {
    ({ target, start: pos } = pickTuning(notes.length, gaps[round], Math.random, last));
    last = target;
    misses = 0;
    busy = false;
    draw();
    status.textContent = fr('Écoute : le modèle, puis le tien. Est-ce la même note ?');
    compare();
  }
  function check() {
    if (busy) return;
    hush();
    if (pos !== target) {
      misses++;
      const up = target > pos;
      if (misses > 1) (up ? tighter : looser).classList.add('aide');
      api.bad(misses > 1 ? `Je t’aide : le modèle est plus ${up ? 'aigu. Tends' : 'grave. Détends'} la peau, puis réécoute.` : spec.hint);
      timers.push(api.later(compare, 1300));
      return;
    }
    busy = true;
    round++;
    draw();
    status.textContent = fr('Dong ! Les deux sons n’en font plus qu’un.');
    api.progress(round, gaps.length);
    api.good();
    // Les deux tambours bien accordés s'amusent un instant ensemble.
    [0, 0.44, 0.88, 1.1, 1.32].forEach((d, i) => {
      if (i < 4) hit('modele', 0.55 + d);
      if (i !== 1) hit('mien', 0.55 + d);
      playInstrument('hochet', i % 2 ? 60 : 45, { delay: 0.55 + d, vel: 0.5 });
    });
    api.later(() => (round >= gaps.length ? api.done() : start()), 2900);
  }

  model.firstChild.innerHTML = drumSVG(0.7);
  draw();
  api.panel.replaceChildren(h('div', { class: 'ex-stage card accord' }, status,
    h('div', { class: 'accord-paire' }, model, mine),
    h('div', { class: 'accord-reglage' }, looser, tighter),
    h('div', { class: 'ex-tools' }, both, same)));
  api.onCleanup(hush);
  api.key('ArrowUp', () => turn(1));
  api.key('ArrowDown', () => turn(-1));
  api.key(' ', compare);
  api.key('Enter', check);
  api.progress(0, gaps.length);
  api.later(start, 500);
}

// ---------- Défi : chacun son tour ----------
/**
 * A-t-on bien posé ses sons dans les silences de l'autre ? Tous les temps sont en secondes.
 * Le retard commun (son, écran, doigt) est retiré, mais jamais au point de prendre la place de l'autre pour la sienne.
 * @returns {{ok:boolean, hit:number, missed:number, extra:number, bumps:number}} extra : sons en trop ; bumps : parmi eux, ceux chantés en même temps que l'autre
 */
export function judgeTurns(mine, theirs, taps, pulse) {
  const tolerance = Math.min(0.17, pulse * 0.42);
  const maxLate = Math.min(0.25, pulse * 0.5);
  const near = (list, t) => list.some((x) => Math.abs(x - t) <= tolerance);
  let best = { hit: 0, free: taps };
  const nearest = (t) => mine.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a));
  for (const late of new Set([0, ...taps.map((t) => t - nearest(t))])) {
    if (late < -0.1 || late > maxLate) continue;
    const free = taps.map((t) => t - late);
    let hit = 0;
    for (const e of mine) {
      let k = -1;
      free.forEach((t, i) => { if (Math.abs(t - e) <= tolerance && (k < 0 || Math.abs(t - e) < Math.abs(free[k] - e))) k = i; });
      if (k >= 0) { hit++; free.splice(k, 1); }
    }
    if (hit > best.hit) best = { hit, free };
  }
  const { hit, free } = best;
  const missed = mine.length - hit;
  return { hit, missed, extra: free.length, bumps: free.filter((t) => near(theirs, t)).length, ok: hit > 0 && missed + free.length <= Math.floor(mine.length * 0.25) };
}

const LISTEN = 2; // tours pour écouter : elle seule, puis avec un exemple tout doux…
const PLAY = 3; // … et tours pour jouer, sans que la musique s'arrête

function sentierTour(api, spec, level) {
  const { pulse: base, rounds } = spec.levels[level];
  const steps = rounds[0].elle.length;
  let round = 0;
  let misses = 0;
  let taps = null;
  let origin = 0;
  let pulse = base;

  const face = (draw) => ['idle', 'sing'].map((mood) => h('span', { class: `tour-visage ${mood}`, html: draw(mood) }));
  const pad = h('button', { class: 'tap-pad tour-rond moi', type: 'button', 'aria-label': 'Chanter' },
    ...face((mood) => companionSVG(api.profile, { mood, size: '100%' })), h('small', {}, 'Tape ici'));
  const her = h('div', { class: 'tour-rond elle', 'aria-hidden': 'true' }, ...face((mood) => creatureSVG(spec.who, { mood, size: '100%' })), h('small', {}, spec.who.name));
  const row = (who, name) => {
    const cells = Array.from({ length: steps }, () => h('span', { class: 'pas' }));
    return { cells, el: h('div', { class: `tour-piste ${who}` }, h('strong', {}, name), h('div', {}, cells)) };
  };
  const top = row('elle', spec.who.name);
  const low = row('moi', 'Toi');
  const status = h('p', { class: 'adv-ask', 'aria-live': 'assertive' });

  const at = (part) => [...rounds[round][part]].flatMap((c, i) => (c === 'X' ? [i] : []));
  const every = (part, from, count) => Array.from({ length: count }, (_, c) => at(part).map((i) => ((from + c) * steps + i) * pulse)).flat();
  function sing(el, ms) { el.classList.add('chante'); api.later(() => el.classList.remove('chante'), ms); }
  const giggle = (n) => Array.from({ length: n }, (_, i) => playInstrument('gorge', 76 - (i % 4) * 2, { delay: 0.25 + i * 0.13, dur: 0.08, vel: 0.7, kind: 'sfx', quiet: true }));

  function tap() {
    playInstrument('gorge', spec.mine, { dur: Math.min(0.28, pulse * 0.6), vel: 0.85, quiet: true, kind: 'sfx' });
    animate(pad, 'hit');
    sing(pad, 220);
    if (!taps) return;
    const t = getCtx().currentTime - origin;
    taps.push(t);
    // Un petit repère tout de suite : la trace de pas se pose, ou elle glisse sur celle de l'autre.
    const i = Math.round((t - 0.05) / pulse);
    if (i < LISTEN * steps) return;
    const good = rounds[round].toi[i % steps] === 'X';
    low.cells[i % steps].classList.add(good ? 'pose' : 'glisse');
  }
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
  let spaceAt = -1000;
  // Clavier (Entrée) et lecteurs d'écran ; la barre d'espace est déjà comptée par api.key.
  pad.addEventListener('click', (e) => { if (e.detail === 0 && performance.now() - spaceAt > 600) tap(); });

  function run() {
    stopMusic();
    pulse = base * (1 + Math.min(misses, 3) * 0.12); // plus lent après une erreur
    const lead = 0.5;
    const total = LISTEN + PLAY;
    const now = rounds[round];
    top.cells.forEach((c, i) => { c.className = `pas${now.elle[i] === 'X' ? ' plein' : ''}`; });
    low.cells.forEach((c, i) => { c.className = `pas${now.toi[i] === 'X' ? ' plein' : ''}`; });
    pad.classList.remove('ready');
    status.textContent = fr(`Écoute ${spec.who.name} : « ${now.name} »`);
    for (const t of every('elle', 0, total)) {
      playInstrument('gorge', spec.hers, { delay: lead + t, dur: Math.min(0.32, pulse * 0.62), vel: 0.8 });
      api.later(() => sing(her, Math.min(260, pulse * 600)), (lead + t) * 1000 + 30);
    }
    // L'exemple : un petit écho là où l'enfant chantera. Il reste après deux erreurs.
    for (const t of every('toi', 1, misses > 1 ? total - 1 : 1)) playInstrument('gorge', spec.mine, { delay: lead + t, dur: Math.min(0.24, pulse * 0.5), vel: 0.42 });
    origin = getCtx().currentTime + 0.03 + lead;
    taps = [];
    for (let i = 0; i < total * steps; i++) {
      api.later(() => {
        const k = i % steps;
        if (k === 0) low.cells.forEach((c) => c.classList.remove('pose', 'glisse'));
        [top, low].forEach((r) => r.cells.forEach((c, j) => c.classList.toggle('now', j === k)));
      }, (lead + i * pulse) * 1000 + 30);
    }
    api.later(() => { status.textContent = fr('Ta place est dans ses silences…'); }, (lead + steps * pulse) * 1000);
    api.later(() => { status.textContent = fr('À toi, tape dans ses silences !'); pad.classList.add('ready'); }, (lead + (LISTEN * steps - 0.6) * pulse) * 1000);
    api.later(finish, (lead + total * steps * pulse) * 1000 + 300);
  }
  function finish() {
    const mine = every('toi', LISTEN, PLAY);
    const played = taps.filter((t) => t > (LISTEN * steps - 0.55) * pulse);
    taps = null;
    pad.classList.remove('ready');
    [top, low].forEach((r) => r.cells.forEach((c) => c.classList.remove('now')));
    const result = judgeTurns(mine, every('elle', LISTEN, PLAY), played, pulse);
    if (result.ok) {
      status.textContent = fr(spec.laughs[Math.min(round, spec.laughs.length - 1)]);
      round++;
      misses = 0;
      api.progress(round, rounds.length);
      api.good();
      her.classList.add(round >= rounds.length ? 'eclate' : 'fremit');
      if (round >= rounds.length) her.firstChild.innerHTML = creatureSVG(spec.who, { mood: 'happy', size: '100%' });
      giggle([3, 6, 14][Math.min(2, round - 1 + (round >= rounds.length ? 2 : 0))]);
      api.later(() => { her.classList.remove('fremit'); if (round >= rounds.length) api.done(); else run(); }, round >= rounds.length ? 3000 : 2600);
      return;
    }
    misses++;
    status.textContent = fr('On recommence ?');
    api.bad(!played.length ? 'Tape sur le grand rond (ou la barre d’espace) quand je dis « À toi » !'
      // Le conseil porte sur ce qui a le plus gêné : chanter ensemble, ou oublier sa place.
      : result.bumps * 2 >= result.missed + result.extra && result.bumps ? spec.bump
        : misses > 1 ? 'Je t’aide : écoute la petite voix, et chante avec elle. Je ralentis aussi !' : spec.hint);
    api.later(run, 2600);
  }

  api.panel.replaceChildren(h('div', { class: 'ex-stage card tour' }, status, h('div', { class: 'tour-duo' }, pad, her), h('div', { class: 'tour-pistes', 'aria-hidden': 'true' }, top.el, low.el)));
  api.key(' ', (e) => {
    if (e.repeat) return;
    spaceAt = performance.now();
    tap();
  });
  api.progress(0, rounds.length);
  api.later(run, 500);
}

// ---------- Style ----------
const css = `
/* Flûte en cèdre : une petite flûte par note, avec le doigté. Plein = trou bouché ; on lève un doigt de plus à chaque note. */
.pads-cedre { align-items: flex-end; }
.pads-cedre .pad-body {
  --t: calc((var(--len) - 62px) / 5);
  display: flex; flex-direction: column; width: min(100%, 46px); height: var(--len); padding: 44px 0 14px; border-radius: 12px 12px 8px 8px;
  border: 2px solid #8a4a26;
  background:
    linear-gradient(#8a4a26, #8a4a26) 50% 26px / 26px 9px no-repeat,
    linear-gradient(#3a1f12, #3a1f12) 50% 17px / 14px 7px no-repeat,
    linear-gradient(var(--c), var(--c)) bottom / 100% 9px no-repeat,
    linear-gradient(90deg, #a8582e, #e09a63 40%, #c9793f 62%, #96502a);
}
.pads-cedre .pad-body::before, .pads-cedre .pad-body::after { content: ''; display: block; background-size: 100% var(--t); background-repeat: repeat-y; }
.pads-cedre .pad-body::before { height: calc((5 - var(--i)) * var(--t)); background-image: radial-gradient(circle at 50% 50%, var(--c) 0 7px, #fff 7.500px 9.500px, transparent 10px); }
.pads-cedre .pad-body::after { height: calc(var(--i) * var(--t)); background-image: radial-gradient(circle at 50% 50%, #3a1f12 0 6px, #7a4020 6.500px 8px, transparent 8.500px); }

/* Accorder le tambour d'eau */
.accord-paire { display: flex; justify-content: center; gap: clamp(10px, 4vw, 40px); width: 100%; }
.accord-tambour { flex: 0 1 210px; min-width: 0; padding: 8px; border: 3px solid var(--line); border-radius: 22px; background: var(--paper); display: flex; flex-direction: column; align-items: center; gap: 4px; }
.accord-tambour.mien { border-color: var(--c); background: color-mix(in srgb, var(--c) 12%, white); }
.accord-dessin { display: block; width: 100%; }
.accord-dessin svg { width: 100%; height: auto; display: block; }
.accord-tambour.frappe .accord-dessin { animation: tapHit 0.2s; }
.accord-tambour.frappe { animation: accordOnde 0.55s ease-out; }
@keyframes accordOnde { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--c) 60%, transparent); } 100% { box-shadow: 0 0 0 18px transparent; } }
.accord-reglage { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: min(100%, 460px); }
.accord-plus { min-height: 68px; display: flex; align-items: center; justify-content: center; gap: 10px; background: color-mix(in srgb, var(--c) 82%, #14304a); line-height: 1.15; text-align: left; }
.accord-plus > span:first-child { font-size: 1.5rem; }
.accord-plus small { display: block; font-size: 0.85rem; font-weight: 700; opacity: 0.92; }
.accord-plus.aide { animation: pulse 0.9s ease-in-out infinite; outline: 4px solid #ffcf3f; outline-offset: 2px; }

/* Chacun son tour */
.tour-duo { display: flex; justify-content: center; align-items: center; gap: clamp(14px, 6vw, 56px); width: 100%; }
.tour-rond { position: relative; width: clamp(128px, 40vw, 176px); height: clamp(128px, 40vw, 176px); padding: 0; }
.tour-rond.elle { border-radius: 50%; border: 6px solid #fff; background: #dfe7fb; box-shadow: 0 7px 0 #b9c6ee; display: flex; align-items: flex-end; justify-content: center; }
.tour-visage { position: absolute; inset: 6% 12% 18%; display: block; }
.tour-visage svg { width: 100%; height: 100%; display: block; }
.tour-visage.sing, .chante .tour-visage.idle { visibility: hidden; }
.chante .tour-visage.sing { visibility: visible; }
.elle.chante .tour-visage { transform: translateY(-4px) scale(1.05); }
.tour-rond small { position: absolute; left: 50%; bottom: -4px; transform: translateX(-50%); padding: 2px 12px; border-radius: 999px; background: #fff; color: var(--ink); font-size: 0.9rem; font-weight: 800; white-space: nowrap; box-shadow: 0 2px 0 rgba(59, 51, 85, 0.14); }
.elle.fremit { animation: tourRire 0.16s linear 9; }
.elle.eclate { animation: tourRire 0.2s linear infinite; }
@keyframes tourRire { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-4deg) translateY(-3px); } 75% { transform: rotate(4deg) translateY(2px); } }
.tour-pistes { display: grid; gap: 6px; width: min(100%, 560px); margin-top: 8px; }
.tour-piste { display: grid; grid-template-columns: 74px 1fr; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 16px; background: #eef2fd; }
.tour-piste.moi { background: color-mix(in srgb, var(--c) 14%, white); }
.tour-piste strong { font-size: 0.95rem; }
.tour-piste > div { display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px; justify-items: center; align-items: center; }
.pas { width: min(100%, 34px); aspect-ratio: 1; border-radius: 50%; border: 3px solid transparent; display: grid; place-items: center; }
.pas::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: #c9cfe6; }
.pas.plein { background: #8fa3e0; border-color: #6f86cf; }
.pas.plein::before { display: none; }
.moi .pas.plein { background: #fff; border: 3px dashed var(--c); }
.moi .pas.pose { background: var(--c); border-style: solid; }
.pas.glisse { background: #ffd9df; border: 3px solid #ff8fa0; }
.pas.now { outline: 4px solid var(--ink); outline-offset: 1px; }
@media (max-width: 480px) { .tour-piste { grid-template-columns: 60px 1fr; padding: 6px; gap: 4px; } .tour-piste strong { font-size: 0.82rem; } }

/* L'air du vent descend comme un escalier : ici, les cases vont de la plus haute à la plus basse (à l'envers de la pyramide). */
.adv-step[style*="--c:#e0685a"] .slots.stepped .slot { min-height: calc(198px - var(--s) * 38px); }

/* Sur la carte, chaque paysage retrouve ses couleurs dès que sa voix est revenue. */
${[1, 2, 3, 4, 5, 6].map((n) => `.adv-map:has(> .adv-node:nth-of-type(${n}).done) .sentier-gris-${n}`).join(', ')} { display: none; }
/* Le vent boude… et il chante dès qu'il a reçu son air. */
.sentier-chante, .adv-step:has(.adv-award) .sentier-boude { display: none; }
.adv-step:has(.adv-award) .sentier-chante { display: inline; }
/* Dans la liste des aventures, le voyage donne envie : on garde la moitié des couleurs. */
.adv-card-art .sentier-gris { opacity: 0.5; }
.adv-card-art .sentier-brume { opacity: 0.1; }
`;

registerKit({
  id: 'amerique',
  instruments: { cedre, sentierVoix, sentierChoeur, gorge, tambourEau, grandTambour, hochet, sentierGalet, sentierPagaie },
  modes: { sentierPenta: [0, 3, 5, 7, 10], sentierMineur: [0, 2, 3, 5, 7, 8, 10] },
  events,
  places,
  accessory: { id: 'sentierEcharpe', name: 'Écharpe de l’aurore', svg: scarf, onBody: true },
  memory: {
    sounds: [{ id: 'cedre', name: 'Flûte en cèdre', unlock: ['amerique', 'canyon'] }, { id: 'tambourEau', name: 'Tambour d’eau', unlock: ['amerique', 'lac'] }],
    levels: [{ id: 'sentierPenta', name: 'La gamme de la flûte', desc: '6 notes : Mi, Sol, La, Si, Ré, Mi', midis: [64, 67, 69, 71, 74, 76], lights: 'first', color: '#c07a45', unlock: ['amerique', 'canyon'] }],
  },
  challenges: { sentierAccord, sentierTour },
  css,
});
