// Ambiances des aventures : très loin derrière, un souffle (vent, eau, feu) et de petits bruits rares (oiseau, chouette…) ;
// devant, la musique d'ambiance de l'aventure (voir ambientMusic.js).
import { directOut, getCtx, makeHall, makeVoice, startSources } from './audio.js';
import { startAmbientMusic } from './ambientMusic.js';

/** Volumes d'ensemble : les bruits restent nettement derrière la musique. */
const NATURE = 0.22;
const MUSIC = 0.26;
/** Tous les bruits passent derrière ce filtre : au-dessus, ils deviendraient sifflants. */
const SOFT = 1500;

export const between = (a, b) => a + Math.random() * (b - a);

let breath = null;
/** Onze secondes de bruit rose (plus doux que le bruit blanc), raccordées pour tourner en boucle sans couture. */
function breathBuffer(c) {
  if (breath) return breath;
  const n = Math.floor(c.sampleRate * 11);
  const seam = Math.floor(c.sampleRate * 0.5);
  const raw = new Float32Array(n + seam);
  let a = 0, b = 0, d = 0;
  for (let i = 0; i < raw.length; i++) {
    const w = Math.random() * 2 - 1;
    a = 0.99765 * a + w * 0.099046;
    b = 0.963 * b + w * 0.2965164;
    d = 0.57 * d + w * 1.0526913;
    raw[i] = (a + b + d + w * 0.1848) * 0.35;
  }
  for (let i = 0; i < seam; i++) {
    const k = i / seam;
    raw[i] = raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k);
  }
  breath = c.createBuffer(1, n, c.sampleRate);
  breath.copyToChannel(raw.subarray(0, n), 0);
  return breath;
}

/** Bruit filtré qui respire, sans jamais retomber sur le même rythme. `lfo` : vitesse (Hz) ; `depth` : amplitude, de 0 à 1. */
export function bed({ v, level, drift }, type, freq, { Q = 0.6, lfo = 0.12, depth = 0.5, gain = 0.05 } = {}) {
  const c = getCtx();
  const src = c.createBufferSource();
  src.buffer = breathBuffer(c);
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = Q;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(level);
  v.sources.push(src);
  v.nodes.push(src, f, g);
  drift(g.gain, gain, depth, 1 / lfo);
  drift(f.frequency, freq, 0.22, 1 / lfo);
  src.start(c.currentTime, Math.random() * 10);
}

/** Petit son : une suite de glissandos [fréquence de départ, d'arrivée, durée]. */
export function calls(level, notes, { type = 'sine', gain = 0.04, gap = 0.03 } = {}) {
  const c = getCtx();
  let t = c.currentTime + 0.02;
  for (const [from, to, dur] of notes) {
    const v = makeVoice('ambient', level);
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0003, t + dur);
    o.connect(g).connect(v.vca);
    v.sources.push(o);
    v.nodes.push(o, g);
    startSources(v, t, t + dur + 0.05);
    t += dur + gap;
  }
}

/** Petits événements au hasard : (level) => void. */
export const EVENTS = {
  bird(level) {
    const f = between(1300, 2000);
    const n = Math.round(between(2, 4));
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
  temple: { beds: (l) => bed(l, 'lowpass', 300, { gain: 0.06, lfo: 0.15 }), events: [['bird', 7, 14]] },
  tombeau: { beds: (l) => bed(l, 'lowpass', 180, { gain: 0.09, lfo: 0.1 }), events: [['snore', 4, 8]] },
  aube: { beds: (l) => { bed(l, 'bandpass', 560, { Q: 0.6, gain: 0.05, lfo: 0.2, depth: 0.6 }); bed(l, 'lowpass', 260, { gain: 0.05, lfo: 0.12 }); }, events: [['bird', 1.5, 4]] },
  fete: { beds: (l) => bed(l, 'lowpass', 280, { gain: 0.1, lfo: 0.5 }), events: [['crackle', 0.3, 1.2], ['bubble', 0.6, 1.8], ['chime', 7, 13]] },
};

/** Secondes avant le prochain petit bruit. Ils sont rares, et s'espacent encore quand on reste au même endroit. */
export function eventWait(min, max, elapsed, rnd = Math.random) {
  const [a, b] = [Math.max(6, min * 3), Math.max(14, max * 3)];
  return (a + rnd() * (b - a)) * (1 + Math.min(1.5, elapsed / 90));
}

/**
 * Lance l'ambiance d'un lieu.
 * @param {string} place  nom d'un lieu de PLACES
 * @param {object|null} spec  musique d'ambiance (ambientSpec), ou null : seulement les bruits
 * @returns {{stop:() => void, duck:(on:boolean) => void, scene:(name:'musique'|'nature'|'silence') => void}}
 *   scene : ce qu'on entend ; duck : silence, le temps d'un morceau à écouter
 */
export function startAmbience(place, spec = null) {
  const def = PLACES[place];
  if (!def) return { stop() {}, duck() {}, scene() {} };
  const c = getCtx();
  // Tout passe par une seule voix, avec sa propre salle : stopMusic() ne la coupe pas.
  const v = makeVoice('ambient', directOut());
  const node = (n) => { v.nodes.push(n); return n; };
  const gain = (value) => { const g = node(c.createGain()); g.gain.value = value; return g; };
  const lowpass = (freq) => { const f = node(c.createBiquadFilter()); f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = 0.3; return f; };
  const main = gain(0);
  main.connect(v.vca);
  const hall = makeHall(main);
  v.nodes.push(...hall.nodes);

  const nature = gain(NATURE);
  const far = lowpass(SOFT);
  const light = node(c.createBiquadFilter()); // sans les grondements graves
  light.type = 'highpass';
  light.frequency.value = 120;
  light.Q.value = 0.3;
  const natureSend = gain(0.3);
  nature.connect(light).connect(far).connect(main);
  far.connect(natureSend).connect(hall.input);
  const band = gain(MUSIC);
  const warm = lowpass(3600);
  band.connect(warm).connect(main);
  warm.connect(hall.input);

  const timers = new Set();
  const later = (fn, seconds) => { const t = setTimeout(() => { timers.delete(t); if (!stopped) fn(); }, seconds * 1000); timers.add(t); };
  let stopped = false;
  let ducked = false;
  let scene = 'musique';
  const began = c.currentTime;
  const quiet = () => ducked || scene === 'silence' || document.hidden;

  /** Promène un réglage au hasard autour de sa valeur, lentement. */
  const drift = (param, base, depth, period) => {
    const wait = Math.min(14, Math.max(4, period)) * between(0.7, 1.6);
    param.setTargetAtTime(base * (1 + between(-depth, depth * 0.6)), c.currentTime, wait / 3);
    later(() => drift(param, base, depth, period), wait);
  };
  // Les vagues de vent : par moments, le souffle s'efface presque.
  const waves = gain(1);
  waves.connect(nature);
  drift(waves.gain, 0.75, 0.7, 14);
  def.beds({ v, level: waves, drift });

  const music = spec && startAmbientMusic(spec, band, () => breathBuffer(c));
  const plan = ([name, min, max], wait = eventWait(min, max, c.currentTime - began) * between(0.3, 1)) => {
    later(() => {
      const singing = music?.singing() ?? 0;
      // Un petit bruit attend que la mélodie ait fini sa phrase.
      if (singing) return plan([name, min, max], singing + between(0.5, 3));
      if (c.state === 'running' && !quiet()) {
        // Chaque fois un peu plus près ou plus loin, à gauche ou à droite.
        const spot = c.createGain();
        const side = c.createStereoPanner();
        spot.gain.value = between(0.3, 1);
        side.pan.value = between(-0.6, 0.6);
        spot.connect(side).connect(nature);
        EVENTS[name](spot);
        setTimeout(() => { spot.disconnect(); side.disconnect(); }, 9000);
      }
      plan([name, min, max], eventWait(min, max, c.currentTime - began));
    }, wait);
  };
  for (const e of def.events) plan(e);

  function update() {
    const q = quiet();
    main.gain.cancelScheduledValues(c.currentTime);
    main.gain.setTargetAtTime(q ? 0 : 1, c.currentTime, q ? 0.12 : 1.4);
    nature.gain.setTargetAtTime(scene === 'nature' ? NATURE * 0.7 : NATURE, c.currentTime, 1);
    music?.play(!q && scene === 'musique');
  }
  document.addEventListener('visibilitychange', update);
  update();
  return {
    stop() {
      stopped = true;
      timers.forEach(clearTimeout);
      document.removeEventListener('visibilitychange', update);
      music?.stop();
      main.gain.setTargetAtTime(0, c.currentTime, 0.12);
      setTimeout(() => {
        for (const s of v.sources) { try { s.stop(); } catch { /* déjà arrêtée */ } }
        for (const n of v.nodes) n.disconnect();
      }, 700);
    },
    duck(on) { if (ducked !== on) { ducked = on; update(); } },
    scene(name) { if (scene !== name) { scene = name; update(); } },
  };
}
