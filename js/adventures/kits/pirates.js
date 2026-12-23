// Kit de l'aventure « Les pirates du Tourneboule » (voir ../kit.js) : instruments de bord, bruits de mer, le bateau, le
// tricorne, et deux défis inédits : « pirateVoile » (tirer sur la corde quand l'équipage répond, la voile monte) et
// « pirateBouteille » (les notes sont des lettres : lire un mot dans une mélodie, puis en écrire un).
import { registerKit } from '../kit.js';
import { makeVoice, startSources, stopMusic, getCtx } from '../../audio.js';
import { voice, osc, gain, filter, noise, noiseBuffer, glide, playInstrument } from '../../instruments.js';
import { bed, between, calls } from '../../ambience.js';
import { freqOfMidi, midiToNote, noteName, STEP_COLORS } from '../../music.js';
import { keyHint, rhythmGame, rhythmKeys, tapPad } from '../../rhythmLoop.js';
import { staffSVG } from '../../staff.js';
import { h, fr, animate, shuffle } from '../../ui.js';
import { playScore, tune } from '../score.js';

// ---------- Instruments ----------
/** Concertina : un petit accordéon à six côtés. Des lames de métal vibrent dans le vent du soufflet. */
function concertina(midi, { dur = 0.8, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.1, dur);
  return voice(opts, dur + 0.22, (c, t0, env, add) => {
    const amp = vel * 0.21;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.028);
    env.gain.setTargetAtTime(amp * 0.82, t0 + 0.04, 0.12);
    // Le soufflet pousse un peu plus au milieu des notes longues.
    if (dur > 0.7) env.gain.setTargetAtTime(amp, t0 + dur * 0.35, dur * 0.2);
    env.gain.setTargetAtTime(0, t0 + dur, 0.035);
    const nasal = filter(c, 'peaking', 1150, 1.2);
    nasal.gain.value = 6;
    const lp = filter(c, 'lowpass', Math.min(5200, 2100 + f * 2.4), 0.5);
    [['sawtooth', 1, -3, 0.42], ['sawtooth', 1, 3, 0.42], ['square', 1, 0, 0.2], ['sine', 2, 0, 0.1]].forEach(([type, k, cents, a]) => {
      const o = osc(c, type, f * k);
      o.detune.value = cents;
      if (to != null) { o.frequency.setValueAtTime(f * k, t0 + dur * 0.25); o.frequency.exponentialRampToValueAtTime(freqOfMidi(to) * k, t0 + dur * 0.6); }
      const g = gain(c, a);
      o.connect(g).connect(nasal);
      add.source(o);
      add.node(g);
    });
    // Le clic du bouton et la soupape qui s'ouvre.
    const click = noise(c);
    const cg = gain(c, 0);
    cg.gain.setValueAtTime(0.16, t0);
    cg.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.03);
    click.connect(cg).connect(nasal);
    nasal.connect(lp).connect(env);
    add.source(click);
    add.node(nasal, lp, cg);
  });
}

/** Violon de danse : une corde frottée, avec sa caisse et l'accroche de l'archet. */
function violon(midi, { dur = 0.8, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.12, dur);
  return voice(opts, dur + 0.3, (c, t0, env, add) => {
    const amp = vel * 0.24;
    const rise = Math.min(0.05, dur * 0.3);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + rise);
    env.gain.setTargetAtTime(amp * 0.8, t0 + rise, 0.14);
    env.gain.setTargetAtTime(0, t0 + dur, 0.055);
    const vib = osc(c, 'sine', 5.7);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.22);
    vibAmt.gain.linearRampToValueAtTime(f * 0.0048, t0 + 0.6);
    vib.connect(vibAmt);
    const string = [['sawtooth', -2.5, 0.5], ['sawtooth', 2.5, 0.5]].map(([type, cents, a]) => {
      const o = osc(c, type, f);
      o.detune.value = cents;
      if (to != null) glide(o.frequency, midi, to, t0, dur);
      vibAmt.connect(o.frequency);
      const g = gain(c, a);
      o.connect(g);
      add.source(o);
      add.node(g);
      return g;
    });
    // La caisse : quelques résonances du bois, puis l'éclat du chevalet.
    const air = filter(c, 'peaking', 290, 2.2);
    air.gain.value = 5;
    const wood = filter(c, 'peaking', 560, 1.8);
    wood.gain.value = 6;
    const bridge = filter(c, 'peaking', 2700, 1.1);
    bridge.gain.value = 7;
    const lp = filter(c, 'lowpass', 5600, 0.6);
    string.forEach((g) => g.connect(air));
    air.connect(wood).connect(bridge).connect(lp).connect(env);
    const bow = noise(c);
    const bowBand = filter(c, 'bandpass', 2400, 0.8);
    const bg = gain(c, 0);
    bg.gain.setValueAtTime(0.16, t0);
    bg.gain.setTargetAtTime(0.018, t0 + 0.03, 0.03);
    bow.connect(bowBand).connect(bg).connect(env);
    add.source(vib, bow);
    add.node(vibAmt, air, wood, bridge, lp, bowBand, bg);
  });
}

/** Sifflet : la petite flûte de métal à six trous (tin whistle), claire et pressée. */
function sifflet(midi, { dur = 0.6, vel = 0.75, to = null, ...opts } = {}) {
  const f = freqOfMidi(midi);
  dur = Math.max(0.09, dur);
  return voice(opts, dur + 0.16, (c, t0, env, add) => {
    const amp = vel * 0.25;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.018);
    env.gain.setTargetAtTime(amp * 0.84, t0 + 0.03, 0.1);
    env.gain.setTargetAtTime(0, t0 + dur, 0.026);
    const vib = osc(c, 'sine', 5.4);
    const vibAmt = gain(c, 0);
    vibAmt.gain.setValueAtTime(0, t0 + 0.24);
    vibAmt.gain.linearRampToValueAtTime(f * 0.004, t0 + 0.5);
    vib.connect(vibAmt);
    [[1, 1], [2, 0.42], [3, 0.12], [4, 0.05]].forEach(([k, a]) => {
      const o = osc(c, 'sine', f * k);
      // Chaque note part un tout petit peu trop haut, puis se pose : c'est le « tchip » du sifflet.
      if (to != null) { o.frequency.setValueAtTime(f * k, t0 + dur * 0.25); o.frequency.exponentialRampToValueAtTime(freqOfMidi(to) * k, t0 + dur * 0.6); } else {
        o.frequency.setValueAtTime(f * k * 1.03, t0);
        o.frequency.exponentialRampToValueAtTime(f * k, t0 + 0.022);
      }
      vibAmt.connect(o.frequency);
      const g = gain(c, a);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    const breath = noise(c);
    const band = filter(c, 'bandpass', Math.min(5200, f * 3), 1.4);
    const bg = gain(c, 0);
    bg.gain.setValueAtTime(0.5, t0);
    bg.gain.setTargetAtTime(0.075, t0 + 0.02, 0.025);
    breath.connect(band).connect(bg).connect(env);
    add.source(breath, vib);
    add.node(vibAmt, band, bg);
  });
}

/** Guimbarde : une languette pincée devant la bouche. La note ne bouge pas, c'est la bouche qui dit « ouaou ». */
function guimbarde(midi, { dur = 0.5, vel = 0.75, to, ...opts } = {}) {
  const f = freqOfMidi(midi);
  const length = Math.max(0.35, Math.min(1.1, dur + 0.3));
  return voice(opts, length, (c, t0, env, add) => {
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel * 0.5, t0 + 0.004);
    env.gain.setTargetAtTime(0, t0 + 0.02, length * 0.3);
    const reed = osc(c, 'sawtooth', f);
    const edge = osc(c, 'square', f);
    const eg = gain(c, 0.35);
    const mix = gain(c, 0.6);
    reed.connect(mix);
    edge.connect(eg).connect(mix);
    // La bouche s'ouvre puis se referme : une résonance qui monte et redescend dans les harmoniques.
    const top = Math.max(1500, f * 5);
    [[5, 1], [3.4, 0.7]].forEach(([Q, a], i) => {
      const band = filter(c, 'bandpass', 500, Q);
      const lo = Math.max(420, f * 1.6) * (1 + i * 0.7);
      band.frequency.setValueAtTime(lo, t0);
      band.frequency.exponentialRampToValueAtTime(top * (1 + i * 0.35), t0 + length * 0.28);
      band.frequency.exponentialRampToValueAtTime(lo, t0 + length * 0.85);
      const g = gain(c, a);
      mix.connect(band).connect(g).connect(env);
      add.node(band, g);
    });
    const low = filter(c, 'lowpass', f * 1.6, 0.6);
    const lg = gain(c, 0.55);
    mix.connect(low).connect(lg).connect(env);
    add.source(reed, edge);
    add.node(eg, mix, low, lg);
  });
}

/** La cloche du bord, en bronze. */
function pirateCloche(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const f = freqOfMidi(midi);
  return voice(opts, 2.6, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * 0.36, t0);
    [[0.5, 0.16, 2.4], [1, 0.62, 1.7], [2, 0.3, 1.1], [2.41, 0.1, 0.7], [3.01, 0.13, 0.55], [4.1, 0.09, 0.32], [5.43, 0.05, 0.18]].forEach(([k, a, d]) => {
      const o = osc(c, 'sine', f * k);
      const g = gain(c, 0);
      g.gain.setValueAtTime(a, t0);
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + d);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    const hit = noise(c);
    const band = filter(c, 'bandpass', 3200, 1.5);
    const g = gain(c, 0);
    g.gain.setValueAtTime(0.16, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.03);
    hit.connect(band).connect(g).connect(env);
    add.source(hit);
    add.node(band, g);
  });
}

/** Des gosiers de marins, dans `out` : trois voix pas tout à fait ensemble, une bien grave, et une bouche qui dit « oh ». */
function sailors(c, t0, out, add, { midi, dur, open = 0.05 }) {
  const f = freqOfMidi(midi);
  const throat = gain(c, 1);
  const vib = osc(c, 'sine', 5);
  const vibAmt = gain(c, 0);
  vibAmt.gain.setValueAtTime(0, t0 + 0.2);
  vibAmt.gain.linearRampToValueAtTime(f * 0.005, t0 + 0.6);
  vib.connect(vibAmt);
  [[1, -7, 0, 0.36], [1, 7, 0.012, 0.36], [1, 0, 0.022, 0.4], [0.5, 2, 0.008, 0.3]].forEach(([k, cents, late, a]) => {
    const o = osc(c, 'sawtooth', f * k);
    o.detune.value = cents;
    // On attrape la note par en dessous, comme quand on chante en tirant sur une corde.
    o.frequency.setValueAtTime(f * k * 0.94, t0);
    o.frequency.exponentialRampToValueAtTime(f * k, t0 + 0.055 + late);
    if (k === 1) vibAmt.connect(o.frequency);
    const g = gain(c, a);
    o.connect(g).connect(throat);
    add.source(o);
    add.node(g);
  });
  const hum = osc(c, 'sine', f);
  const hg = gain(c, 0.16);
  hum.connect(hg).connect(out);
  [[560, 3.4, 1], [980, 5, 0.62], [2600, 8, 0.2]].forEach(([hz, Q, a], i) => {
    const band = filter(c, 'bandpass', hz, Q);
    if (i < 2) {
      band.frequency.setValueAtTime(hz * 0.72, t0);
      band.frequency.exponentialRampToValueAtTime(hz, t0 + open + 0.03);
    }
    const g = gain(c, a);
    throat.connect(band).connect(g).connect(out);
    add.node(band, g);
  });
  const breath = noise(c);
  const wind = filter(c, 'bandpass', 1500, 0.7);
  const wg = gain(c, 0);
  wg.gain.setValueAtTime(0.3, t0);
  wg.gain.exponentialRampToValueAtTime(0.004, t0 + 0.09);
  breath.connect(wind).connect(wg).connect(out);
  add.source(vib, hum, breath);
  add.node(throat, vibAmt, hg, wind, wg);
  return dur;
}

/** Le chœur de l'équipage : de bonnes grosses voix, qui chantent « oh ». */
function pirateChoeur(midi, { dur = 0.8, vel = 0.75, to, ...opts } = {}) {
  dur = Math.max(0.16, dur);
  return voice(opts, dur + 0.3, (c, t0, env, add) => {
    const amp = vel * 0.62;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.045);
    env.gain.setTargetAtTime(amp * 0.84, t0 + 0.08, 0.16);
    env.gain.setTargetAtTime(0, t0 + dur, 0.055);
    sailors(c, t0, env, add, { midi, dur });
  });
}

/** Tambour de pont : accent = le pied sur le bois et la grosse peau ; léger = la main sur un tonneau. */
function pirateTambour(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const strong = midi < 50;
  return voice(opts, strong ? 0.42 : 0.22, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (strong ? 0.8 : 0.5), t0);
    [[1, 0.8], [1.62, 0.28]].forEach(([k, a], i) => {
      const from = strong ? 128 : 330;
      const o = osc(c, i ? 'sine' : 'triangle', from * k);
      o.frequency.setValueAtTime(from * k, t0);
      o.frequency.exponentialRampToValueAtTime(from * k * (strong ? 0.52 : 0.8), t0 + (strong ? 0.12 : 0.05));
      const g = gain(c, a);
      g.gain.setValueAtTime(a, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + (strong ? 0.38 : 0.13) / k ** 0.6);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    const skin = noise(c);
    const band = filter(c, 'bandpass', strong ? 420 : 1300, 0.8);
    const g = gain(c, 0);
    g.gain.setValueAtTime(strong ? 0.75 : 0.5, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + (strong ? 0.07 : 0.04));
    skin.connect(band).connect(g).connect(env);
    add.source(skin);
    add.node(band, g);
  });
}

/** Des chaussures à claquer sur un ponton de bois : accent = le talon (grave), léger = la pointe (clac !). */
function pirateSabot(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  const heel = midi < 50;
  return voice(opts, heel ? 0.3 : 0.16, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel * (heel ? 0.85 : 0.62), t0);
    // Le bois résonne : un ponton creux pour le talon, un petit bloc sec pour la pointe.
    (heel ? [[172, 0.8, 0.2], [298, 0.4, 0.13], [530, 0.18, 0.07]] : [[1080, 0.42, 0.055], [1730, 0.3, 0.04], [2650, 0.18, 0.026]]).forEach(([hz, a, d]) => {
      const o = osc(c, 'sine', hz);
      o.frequency.setValueAtTime(hz * 1.12, t0);
      o.frequency.exponentialRampToValueAtTime(hz, t0 + 0.02);
      const g = gain(c, 0);
      g.gain.setValueAtTime(a, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
      o.connect(g).connect(env);
      add.source(o);
      add.node(g);
    });
    const tap = noise(c);
    const band = filter(c, 'bandpass', heel ? 900 : 3600, 0.9);
    const g = gain(c, 0);
    g.gain.setValueAtTime(heel ? 0.5 : 0.7, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + (heel ? 0.03 : 0.018));
    tap.connect(band).connect(g).connect(env);
    add.source(tap);
    add.node(band, g);
  });
}

/** « Ho ! » : tout l'équipage tire. Les voix, les pieds sur le pont et la corde qui file. */
function pirateHisse(midi, { vel = 0.75, dur, to, ...opts } = {}) {
  return voice(opts, 0.5, (c, t0, env, add) => {
    env.gain.setValueAtTime(vel, t0);
    const mouth = gain(c, 0.0001);
    mouth.gain.setValueAtTime(0.0001, t0);
    mouth.gain.linearRampToValueAtTime(0.5, t0 + 0.03);
    mouth.gain.setTargetAtTime(0, t0 + 0.15, 0.05);
    mouth.connect(env);
    sailors(c, t0, mouth, add, { midi: 48, dur: 0.2, open: 0.02 });
    const foot = osc(c, 'triangle', 120);
    foot.frequency.setValueAtTime(120, t0);
    foot.frequency.exponentialRampToValueAtTime(58, t0 + 0.1);
    const fg = gain(c, 0);
    fg.gain.setValueAtTime(0.62, t0);
    fg.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.26);
    foot.connect(fg).connect(env);
    const rope = noise(c);
    const band = filter(c, 'bandpass', 900, 1.6);
    band.frequency.setValueAtTime(700, t0);
    band.frequency.exponentialRampToValueAtTime(1900, t0 + 0.2);
    const rg = gain(c, 0);
    rg.gain.setValueAtTime(0.2, t0);
    rg.gain.linearRampToValueAtTime(0.13, t0 + 0.12);
    rg.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.26);
    rope.connect(band).connect(rg).connect(env);
    add.source(foot, rope);
    add.node(mouth, fg, band, rg);
  });
}

/** Une vague qui se pose : « flouch » sur le temps, puis l'eau qui se retire (accent : la grande ; léger : une ride). */
function pirateHoule(midi, { vel = 0.75, dur = 1.6, to, ...opts } = {}) {
  const big = midi < 50;
  const length = Math.max(0.6, Math.min(2.4, dur));
  return voice(opts, length + 0.1, (c, t0, env, add) => {
    const amp = vel * (big ? 0.5 : 0.2);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.05);
    env.gain.setTargetAtTime(amp * 0.28, t0 + 0.08, 0.13);
    env.gain.setTargetAtTime(0, t0 + length * 0.5, length * 0.13);
    const water = noise(c);
    const lp = filter(c, 'lowpass', 1500, 0.5);
    lp.frequency.setValueAtTime(big ? 2100 : 1300, t0);
    lp.frequency.exponentialRampToValueAtTime(420, t0 + length * 0.7);
    water.connect(lp).connect(env);
    add.source(water);
    add.node(lp);
    if (!big) return;
    const thud = osc(c, 'sine', 90);
    thud.frequency.exponentialRampToValueAtTime(52, t0 + 0.16);
    const g = gain(c, 0);
    g.gain.setValueAtTime(1.1, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.3);
    thud.connect(g).connect(env);
    add.source(thud);
    add.node(g);
  });
}

// ---------- Bruits de mer ----------
/** Un souffle qui enfle et s'en va : une vague lointaine, ou une baleine qui respire. */
function puff(level, { freq, end = freq * 0.6, dur, peak = 0.35, vol }) {
  const c = getCtx();
  const t = c.currentTime + 0.03;
  const v = makeVoice('ambient', level);
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.loop = true;
  src.loopStart = Math.random();
  const lp = filter(c, 'lowpass', freq, 0.4);
  lp.frequency.setValueAtTime(freq, t);
  lp.frequency.linearRampToValueAtTime(end, t + dur);
  const g = gain(c, 0);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + dur * peak);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  src.connect(lp).connect(g).connect(v.vca);
  v.sources.push(src);
  v.nodes.push(src, lp, g);
  startSources(v, t, t + dur + 0.05);
}

const events = {
  // Une vague, au loin : entre deux, la mer se tait.
  pirateVague(level) { puff(level, { freq: between(480, 760), end: 260, dur: between(2.6, 4.2), peak: 0.4, vol: 0.07 }); },
  pirateSouffle(level) { puff(level, { freq: 900, end: 300, dur: 1.5, peak: 0.12, vol: 0.06 }); },
  pirateMouette(level) {
    const f = between(1050, 1300);
    calls(level, Array.from({ length: Math.round(between(2, 4)) }, (_, i) => [f * (1.25 - i * 0.05), f * 0.82, 0.17 + i * 0.02]), { type: 'triangle', gain: 0.011, gap: between(0.07, 0.13) });
  },
  // Le bateau qui s'étire : du bois contre du bois.
  pirateGrince(level) { const f = between(120, 170); calls(level, [[f, f * 1.35, 0.34], [f * 1.3, f * 0.9, 0.5]], { type: 'triangle', gain: 0.022, gap: 0.05 }); },
  pirateClapot(level) { calls(level, Array.from({ length: Math.round(between(2, 4)) }, () => { const f = between(220, 380); return [f, f * between(1.4, 1.8), 0.06]; }), { gain: 0.045, gap: between(0.08, 0.22) }); },
  pirateGlou(level) { calls(level, [0, 1, 2].slice(0, Math.round(between(2, 3))).map((i) => [330 - i * 45, 210 - i * 22, 0.1]), { gain: 0.05, gap: 0.08 }); },
  // Une corde qui tape contre un mât.
  pirateCorde(level) { calls(level, Array.from({ length: Math.round(between(2, 3)) }, () => [between(560, 640), 380, 0.03]), { type: 'triangle', gain: 0.035, gap: between(0.16, 0.42) }); },
  pirateBaleine(level) { const f = between(150, 190); calls(level, [[f, f * 1.45, 0.9], [f * 1.45, f * 0.8, 1.3]], { gain: 0.03, gap: -0.05 }); },
  pirateGlace(level) { calls(level, [[between(700, 900), 480, 0.05], [between(500, 620), 330, 0.09]], { type: 'triangle', gain: 0.02, gap: 0.05 }); },
};

const places = {
  piratePont: { beds: (l) => bed(l, 'lowpass', 230, { gain: 0.05, lfo: 0.11, depth: 0.7 }), events: [['pirateVague', 4, 9], ['pirateGrince', 5, 11], ['pirateMouette', 8, 16]] },
  piratePlage: { beds: (l) => bed(l, 'lowpass', 300, { gain: 0.035, lfo: 0.13, depth: 0.8 }), events: [['pirateVague', 2.5, 6], ['pirateGlou', 6, 12], ['pirateMouette', 8, 15]] },
  pirateBaie: { beds: (l) => bed(l, 'lowpass', 270, { gain: 0.055, lfo: 0.15, depth: 0.85 }), events: [['pirateVague', 2, 5], ['pirateMouette', 6, 13]] },
  piratePonton: { beds: (l) => bed(l, 'lowpass', 220, { gain: 0.045, lfo: 0.1 }), events: [['pirateClapot', 2, 6], ['pirateCorde', 5, 11], ['pirateGrince', 9, 16]] },
  piratePasse: { beds: (l) => bed(l, 'bandpass', 340, { Q: 1.1, gain: 0.07, lfo: 0.08, depth: 0.8 }), events: [['pirateGlace', 4, 9], ['pirateVague', 5, 10]] },
  pirateIle: { beds: (l) => bed(l, 'lowpass', 240, { gain: 0.045, lfo: 0.09, depth: 0.7 }), events: [['pirateBaleine', 7, 14], ['pirateSouffle', 9, 17], ['pirateVague', 5, 10]] },
};

// ---------- Le Tourneboule ----------
const WOOD = '#b4703a';
const EDGE = '#6d3f1e';
/** La chaussette à pois qui sert de drapeau, accrochée en (0,0) ; elle flotte vers la droite. */
export const sock = (x, y, s = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})" stroke-linejoin="round"><path d="M0 -6Q9 -9 18 -6Q23 -5 25 1L30 11Q32 18 25 20Q19 21 17 14L14 7Q7 5 0 7Z" fill="#e5533d" stroke="#8f2a1c" stroke-width="1.8"/><path d="M0 -6Q3 -7.4 6 -7.4V5.4Q3 6 0 7Z" fill="#fff3dc" stroke="#8f2a1c" stroke-width="1.5"/><g fill="#fff"><circle cx="11" cy="-2.6" r="1.8"/><circle cx="17.4" cy="1.6" r="1.8"/><circle cx="11.6" cy="3.4" r="1.4"/><circle cx="21" cy="9" r="1.8"/><circle cx="25" cy="15" r="1.7"/></g></g>`;
/**
 * Une voile carrée gonflée par le vent, sous sa vergue : centre x, du haut y0 au bas y1, demi-largeur w.
 * Elle est dessinée debout sur son bord du bas, pour pouvoir monter (défi « hisser la voile »).
 */
export const sail = (x, y0, y1, w, c = '#fff4dc') => {
  const m = (y0 + y1) / 2;
  return `<path d="M${x - w} ${y0}H${x + w}Q${x + w + 9} ${m} ${x + w * 1.08} ${y1}Q${x} ${y1 - 9} ${x - w * 1.08} ${y1}Q${x - w + 9} ${m} ${x - w} ${y0}Z" fill="${c}" stroke="#b79a6a" stroke-width="1.8" stroke-linejoin="round"/><path d="M${x - w * 0.34} ${y0 + 3}Q${x - w * 0.34 + 9} ${m} ${x - w * 0.36} ${y1 - 7}M${x + w * 0.34} ${y0 + 3}Q${x + w * 0.34 + 9} ${m} ${x + w * 0.36} ${y1 - 7}" fill="none" stroke="#dcc79c" stroke-width="1.5"/><path d="M${x - w - 6} ${y0}H${x + w + 6}" stroke="${EDGE}" stroke-width="4" stroke-linecap="round"/>`;
};
/** Les trois voiles : la petite de devant, la grande, et celle de tout en haut. */
export const SAILS = [[36, -92, -42, 20], [-20, -84, -30, 28], [-20, -126, -90, 20]];
/** Le bateau, posé sur l'eau en y = 0, la proue à droite. `sails` : dessin des voiles (déployées si rien n'est précisé). */
export const ship = (sails = SAILS.map((s) => sail(...s)).join('')) => `<g stroke-linejoin="round" stroke-linecap="round">
<path d="M-20 -14V-140M36 -14V-104" stroke="${EDGE}" stroke-width="5"/><path d="M78 -26L112 -46" stroke="${EDGE}" stroke-width="4.4"/>
<path d="M-20 -134L-72 -44M36 -102L108 -45M-20 -134L36 -102" fill="none" stroke="#8a7458" stroke-width="1.4"/>
${sock(-20, -138, 0.95)}${sails}
<path d="M-88 -52H-50V-24H40Q66 -25 88 -36Q84 2 54 14H-50Q-78 8 -88 -52Z" fill="${WOOD}" stroke="${EDGE}" stroke-width="2.6"/>
<path d="M-83 -24Q-10 -10 86 -25L83 -13Q0 2 -77 -11Z" fill="#2a6fb5"/><path d="M-73 0Q0 11 72 0" fill="none" stroke="${EDGE}" stroke-width="1.6" opacity=".55"/>
<path d="M-94 -53H-46M-50 -26H42Q66 -27 90 -39" fill="none" stroke="${EDGE}" stroke-width="5"/><path d="M-94 -53H-46M-50 -26H42Q66 -27 90 -39" fill="none" stroke="#e0a45c" stroke-width="2.4"/>
<rect x="-80" y="-46" width="11" height="13" rx="3" fill="#ffe08a" stroke="${EDGE}" stroke-width="1.8"/><rect x="-64" y="-46" width="11" height="13" rx="3" fill="#ffe08a" stroke="${EDGE}" stroke-width="1.8"/>
${[-40, -10, 20, 50].map((x) => `<circle cx="${x}" cy="${-13 - Math.abs(x - 5) * 0.03}" r="5.4" fill="#cdeefb" stroke="#e0a45c" stroke-width="2.4"/>`).join('')}</g>`;

// ---------- Défi « pirateVoile » : on tire quand l'équipage répond, et la voile monte ----------
const ROPE = '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M24 -4V36" stroke="#7a4a1e" stroke-width="11"/><path d="M24 -4V36" stroke="#efc27a" stroke-width="7"/><path d="M24 -4V36" stroke="#b9843c" stroke-width="7" stroke-dasharray="2 5" stroke-linecap="butt"/></g><g stroke="#7a4a1e" stroke-linejoin="round"><path d="M17 44L11 61Q24 66 37 61L31 44Z" fill="#efc27a" stroke-width="2.4"/><path d="M19 50L17 60M24 50V61M29 50L31 60" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="24" cy="38" rx="12" ry="9" fill="#dca055" stroke-width="2.6"/><path d="M14 36Q24 44 34 35" fill="none" stroke-width="2"/></g><path d="M51 10V38M42 29L51 39L60 29" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/**
 * Un chant à hisser : `call` et `reply` disent ce qu'on chante ; `lead` et `crew` sont les notes (une pulsation = une case) ;
 * `pulls` : où l'on tire (X) ou se repose (-).
 */
const SHANTIES = {
  biscuit: { name: 'Le biscuit', call: 'Qui a mangé le biscuit ?', reply: 'Pas MOI ! Pas MOI !', pulls: '----X-X-', lead: 'G4:.5 G4:.5 A4:.5 B4:.5 C5:.5 A4:.5 G4:.5 -:4.5', crew: '-:3.5 E4:.5 G4 -:.5 D4:.5 C4 -' },
  haut: { name: 'Plus haut !', call: 'C’est assez haut ? … Et maintenant ?', reply: 'NON ! … PRESQUE !', pulls: '--X---X-', lead: 'E4:.5 F4:.5 G4:.5 A4:.5 -:2 F4:.5 G4:.5 A4:.5 B4:.5 -:2', crew: '-:2 E4:1.5 -:2.5 C5 G4' },
  trois: { name: 'À trois !', call: 'À trois, on tire…', reply: 'UN ! DEUX ! TROIS !', pulls: '----XXX-', lead: 'C4:.5 E4 G4:.5 E4 -:5', crew: '-:4 G4 A4 C5 -' },
  soupe: { name: 'La soupe du capitaine', call: 'Qui veut de la soupe ? … Encore ?', reply: 'BEURK ! … BEURK !', pulls: '---X--X-', lead: 'G4:.5 A4:.5 G4:.5 E4:.5 C4:.5 -:1.5 D4:.5 E4:.5 -:3', crew: '-:3 D4 -:2 C4 -' },
  tourneboule: { name: 'Hisse et ho !', call: 'Le capitaine a perdu sa chaussette !', reply: 'HISSE et HO, TOURNEBOULE !', pulls: '--------X-X-X-X-', lead: '-:.5 G4:.5 A4:.5 B4:.5 C5 B4:.5 A4:.5 G4 A4:.5 G4:.5 E4:1.5 -:8.5', crew: '-:8 E4 G4 A4:2 G4 D4 C4:2' },
  lunette: { name: 'Dans la lunette', call: 'On l’a cherchée jusque dans la lunette !', reply: 'HISSE et HO, TOUR, NE, BOULE !', pulls: '--------X-X-XXX-', lead: '-:.5 G4:.5 A4:.5 B4:.5 C5 D5:.5 C5:.5 A4 B4:.5 C5:.5 G4:1.5 -:8.5', crew: '-:8 E4 G4 A4:2 G4 D4 C4 -' },
};
export const SHANTY = Object.fromEntries(Object.entries(SHANTIES).map(([id, s]) => [id, { ...s, lead: tune(s.lead), crew: tune(s.crew) }]));

/** spec.rounds[level] : identifiants de trois chants ; spec.pulse[level] : durée d'une case. */
function pirateVoile(api, spec, level) {
  const rounds = spec.rounds[level];
  let round = 0;
  const art = h('div', { class: 'pirate-bateau', 'aria-hidden': 'true', html: `<svg viewBox="-150 -156 300 186"><rect x="-150" y="-156" width="300" height="186" fill="#cfeefb"/><g fill="#fff" opacity=".85"><ellipse cx="-108" cy="-112" rx="24" ry="9"/><ellipse cx="-92" cy="-120" rx="16" ry="9"/><ellipse cx="106" cy="-118" rx="24" ry="8"/><ellipse cx="92" cy="-125" rx="14" ry="8"/></g><g class="pirate-coque">${ship(SAILS.map((s, i) => `<g class="pirate-voile v${i}" style="transform-origin:${s[0]}px ${s[2]}px">${sail(...s)}</g>`).join(''))}<g class="pirate-corde"><path d="M36 -98Q44 -60 58 -34" fill="none" stroke="#7a4a1e" stroke-width="4.4" stroke-linecap="round"/><path d="M36 -98Q44 -60 58 -34" fill="none" stroke="#efc27a" stroke-width="2.4" stroke-linecap="round"/></g></g><path d="M-150 6q12.5 -10 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0V30H-150Z" fill="#4aa3d6"/><path d="M-150 17q12.5 -8 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0V30H-150Z" fill="#2f86bf"/></svg>` });
  const cloths = art.querySelectorAll('.pirate-voile');
  const raise = (i, v) => { cloths[i].style.transform = `scaleY(${v})`; };
  cloths.forEach((_, i) => raise(i, 0.1));
  const call = h('p', { class: 'pirate-bulle meneur' });
  const reply = h('p', { class: 'pirate-bulle equipage' });
  const song = () => SHANTY[rounds[round]];

  const pad = tapPad({ icon: ROPE, label: 'Tire !', cls: 'pirate-tire', onHit() {
    playInstrument('pirateHisse', 45, { quiet: true, kind: 'sfx', vel: 0.85 });
    animate(art, 'tire');
    game.hit();
  } });
  const at = (notes, i) => notes.filter((n) => Math.floor(n.at + 1e-6) === i);
  const game = rhythmGame({
    later: api.later, hint: spec.hint, ready: pad.ready,
    listenText: () => 'Écoute qui chante, et regarde quand l’équipage tire.',
    playText: 'À toi ! Repose-toi, puis tire avec l’équipage.',
    cells: ({ steps }) => steps.map((s, i) => h('span', { class: `beat${s ? ' on strong pirate-tirer' : ''}${i && i % 4 === 0 ? ' debut' : ''}` })),
    guide(i, lap, delay) {
      const { lead, crew } = song();
      if (i % 2 === 0) playInstrument('pirateTambour', 60, { delay, vel: 0.3 });
      for (const [instrument, notes, vel] of [['concertina', lead, 0.72], ['pirateChoeur', crew, 0.62]]) {
        for (const n of at(notes, i)) playInstrument(instrument, n.midi, { delay: delay + (n.at - i) * lap.pulse, dur: n.len * lap.pulse * 0.92, vel });
      }
    },
    model: (step, delay, vel) => playInstrument('pirateHisse', 45, { delay, vel }),
    onTick(i, lap) {
      // La voile garde ce qu'on a gagné : une moitié par tour réussi.
      if (i === 0) raise(round, Math.max(0.1, game.lights.querySelectorAll('.on').length / 2));
      const { lead, crew } = song();
      const replying = !at(lead, i).length && i >= Math.floor(crew[0].at);
      call.classList.toggle('chante', !replying);
      reply.classList.toggle('chante', replying);
      if (lap.mode === 'example' && song().pulls[i] === 'X') animate(art, 'tire');
    },
    advise: (r) => (r.extra.length ? 'Pendant que le meneur chante, on souffle ! On tire seulement avec l’équipage, sur les cases pleines.' : null),
    onTrouble: api.bad,
    onWin(errors) {
      raise(round, 1);
      round++;
      [call, reply].forEach((b) => b.classList.remove('chante'));
      api.progress(round, rounds.length);
      api.good(round === rounds.length ? 'Toutes les voiles sont là-haut ! Le Tourneboule se réveille !' : ['La petite voile est hissée !', 'La grande voile claque au vent !'][round - 1], errors);
      if (round === rounds.length) animate(art, 'part');
      api.later(() => (round >= rounds.length ? api.done() : next()), 2000);
    },
  });
  const next = () => {
    const s = song();
    call.textContent = fr(s.call);
    reply.textContent = fr(s.reply);
    game.grid.classList.toggle('longue', s.pulls.length > 8);
    game.start({ name: s.name, pulse: spec.pulse[level], need: 2, examples: 1, steps: [...s.pulls].map((c) => (c === 'X' ? { strong: true } : null)) });
    // Petit écran : on descend juste assez pour voir le bouton, sans rien faire s'il est déjà visible.
    api.later(() => pad.el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 700);
  };

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card pirate-hisser' }, game.status, h('div', { class: 'pirate-duo' }, art, h('div', { class: 'pirate-chant' }, call, reply, game.lights)), h('div', { class: 'rythme' }, game.grid, game.line.el), game.word, pad.el, keyHint()),
    h('div', { class: 'ex-tools' }, game.button));
  rhythmKeys(api.key, pad.key);
  api.onCleanup(game.stop);
  api.progress(0, rounds.length);
  next();
}

// ---------- Défi « pirateBouteille » : des notes qui sont des lettres ----------
/** Les lettres des notes : A = La, B = Si, C = Do… (rang de la note dans la gamme de Do). */
export const STEP_OF = { A: 5, B: 6, C: 0, D: 1, E: 2, F: 3, G: 4 };
const LETTERS = [...'ABCDEFG'];
/** Une note de repère par lettre, quand on se trompe : autour du Do du milieu. */
const NEAR = { A: 69, B: 71, C: 72, D: 62, E: 64, F: 65, G: 67 };
const bare = (word) => word.normalize('NFD').replace(/[^A-Z]/g, '');
/** Un mot, sa petite mélodie (une note par lettre) et ce que dit la carte postale. */
export const WORDS = Object.fromEntries([
  ['FÉE', 'F4:2 E4 E4:3', 'Elle a perdu sa baguette. Quelqu’un a remué la soupe avec ?'],
  ['CAFÉ', 'C5:2 A4 F4 E4:4', 'C’est signé : un poisson-chat qui dort debout.'],
  ['GAG', 'G4 A4 G4:4', 'La blague est très drôle, mais la fin est dans une autre bouteille.'],
  ['BÉBÉ', 'B4 E4 B4 E4:3', 'Un petit phoque vient de naître. Il est tout rond !'],
  ['DADA', 'D5 A4 D5 A4:3', 'Un hippocampe demande où acheter une selle.'],
  ['CAGE', 'C5:2 A4 G4 E4:4', 'Elle est vide et grande ouverte : le perroquet est en vacances.'],
  ['GAFFE', 'G4 A4 F4:2 F4 E4:3', '« Capitaine, attention à la marche ! » … Trop tard.'],
  ['BAGAGE', 'B4 A4 G4 A4 G4 E4:3', 'Une tortue demande si sa maison compte comme un bagage.'],
  ['FACE', 'F4 A4 C5 E5:3', 'Un crabe voudrait qu’on lui parle en face, et pas de côté.'],
  ['EFFACÉ', 'E4 F4 F4 A4 C5 E5:3', 'Voilà pourquoi la carte est toute blanche !'],
  ['DÉGAGÉ', 'D4 E4 G4 A4 G4 E4:3', 'C’est la météo : ciel dégagé sur les îles.'],
  ['FAÇADE', 'F4 A4 C5 A4 D5 E5:3', 'Un château de sable cherche un peintre pour sa façade.'],
].map(([word, notes, card]) => [bare(word), { word, letters: [...bare(word)], notes: tune(notes), card }]));

const BOTTLE = '<svg viewBox="0 0 120 52" aria-hidden="true"><g stroke-linejoin="round"><path d="M12 8H70Q84 8 90 17H104V35H90Q84 44 70 44H12Q5 44 5 36V16Q5 8 12 8Z" fill="#bfe8d4" stroke="#3f8f73" stroke-width="3"/><path d="M18 17H66Q72 17 72 22V30Q72 35 66 35H18Q13 35 13 30V22Q13 17 18 17Z" fill="#fff6de" stroke="#c9a76a" stroke-width="2"/><path d="M22 24H62M22 29H54" stroke="#c9a76a" stroke-width="1.8" stroke-linecap="round"/><rect x="102" y="15" width="13" height="22" rx="4" fill="#cf9350" stroke="#7a4a1e" stroke-width="2.6"/><path d="M12 14H66" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".8"/></g></svg>';

/**
 * spec.rounds[level] : [{ way, from, names?, strip?, ear? }]
 *   way : 'lire' (des notes, trouver les lettres) ou 'ecrire' (un mot, trouver les notes) ; from : les mots possibles ;
 *   names : le nom des notes est écrit sous la portée ; strip : l'alphabet des notes reste affiché ;
 *   ear : pas de portée, on cherche à l'oreille, avec la première lettre.
 */
function pirateBouteille(api, spec, level) {
  const rounds = spec.rounds[level];
  const used = new Set();
  let round = 0;
  let cur = null; // la manche et son mot
  let typed = [];
  let sure = 0; // lettres déjà vérifiées, qui ne bougent plus
  let misses = 0;
  let busy = true;
  let timers = [];

  const status = h('p', { class: 'adv-ask', 'aria-live': 'polite' });
  const staff = h('div', { class: 'staff-box' });
  const slots = h('div', { class: 'pirate-cases' });
  const card = h('p', { class: 'pirate-carte', 'aria-live': 'polite' });
  const strip = h('div', { class: 'pirate-alphabet', role: 'note', 'aria-label': 'L’alphabet des notes' }, LETTERS.map((l) => h('span', { style: `--c:${STEP_COLORS[STEP_OF[l]]}` }, h('b', {}, l), h('small', {}, noteName(midiToNote(NEAR[l]))))));
  const help = h('button', { class: 'btn ghost', type: 'button', onclick: () => { showStrip(true); } }, '💡 L’alphabet des notes');
  const listen = h('button', { class: 'btn ghost', type: 'button', onclick: () => { if (!busy) sing(); } }, '🔁 Écouter');
  const erase = h('button', { class: 'btn ghost', type: 'button', onclick: () => back() }, '⌫ Effacer');
  const pads = h('div', { class: 'pirate-touches' });
  const buttons = {};

  const reading = () => cur.way === 'lire';
  const noteAt = (i) => cur.notes[i].midi;
  /** La hauteur d'une lettre, à la place i : celle de la chanson si c'est la bonne, sinon celle de repère. */
  const pitch = (l, i) => (cur.letters[i] === l ? noteAt(i) : NEAR[l]);
  function showStrip(on) {
    strip.classList.toggle('cache', !on);
    help.hidden = on;
  }
  function cancel() { timers.splice(0).forEach(clearTimeout); stopMusic(); }
  function draw(now = -1) {
    const known = reading() ? cur.letters : typed;
    const hidden = reading() && cur.ear && misses < 2;
    staff.classList.toggle('cache', hidden);
    staff.innerHTML = staffSVG({
      minWidth: 64 + 40 * cur.letters.length,
      columns: known.map((l, i) => {
        const note = midiToNote(reading() ? noteAt(i) : pitch(l, i));
        const named = !reading() || cur.names || misses > 1;
        return { notes: [note], ...(i === now && { color: '#e5533d' }), ...(named && { label: noteName(note), labelColor: '#736a93' }) };
      }),
    });
    slots.replaceChildren(...cur.letters.map((l, i) => {
      const mine = typed[i];
      const text = reading() ? mine ?? (cur.ear && i === 0 ? l : '') : l;
      return h('button', { class: `pirate-case${mine ? ' pleine' : ''}${i < sure ? ' juste' : ''}${i === typed.length && !busy ? ' prochaine' : ''}`, type: 'button', 'aria-label': text || 'case vide', onclick: () => { if (!busy && i >= sure && i < typed.length) { typed.length = i; draw(); } } }, text);
    }));
    erase.disabled = busy || typed.length <= sure;
  }
  /** Chante le mot en entier (lire), ou ce que l'enfant a déjà écrit (écrire). */
  function sing(notes = reading() ? cur.notes : Object.assign(typed.map((l, i) => ({ ...cur.notes[i], midi: pitch(l, i) })), { beats: cur.notes.beats })) {
    cancel();
    if (!notes.length) { say(); return; }
    const pulse = 0.34;
    playScore({ pulse, parts: [{ instrument: 'concertina', notes, vel: 0.8 }] });
    notes.forEach((n, i) => timers.push(api.later(() => draw(i), n.at * pulse * 1000 + 30)));
    timers.push(api.later(() => draw(), notes.beats * pulse * 1000));
  }
  const say = () => {
    status.textContent = fr(reading()
      ? cur.ear ? 'Pas de portée ! Écoute la bouteille, et retrouve son mot à l’oreille.' : 'Que dit la bouteille ? Écris la lettre de chaque note.'
      : `Réponds à la bouteille : écris « ${cur.word} » avec des notes.`);
  };
  function press(l) {
    if (busy || typed.length >= cur.letters.length) return;
    cancel();
    const i = typed.length;
    playInstrument('concertina', pitch(l, i), { dur: 0.45, quiet: true });
    animate(buttons[l], 'tapHit');
    typed.push(l);
    draw();
    if (typed.length === cur.letters.length) { busy = true; erase.disabled = true; api.later(check, 620); }
  }
  function back() {
    if (busy || typed.length <= sure) return;
    typed.pop();
    draw();
  }
  function check() {
    const wrong = cur.letters.findIndex((l, i) => typed[i] !== l);
    if (wrong < 0) { solved(); return; }
    misses++;
    slots.children[wrong].classList.add('faux');
    if (misses > 1) showStrip(true);
    const good = noteName(midiToNote(noteAt(wrong)));
    api.bad(misses > 2 ? `Regarde l’alphabet : ${good}, c’est la lettre ${cur.letters[wrong]}.`
      : reading() ? (cur.ear && misses < 2 ? 'Presque ! Réécoute : la mélodie monte ou descend, juste avant la case qui tremble ?' : 'Une lettre n’est pas la bonne. Lis le nom de la note, puis cherche sa lettre.')
        : `Dans « ${cur.word} », le ${cur.letters[wrong]} n’est pas la note que tu as choisie. Cherche-la dans l’alphabet.`);
    api.later(() => {
      sure = wrong; // ce qui est juste reste écrit
      typed.length = wrong;
      busy = false;
      draw();
    }, 900);
  }
  function solved() {
    const { word, notes, letters } = cur;
    round++;
    sure = letters.length;
    draw();
    staff.classList.remove('cache');
    [...slots.children].forEach((s, i) => { s.textContent = word[i]; s.style.setProperty('--c', STEP_COLORS[STEP_OF[letters[i]]]); animate(s, 'saute'); });
    card.textContent = fr(`« ${word} ! ${cur.card.startsWith('«') ? cur.card.replace(/[«»]/g, '').trim() : cur.card} »`);
    card.classList.remove('cache');
    status.textContent = '✨';
    api.progress(round, rounds.length);
    api.good(letters.includes('E') && /É/.test(word) ? `${word} ! Les notes n’ont pas d’accents : c’est toi qui les remets.` : `${word} ! Bien lu, matelot !`);
    // Le mot devient une petite chanson : seul, puis avec tout le monde.
    const twice = [...notes, ...notes.map((n) => ({ ...n, at: n.at + notes.beats }))];
    const feet = Array.from({ length: Math.ceil(notes.beats) }, (_, k) => ({ midi: k % 2 ? 60 : 45, at: notes.beats + k, len: 1 }));
    const beats = notes.beats * 2;
    const seconds = playScore({ pulse: 0.27, parts: [
      { instrument: 'concertina', notes: Object.assign(twice, { beats }), vel: 0.75 },
      { instrument: 'pirateChoeur', notes: Object.assign(twice.slice(notes.length), { beats }), vel: 0.5 },
      { instrument: 'pirateTambour', notes: Object.assign(feet, { beats }), vel: 0.45 },
    ] }, { delay: 0.35 });
    api.later(() => (round >= rounds.length ? api.done() : next()), Math.max(3200, seconds * 1000 + 700));
  }
  function next() {
    const plan = rounds[round];
    const pool = plan.from.filter((w) => !used.has(w));
    const id = shuffle(pool.length ? pool : plan.from)[0];
    used.add(id);
    cur = { ...plan, ...WORDS[id] };
    typed = cur.ear ? [cur.letters[0]] : [];
    sure = typed.length;
    misses = 0;
    busy = false;
    card.classList.add('cache');
    listen.textContent = reading() ? '🔁 Écouter la bouteille' : '🔁 Écouter mes notes';
    showStrip(!!plan.strip);
    // Pour lire, des lettres dans l'ordre de l'alphabet ; pour écrire, des notes dans l'ordre de la gamme.
    const order = reading() ? LETTERS : [...'CDEFGAB'];
    pads.className = `pirate-touches ${reading() ? 'lettres' : 'notes'}`;
    pads.replaceChildren(...order.map((l) => {
      buttons[l] = h('button', { class: 'answer', type: 'button', 'data-lettre': l, style: `--c:${reading() ? '#c99a52' : STEP_COLORS[STEP_OF[l]]}`, onclick: () => press(l) }, h('span', { class: 'answer-label' }, reading() ? l : noteName(midiToNote(NEAR[l]))));
      return buttons[l];
    }));
    say();
    draw();
    if (reading()) sing();
  }

  api.panel.replaceChildren(
    h('div', { class: 'ex-stage card pirate-message' }, status, h('div', { class: 'pirate-parchemin' }, h('span', { class: 'pirate-flacon', html: BOTTLE }), staff, slots, card), strip, pads,
      h('p', { class: 'kbd-hint muted' }, fr('Au clavier : les lettres A à G, et ⌫ pour effacer'))),
    h('div', { class: 'ex-tools' }, listen, erase, help));
  for (const l of LETTERS) for (const k of [l, l.toLowerCase()]) api.key(k, (e) => { if (!e.repeat) press(l); });
  api.key('Backspace', back);
  api.key(' ', () => { if (!busy) sing(); });
  api.onCleanup(cancel);
  api.progress(0, rounds.length);
  api.later(next, 400);
}

// ---------- Tenue : le tricorne de rechange ----------
const DOTS = [[31, 46], [42, 41.5], [54, 39.4], [66, 39.4], [78, 41.5], [89, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9"/>`).join('');
const TRICORNE = `<g stroke-linejoin="round" stroke-linecap="round"><path d="M95 45L112 41Q108 48 111 55Q102 55 95 49Z" fill="#e5533d" stroke="#8f2a1c" stroke-width="1.8"/><path d="M22 50Q60 28 98 50" fill="none" stroke="#8f2a1c" stroke-width="12.6"/><path d="M22 50Q60 28 98 50" fill="none" stroke="#e5533d" stroke-width="9"/><g fill="#fff">${DOTS}</g>
<path d="M39 28Q40 6 60 5Q80 6 81 28Z" fill="#2f5f9c" stroke="#1d3a63" stroke-width="2.2"/><path d="M12 24Q30 36 46 30Q54 14 60 13Q66 14 74 30Q90 36 108 24Q100 41 60 40.5Q20 41 12 24Z" fill="#3c74bb" stroke="#1d3a63" stroke-width="2.2"/><path d="M15 26.5Q31 37 47.5 32Q55 17 60 16Q65 17 72.5 32Q89 37 105 26.5" fill="none" stroke="#ffd24a" stroke-width="2.8"/><g transform="translate(60 29)"><circle r="6.2" fill="#fff3dc" stroke="#c98b00" stroke-width="1.6"/><path d="M-1.6 2.4V-3.4L3 -4.4V1.2" fill="none" stroke="#1d3a63" stroke-width="1.4"/><ellipse cx="-2.9" cy="2.5" rx="1.7" ry="1.3" fill="#1d3a63"/><ellipse cx="1.7" cy="1.3" rx="1.7" ry="1.3" fill="#1d3a63"/></g></g>`;

// ---------- Style ----------
const css = `
.pads-pirateChoeur { gap: clamp(4px, 1.6vw, 14px); }
.pads-pirateChoeur .pad-body {
  aspect-ratio: 1; border-radius: 50%; position: relative; border: 3px solid color-mix(in srgb, var(--c) 65%, #3b3355);
  background: #ffe0bf url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><g fill="#3b3355"><circle cx="19" cy="29" r="4.4"/><circle cx="41" cy="29" r="4.4"/></g><g fill="#fff"><circle cx="20.4" cy="27.6" r="1.5"/><circle cx="42.4" cy="27.6" r="1.5"/></g><ellipse cx="30" cy="48.5" rx="7" ry="6.5" fill="#7d2f3c"/><ellipse cx="30" cy="52" rx="4.4" ry="2.6" fill="#f58a94"/><path d="M30 38Q22 33 15 39Q11 43 7 38Q8 48 18 46Q26 45 30 41Q34 45 42 46Q52 48 53 38Q49 43 45 39Q38 33 30 38Z" fill="#7a4a2c"/></svg>')}") center / 100% no-repeat;
}
.pads-pirateChoeur .pad-body::before { content: ''; position: absolute; left: -4%; right: -4%; top: -12%; height: 36%; border-radius: 60% 60% 18% 18% / 90% 90% 14% 14%; background: radial-gradient(circle, #fff 0 24%, transparent 27%) 0 0 / 10px 10px, var(--c); border: 3px solid color-mix(in srgb, var(--c) 65%, #3b3355); }
.pads-pirateChoeur .pad.lit .pad-body { animation: pirateOh .45s; }
@keyframes pirateOh { 35% { transform: translateY(-7px) scale(1.08); } }
.pads-concertina { --r: 23px; gap: 0; padding-inline: 16px; align-items: stretch; filter: drop-shadow(0 4px 0 rgba(90, 40, 30, .25)); }
.pads-concertina .pad { max-width: none; }
.pads-concertina .pad-body {
  position: relative; height: 118px; margin-bottom: 8px; border-block: 7px solid #6d3f1e;
  background: radial-gradient(circle at 50% 48%, #fff 0 calc(var(--r) * .4), #cfc3ae calc(var(--r) * .42) calc(var(--r) * .52), transparent calc(var(--r) * .54)), radial-gradient(circle at 50% 48%, var(--c) 0 var(--r), transparent calc(var(--r) + .6px)), repeating-linear-gradient(90deg, #a8383a 0 8%, #7d2427 8% 12%, #d2605a 12% 20%);
}
.pads-concertina .pad:first-of-type .pad-body::before, .pads-concertina .pad:last-of-type .pad-body::after { content: ''; position: absolute; top: -7px; bottom: -7px; width: 16px; background: #8a5228; }
.pads-concertina .pad:first-of-type .pad-body::before { right: 100%; border-radius: 12px 0 0 12px; }
.pads-concertina .pad:last-of-type .pad-body::after { left: 100%; border-radius: 0 12px 12px 0; }
.pads-sifflet { gap: 0; padding-inline: clamp(16px, 5vw, 40px) 0; width: min(100%, 640px); }
.pads-sifflet .pad { max-width: none; }
.pads-sifflet .pad-body {
  position: relative; height: 82px; margin-bottom: 7px;
  background: radial-gradient(ellipse 26% 21% at 50% 46%, #3b3355 0 88%, transparent 92%), radial-gradient(ellipse 46% 36% at 50% 46%, var(--c) 0 92%, transparent 96%), linear-gradient(#a9b4c6, #f2f6fb 24%, #cdd6e3 60%, #8d99ae);
}
.pads-sifflet .pad:first-of-type .pad-body::before { content: ''; position: absolute; right: 100%; top: 0; bottom: 0; width: clamp(16px, 5vw, 40px); background: linear-gradient(#4db57f, #2f8f5f 40%, #226c47); border-radius: 22px 0 0 22px; }
.pads-sifflet .pad:last-of-type .pad-body { border-radius: 0 10px 10px 0; }

.pirate-hisser { gap: 10px; }
/* Le bateau et les bulles sont côte à côte : le bouton reste à l'écran, même sur un téléphone. */
.pirate-duo { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 14px; width: min(100%, 540px); }
.pirate-bateau { width: min(100%, 330px); border-radius: 20px; overflow: hidden; line-height: 0; border: 3px solid #bfe0ee; }
.pirate-bateau svg { width: 100%; height: auto; display: block; }
.pirate-voile { transition: transform .9s cubic-bezier(.3, 1.4, .5, 1); }
.pirate-coque { animation: pirateTangue 4.2s ease-in-out infinite; transform-origin: 0 0; }
@keyframes pirateTangue { 0%, 100% { transform: rotate(-1.4deg); } 50% { transform: rotate(1.4deg) translateY(2px); } }
.pirate-bateau.tire .pirate-corde { animation: pirateTire .26s ease-out; }
@keyframes pirateTire { 35% { transform: translateY(9px); } }
.pirate-bateau.part .pirate-coque { animation: piratePart 1.9s ease-in forwards; }
@keyframes piratePart { 20% { transform: rotate(-3deg) translateX(-6px); } to { transform: rotate(2deg) translateX(62px); } }
.pirate-chant { display: grid; gap: 8px; }
.pirate-chant > :last-child { justify-self: center; }
.pirate-bulle { margin: 0; padding: 8px 12px; border-radius: 16px; border: 3px solid #e6def3; background: #fff; font-weight: 800; text-align: center; text-wrap: balance; opacity: .55; display: grid; place-items: center; }
.pirate-bulle.meneur { border-bottom-left-radius: 4px; }
.pirate-bulle.equipage { border-bottom-right-radius: 4px; }
.pirate-bulle.chante { opacity: 1; border-color: #6fb6e8; background: #eaf6ff; }
.pirate-bulle.equipage.chante { border-color: #f0a92e; background: #fff4d6; transform: scale(1.04); }
.pirate-hisser .beat.pirate-tirer { background: var(--c) url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 4V18M6 13L12 19L18 13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>')}") center / 74% no-repeat; }
.pirate-hisser .longue .beat.pirate-tirer { background: var(--c); }
.tap-pad.pirate-tire.hit { animation: pirateTirer .2s; }
@keyframes pirateTirer { 40% { transform: translateY(8px) scale(.96); } }

.pirate-message { gap: 12px; }
.pirate-parchemin { position: relative; width: min(100%, 520px); padding: 16px 14px 14px; border-radius: 18px; background: linear-gradient(#fff9e8, #fbeecb); border: 3px solid #e2c88f; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.pirate-flacon { position: absolute; top: -20px; left: -8px; width: 82px; transform: rotate(-14deg); }
.pirate-flacon svg { width: 100%; height: auto; display: block; }
.pirate-parchemin .staff-box { width: min(86%, 360px); }
.pirate-parchemin .staff-box.cache { display: none; }
.pirate-cases { display: flex; gap: clamp(4px, 1.4vw, 9px); justify-content: center; }
.pirate-case { width: clamp(40px, 12vw, 58px); height: clamp(48px, 14vw, 64px); padding: 0; border-radius: 14px; border: 3px dashed #d3b778; background: #fffdf6; color: var(--ink); font: inherit; font-weight: 800; font-size: 1.9rem; line-height: 1; }
.pirate-case.pleine { border-style: solid; border-color: #c99a52; background: #fff; }
.pirate-case.prochaine { border-color: #e5533d; box-shadow: 0 0 0 4px rgba(229, 83, 61, .16); }
.pirate-case.juste { border: 3px solid color-mix(in srgb, var(--c) 80%, #3b3355); background: color-mix(in srgb, var(--c) 24%, white); }
.pirate-case.faux { border: 3px solid var(--bad); background: #ffe3e8; animation: shake .4s 2; }
.pirate-case.saute { animation: pop .45s; }
.pirate-carte { margin: 0; font-weight: 700; text-align: center; text-wrap: balance; }
.pirate-carte.cache { visibility: hidden; height: 0; }
.pirate-alphabet { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; width: min(100%, 420px); }
.pirate-alphabet.cache { display: none; }
.pirate-alphabet span { padding: 4px 0 5px; border-radius: 12px; background: color-mix(in srgb, var(--c) 22%, white); border: 2px solid var(--c); display: flex; flex-direction: column; align-items: center; line-height: 1.15; }
.pirate-alphabet b { font-size: 1.25rem; }
.pirate-alphabet small { font-weight: 800; font-size: .92rem; }
.pirate-touches { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 7px; width: min(100%, 540px); }
.pirate-touches .answer { min-height: 66px; padding: 6px 0; border-radius: 16px; }
.pirate-touches.lettres .answer-label { font-size: 1.7rem; }
.pirate-touches.notes .answer-label { font-size: clamp(1.02rem, 4.4vw, 1.4rem); }
@media (max-width: 480px) {
  .pads-concertina { --r: 17px; }
  .pirate-duo { gap: 8px; }
  .pirate-duo .pirate-bulle { padding: 4px 8px; font-size: .9rem; line-height: 1.2; }
  .tap-pad.pirate-tire { width: 136px; height: 136px; }
}
@media (max-width: 420px) { .pirate-touches { gap: 4px; } }
@media (prefers-reduced-motion: reduce) { .pirate-coque { animation: none; } }
`;

registerKit({
  id: 'pirates',
  instruments: { concertina, violon, sifflet, guimbarde, pirateCloche, pirateChoeur, pirateTambour, pirateSabot, pirateHisse, pirateHoule },
  events,
  places,
  accessory: { id: 'pirateTricorne', name: 'Tricorne de rechange', coversEyes: true, svg: TRICORNE },
  memory: {
    sounds: [{ id: 'concertina', name: 'Concertina', unlock: ['pirates', 'pont'] }, { id: 'sifflet', name: 'Tin whistle', unlock: ['pirates', 'baie'] }],
    levels: [{ id: 'pirateLettres', name: 'La gamme des lettres', desc: '8 notes, de La à La : A, B, C, D, E, F, G, A', midis: [57, 59, 60, 62, 64, 65, 67, 69], sound: 'concertina', style: 'vif', lights: 'first', color: '#2a6fb5', unlock: ['pirates', 'plage'] }],
  },
  challenges: { pirateVoile, pirateBouteille },
  rhythms: ['pirateVoile'],
  css,
});
