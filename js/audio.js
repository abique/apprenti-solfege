// Synthétiseur Web Audio : un petit piano doux, des effets sonores mignons.
import { freqOfMidi } from './music.js';

let ctx = null;
let master = null;
let dry = null;
let reverb = null; // { input, conv, out } — recréée à chaque interruption pour couper la traîne
let impulse = null;
let pianoWave = null;
let volume = 0.8;
let sfxEnabled = true;
let busyUntil = 0;
let quick = null; // sortie directe, pour les frappes
let frozen = null;
let safe = false;
const voices = new Set();

const FADE = 0.012; // constante de temps du fondu d'arrêt (≈ 50 ms pour être inaudible)

/** Avance prise sur les sons programmés (une mélodie, un tambour) : le temps de les fabriquer. */
export const LEAD = 0.03;
/** Le compresseur de sortie garde le son 6 ms pour prévoir ses pointes. Les frappes ne passent pas par lui. */
export const COMPRESSOR_LAG = 0.006;
const QUICK_GAIN = 1.5; // le compresseur remonte un peu le niveau : la sortie directe fait pareil

/**
 * Réglage du son, à choisir avant le premier son : par défaut la latence la plus courte que l'appareil accepte (souvent
 * 128 échantillons) ; « sûr » laisse le navigateur choisir, pour un appareil trop lent où le son craquerait.
 */
export function setSafeAudio(on) {
  safe = on;
}

export function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC({ latencyHint: safe ? 'interactive' : 0 });

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 14;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.25;
    // Deux chemins, un arrondi commun pour ne jamais saturer :
    //   musique ─► master ─► compresseur (+ 6 ms) ─┐
    //   frappes ─► quick ──────────────────────────┴─► arrondi ─► sortie
    const soft = softClip();
    comp.connect(soft);
    // Firefox repart d'un compresseur neuf après un silence, ou quand le son passe de mono à stéréo (la réverbération) :
    // il écrase alors l'attaque de la première note (×0,4 au lieu de ×1,6). Toujours en stéréo, et toujours nourri d'un
    // signal constant inaudible (-160 dB), il garde son réglage.
    comp.channelCount = 2;
    comp.channelCountMode = 'explicit';
    const awake = ctx.createConstantSource();
    awake.offset.value = 1e-8;
    awake.connect(comp);
    awake.start();

    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(comp);

    quick = ctx.createGain();
    quick.gain.value = volume * QUICK_GAIN;
    quick.connect(soft);

    dry = ctx.createGain();
    dry.connect(master);

    // Petite réverbération synthétique pour un son plus « doux ».
    impulse = makeImpulse(ctx, 1.6);
    reverb = makeReverb();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

/** Transparent jusqu'à 0,7, puis de plus en plus doux, sans dépasser 1 ni retarder le son. */
function softClip() {
  const half = ctx.createGain();
  half.gain.value = 0.5; // la courbe couvre ainsi les niveaux de -2 à 2
  const shaper = ctx.createWaveShaper();
  shaper.curve = Float32Array.from({ length: 4097 }, (_, i) => {
    const x = (i - 2048) / 1024;
    const a = Math.abs(x);
    return Math.sign(x) * (a <= 0.7 ? a : 0.7 + 0.29 * Math.tanh((a - 0.7) / 0.29));
  });
  half.connect(shaper).connect(ctx.destination);
  return half;
}

/** Quand commence un son : tout de suite, dans le prochain bloc, s'il répond à un geste (pas de `delay`), sinon à l'heure prévue. */
export function startTime(delay) {
  const now = frozen ?? getCtx().currentTime;
  return delay === undefined ? now : now + LEAD + delay;
}
/** Programme plusieurs sons d'après la même heure, même si les fabriquer prend du temps. */
export function together(fn) {
  frozen = getCtx().currentTime;
  try { fn(); } finally { frozen = null; }
}

function makeImpulse(c, seconds) {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.2) * (i < 60 ? i / 60 : 1);
    }
  }
  return buf;
}

function makeReverb() {
  const input = ctx.createGain();
  input.gain.value = 0.22;
  const conv = ctx.createConvolver();
  conv.buffer = impulse;
  const out = ctx.createGain();
  input.connect(conv);
  conv.connect(out);
  out.connect(master);
  return { input, conv, out };
}

/** La sortie commune, sans réverbération. */
export const directOut = () => { getCtx(); return dry; };

let hallImpulse = null;
/** Une grande salle sombre et douce pour les ambiances. Elle n'est jamais coupée par stopMusic(). @returns {{input, nodes}} */
export function makeHall(out, { send = 0.6, cut = 2200 } = {}) {
  hallImpulse ||= makeImpulse(getCtx(), 3.2);
  const input = ctx.createGain();
  input.gain.value = send;
  const conv = ctx.createConvolver();
  conv.buffer = hallImpulse;
  const dark = ctx.createBiquadFilter();
  dark.type = 'lowpass';
  dark.frequency.value = cut;
  dark.Q.value = 0.3;
  input.connect(conv).connect(dark).connect(out);
  return { input, nodes: [input, conv, dark] };
}

/** Coupe la traîne de réverbération en cours (fondu court) et repart avec une réverb neuve. */
function resetReverb() {
  const old = reverb;
  old.out.gain.setTargetAtTime(0, ctx.currentTime, FADE);
  setTimeout(() => {
    for (const n of [old.input, old.conv, old.out]) {
      try { n.disconnect(); } catch { /* déjà déconnecté */ }
    }
  }, 300);
  reverb = makeReverb();
}

function getPianoWave() {
  if (!pianoWave) {
    const amps = [0, 1, 0.45, 0.22, 0.15, 0.09, 0.055, 0.035, 0.022, 0.014, 0.009, 0.006, 0.004];
    const real = new Float32Array(amps.length);
    const imag = Float32Array.from(amps);
    pianoWave = ctx.createPeriodicWave(real, imag);
  }
  return pianoWave;
}

export function setVolume(v) {
  volume = v;
  if (!master) return;
  master.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
  quick.gain.setTargetAtTime(v * QUICK_GAIN, ctx.currentTime, 0.02);
}

export function setSfx(enabled) {
  sfxEnabled = enabled;
}

/** Vrai tant qu'un son joué par l'appli est encore bien audible (utile pour ignorer le micro). */
export function isPlaying() {
  return ctx ? ctx.currentTime < busyUntil : false;
}

function disconnectAll(nodes) {
  for (const n of nodes) {
    try { n.disconnect(); } catch { /* déjà déconnecté */ }
  }
}

/**
 * Crée une « voix » : ses sources passent par un gain d'arrêt (vca) sans automation,
 * qu'on peut donc toujours baisser proprement, même si la note n'a pas encore commencé.
 * @param {'music'|'sfx'|'ambient'} kind
 * @param {AudioNode|null} out  où l'envoyer (la musique d'ambiance a sa propre sortie) ; sinon, sortie et réverbération communes
 * @param {boolean} now  elle répond à un geste. Une frappe prend le chemin le plus court ; une note tenue garde le
 *   compresseur, sans quoi un accord plaqué saturerait.
 */
export function makeVoice(kind, out = null, now = false) {
  const vca = ctx.createGain();
  vca.connect(out || (now && kind === 'sfx' ? quick : dry));
  if (!out) vca.connect(reverb.input);
  const v = { kind, vca, sources: [], nodes: [vca] };
  voices.add(v);
  return v;
}

export function startSources(v, t0, stopAt) {
  for (const s of v.sources) {
    s.start(t0);
    s.stop(stopAt);
  }
  v.sources[0].onended = () => {
    voices.delete(v);
    disconnectAll(v.nodes);
  };
}

/** Signale qu'un son de l'appli reste audible jusqu'à cet instant (voir isPlaying). */
export function markBusy(until) {
  busyUntil = Math.max(busyUntil, until);
}

let instrument = null;

/**
 * Remplace le piano par un autre instrument pour toute la musique jouée ensuite (null : retour au piano).
 * Permet de rejouer un exercice existant avec une lyre, une flûte…
 * @param {null|((midi:number, opts:object) => void)} play
 */
export function setInstrument(play) {
  instrument = play;
}

/**
 * Joue une note MIDI au son de piano doux (ou de l'instrument choisi par setInstrument).
 * Sans `delay`, la note répond à un geste et part aussitôt ; avec `delay` (même 0), elle est programmée.
 * @param {number} midi
 * @param {{delay?:number, dur?:number, vel?:number, quiet?:boolean, kind?:'music'|'sfx'}} opts
 */
export function playNote(midi, { delay, dur = 1.4, vel = 0.75, quiet = false, kind = 'music', out = null } = {}) {
  if (instrument && kind === 'music') return instrument(midi, { delay, dur, vel, quiet });
  const c = getCtx();
  const t0 = startTime(delay);
  dur = Math.max(0.35, dur);
  const f = freqOfMidi(midi);
  // Les graves paraissent plus faibles : on compense un peu.
  const amp = vel * 0.3 * (1 + Math.max(0, 60 - midi) / 40) * (1 - Math.max(0, midi - 84) / 60);
  const v = makeVoice(kind, out, delay === undefined);

  const osc = c.createOscillator();
  osc.setPeriodicWave(getPianoWave());
  osc.frequency.value = f;

  const filt = c.createBiquadFilter();
  filt.type = 'lowpass';
  filt.Q.value = 0.6;
  filt.frequency.setValueAtTime(Math.min(16000, f * 9 + 900), t0);
  filt.frequency.exponentialRampToValueAtTime(Math.min(10000, f * 2.6 + 300), t0 + 0.7);

  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(amp, t0 + 0.006);
  g.gain.exponentialRampToValueAtTime(amp * 0.42, t0 + 0.28);
  g.gain.exponentialRampToValueAtTime(0.0006, t0 + dur);

  // Une harmonique cristalline qui s'éteint vite : côté « boîte à musique ».
  const osc2 = c.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.value = f * 2;
  const g2 = c.createGain();
  g2.gain.setValueAtTime(0.0001, t0);
  g2.gain.linearRampToValueAtTime(amp * 0.22, t0 + 0.004);
  g2.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.45);

  osc.connect(filt).connect(g).connect(v.vca);
  osc2.connect(g2).connect(v.vca);
  v.sources.push(osc, osc2);
  v.nodes.push(osc, osc2, filt, g, g2);
  startSources(v, t0, t0 + dur + 0.05);
  if (!quiet) markBusy(t0 + Math.min(dur, 1.1) + 0.12);
  return t0;
}

export function playChord(midis, { delay = 0, dur = 1.8, vel = 0.75 } = {}) {
  const v = vel / Math.sqrt(midis.length) * 1.25;
  midis.forEach((m, i) => playNote(m, { delay: delay + i * 0.012, dur, vel: v }));
}

/** notes: [{ midi, at (s), dur? }] */
export function playSequence(notes, { vel = 0.75 } = {}) {
  for (const n of notes) playNote(n.midi, { delay: n.at, dur: n.dur ?? 1.0, vel });
}

function blip(freq, { delay = 0, dur = 0.18, type = 'sine', vel = 0.25, slideTo = null } = {}) {
  const c = getCtx();
  const t0 = c.currentTime + 0.02 + delay;
  const v = makeVoice('sfx');
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vel, t0 + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0005, t0 + dur);
  osc.connect(g).connect(v.vca);
  v.sources.push(osc);
  v.nodes.push(osc, g);
  startSources(v, t0, t0 + dur + 0.05);
}

export function sfxGood() {
  if (!sfxEnabled) return;
  blip(1318.5, { dur: 0.16, vel: 0.16 });
  blip(1760, { delay: 0.09, dur: 0.32, vel: 0.16 });
}

export function sfxBad() {
  if (!sfxEnabled) return;
  blip(330, { dur: 0.28, type: 'triangle', vel: 0.22, slideTo: 196 });
}

export function sfxLevelUp() {
  if (!sfxEnabled) return;
  [72, 76, 79, 84].forEach((m, i) => playNote(m, { delay: i * 0.11, dur: 0.9, vel: 0.55, quiet: true, kind: 'sfx' }));
  [2637, 3136, 3520].forEach((f, i) => blip(f, { delay: 0.5 + i * 0.07, dur: 0.25, vel: 0.06 }));
}

export function sfxPop() {
  if (!sfxEnabled) return;
  blip(880, { dur: 0.08, vel: 0.08, slideTo: 1400 });
}

/** Arrête les voix (toutes, ou d'un seul type) avec un fondu très court, y compris celles déjà programmées. */
function stopVoices(kind = null) {
  if (!ctx) return;
  const now = ctx.currentTime;
  for (const v of [...voices]) {
    if (kind && v.kind !== kind) continue;
    voices.delete(v);
    v.vca.gain.setValueAtTime(v.vca.gain.value, now);
    v.vca.gain.setTargetAtTime(0, now, FADE);
    for (const s of v.sources) {
      s.onended = null;
      try { s.stop(now + 0.15); } catch { /* déjà arrêtée */ }
    }
    setTimeout(() => disconnectAll(v.nodes), 300);
  }
  resetReverb();
  busyUntil = 0;
}

/** Arrête la musique en cours (notes, accords, arpèges programmés) mais laisse finir les bruitages. */
export function stopMusic() {
  stopVoices('music');
}

/** Arrête tout : musique et bruitages. */
export function stopAll() {
  stopVoices();
}
