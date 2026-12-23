// Ambiances sonores des aventures : un fond doux (vent, eau, feu) et de petits événements au hasard (oiseaux, chouette…).
import { getCtx, makeVoice, startSources } from './audio.js';
import { noiseBuffer } from './instruments.js';

export const between = (a, b) => a + Math.random() * (b - a);

/** Bruit filtré qui respire lentement. */
export function bed({ v, level }, type, freq, { Q = 0.6, lfo = 0.12, depth = 0.5, gain = 0.05 } = {}) {
  const c = getCtx();
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = Q;
  const g = c.createGain();
  g.gain.value = gain;
  const o = c.createOscillator();
  o.frequency.value = lfo;
  const amt = c.createGain();
  amt.gain.value = gain * depth;
  o.connect(amt).connect(g.gain);
  src.connect(f).connect(g).connect(level);
  v.sources.push(src, o);
  v.nodes.push(src, f, g, o, amt);
  src.start(c.currentTime, Math.random());
  o.start();
}

/** Petit son : une suite de glissandos [fréquence de départ, d'arrivée, durée]. */
export function calls(level, notes, { type = 'sine', gain = 0.04, gap = 0.03 } = {}) {
  const c = getCtx();
  let t = c.currentTime + 0.02;
  for (const [from, to, dur] of notes) {
    const v = makeVoice('ambient');
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0003, t + dur);
    const out = c.createGain();
    out.gain.value = level.gain.value;
    o.connect(g).connect(out).connect(v.vca);
    v.sources.push(o);
    v.nodes.push(o, g, out);
    startSources(v, t, t + dur + 0.05);
    t += dur + gap;
  }
}

/** Petits événements au hasard : (level) => void. */
export const EVENTS = {
  bird(level) {
    const f = between(2200, 3600);
    const n = Math.round(between(2, 5));
    calls(level, Array.from({ length: n }, (_, i) => (i % 2 ? [f * 1.2, f * 0.95, 0.09] : [f, f * 1.25, 0.11])), { gain: 0.022 });
  },
  owl(level) {
    calls(level, [[390, 370, 0.35], [330, 325, 0.16], [385, 345, 0.7]], { gain: 0.05, gap: 0.14 });
  },
  crackle(level) {
    const n = Math.round(between(1, 4));
    calls(level, Array.from({ length: n }, () => [between(900, 2600), between(300, 700), 0.018]), { type: 'square', gain: 0.02, gap: between(0.03, 0.12) });
  },
  drip(level) {
    const f = between(700, 1300);
    calls(level, [[f, f * 1.9, 0.07]], { gain: 0.05 });
  },
  chime(level) {
    // Clochettes de fées, sur une gamme pentatonique.
    const scale = [1174.7, 1396.9, 1568, 1760, 2093, 2349.3];
    calls(level, Array.from({ length: Math.round(between(2, 4)) }, () => { const f = scale[Math.floor(Math.random() * scale.length)]; return [f, f * 0.999, 0.5]; }), { gain: 0.02, gap: -0.32 });
  },
  frog(level) {
    calls(level, Array.from({ length: Math.round(between(2, 4)) }, () => [between(170, 210), between(120, 145), 0.11]), { type: 'triangle', gain: 0.045, gap: 0.09 });
  },
  bell(level) {
    // La clochette d'un âne, au loin.
    const f = between(1500, 1750);
    calls(level, Array.from({ length: Math.round(between(2, 4)) }, () => [f, f * 0.998, 0.38]), { gain: 0.017, gap: -0.12 });
  },
  scribble(level) {
    // Un calame qui gratte le papyrus.
    calls(level, Array.from({ length: Math.round(between(3, 7)) }, () => [between(2600, 3800), between(1800, 2600), between(0.03, 0.07)]), { type: 'triangle', gain: 0.007, gap: between(0.02, 0.06) });
  },
  drop(level) {
    // Une goutte dans une grande salle vide : elle revient trois fois.
    const f = between(800, 1200);
    [0.045, 0.018, 0.007].forEach((g, i) => setTimeout(() => calls(level, [[f, f * 1.8, 0.07]], { gain: g }), i * 380));
  },
  snore(level) {
    // Quelqu'un dort tout près…
    calls(level, [[78, 105, 0.8], [190, 330, 0.55]], { type: 'triangle', gain: 0.05, gap: 0.25 });
  },
  bubble(level) {
    const f = between(160, 320);
    calls(level, [[f, f * 2.1, 0.09], [f * 1.2, f * 2.4, 0.07]], { gain: 0.07, gap: between(0.02, 0.1) });
  },
};

/** Lieux : `beds` lance le fond, `events` : [événement, attente la plus courte, la plus longue] en secondes. */
export const PLACES = {
  foret: { beds: (l) => bed(l, 'bandpass', 480, { gain: 0.05 }), events: [['bird', 1.6, 5]] },
  village: { beds: (l) => bed(l, 'lowpass', 260, { gain: 0.09, lfo: 0.4 }), events: [['crackle', 0.4, 1.4], ['bird', 5, 11]] },
  source: { beds: (l) => { bed(l, 'bandpass', 1500, { Q: 0.4, gain: 0.03, lfo: 0.5, depth: 0.35 }); bed(l, 'bandpass', 620, { Q: 0.7, gain: 0.04, lfo: 0.27 }); }, events: [['drip', 0.8, 2.6], ['chime', 5, 10]] },
  forge: { beds: (l) => bed(l, 'lowpass', 320, { gain: 0.12, lfo: 0.6 }), events: [['crackle', 0.3, 1]] },
  brume: { beds: (l) => bed(l, 'bandpass', 250, { Q: 1.2, gain: 0.13, lfo: 0.08, depth: 0.7 }), events: [['owl', 6, 12]] },
  nil: { beds: (l) => { bed(l, 'bandpass', 520, { Q: 0.6, gain: 0.05, lfo: 0.22, depth: 0.7 }); bed(l, 'lowpass', 240, { gain: 0.05, lfo: 0.1 }); }, events: [['frog', 1.8, 5], ['drip', 2, 5]] },
  desert: { beds: (l) => { bed(l, 'bandpass', 420, { Q: 1.4, gain: 0.09, lfo: 0.09, depth: 0.8 }); bed(l, 'bandpass', 900, { Q: 2.2, gain: 0.03, lfo: 0.16, depth: 0.9 }); }, events: [['bell', 2.5, 7]] },
  pyramide: { beds: (l) => bed(l, 'lowpass', 150, { Q: 1, gain: 0.16, lfo: 0.07, depth: 0.6 }), events: [['drop', 2.5, 6]] },
  temple: { beds: (l) => bed(l, 'lowpass', 300, { gain: 0.06, lfo: 0.15 }), events: [['scribble', 1.2, 4], ['bird', 7, 14]] },
  tombeau: { beds: (l) => bed(l, 'lowpass', 180, { gain: 0.09, lfo: 0.1 }), events: [['snore', 4, 8]] },
  aube: { beds: (l) => { bed(l, 'bandpass', 560, { Q: 0.6, gain: 0.05, lfo: 0.2, depth: 0.6 }); bed(l, 'lowpass', 260, { gain: 0.05, lfo: 0.12 }); }, events: [['bird', 1.5, 4], ['chime', 6, 12]] },
  fete: { beds: (l) => bed(l, 'lowpass', 280, { gain: 0.1, lfo: 0.5 }), events: [['crackle', 0.3, 1.2], ['bubble', 0.6, 1.8], ['chime', 7, 13]] },
};

/**
 * Lance l'ambiance d'un lieu.
 * @returns {{stop:() => void, duck:(on:boolean) => void}} duck : presque silencieuse pendant qu'il faut écouter
 */
export function startAmbience(place) {
  const def = PLACES[place];
  if (!def) return { stop() {}, duck() {} };
  const c = getCtx();
  // Un seul volume pour tout le fond, dans sa propre voix : stopMusic() ne la coupe pas.
  const v = makeVoice('ambient');
  const level = c.createGain();
  level.gain.value = 1;
  level.connect(v.vca);
  v.nodes.push(level);
  def.beds({ v, level });
  const timers = new Set();
  let stopped = false;
  const plan = (name, min, max) => {
    const t = setTimeout(() => {
      timers.delete(t);
      if (stopped) return;
      if (c.state === 'running' && !document.hidden) EVENTS[name](level);
      plan(name, min, max);
    }, between(min, max) * 1000);
    timers.add(t);
  };
  for (const e of def.events) plan(...e);
  return {
    stop() {
      stopped = true;
      timers.forEach(clearTimeout);
      level.gain.setTargetAtTime(0, c.currentTime, 0.08);
      setTimeout(() => {
        for (const s of v.sources) { try { s.stop(); } catch { /* déjà arrêtée */ } }
        level.disconnect();
      }, 500);
    },
    duck(on) { level.gain.setTargetAtTime(on ? 0.12 : 1, c.currentTime, 0.25); },
  };
}
