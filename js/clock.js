// L'heure juste : relier le geste, le son et l'image, qui ont chacun leur retard.
//
//   geste ──(écran tactile, clavier)──► event.timeStamp ─┐
//   son   ──(carte son, casque)──► ce qu'on entend ──────┼─► une seule échelle : l'heure du son ENTENDU (secondes)
//   image ──(préparation, écran)──► ce qu'on voit ───────┘
//
//   heardAt(ms)  : ce qu'on entendait à cet instant ;   seenAt(ms) : ce qu'on entendra quand l'image en préparation se verra ;
//   tapTime()    : l'instant du dernier geste, sur l'échelle du son, retard habituel de l'appareil retiré.
import { COMPRESSOR_LAG, getCtx } from './audio.js';
import { store } from './storage.js';

// ---------- Le son ----------
const KEEP = 60; // mesures gardées, soit une seconde environ
const samples = []; // { heard, clock } : ce qu'on entend, et l'horloge du son, moins l'heure de la page (secondes)
let shift = null; // { heard, clock } retenus
let measured = 0; // heure de la dernière mesure
let count = 0;
let mark = null; // { clock, lost } il y a une seconde
const breaks = []; // heures des craquements

/** L'horloge du son avance par paquets : le haut de la mesure (sans les cas extrêmes) donne sa vraie position. */
export const upper = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length * 0.8)];

/**
 * Ce qu'on entend, comparé à l'horloge du son (secondes, à soustraire).
 * Chrome donne le point exact qui sort de la carte son ; Firefox y oublie la latence de sortie, qu'il annonce à part.
 * @param {{currentTime:number, outputLatency?:number, baseLatency?:number}} c
 * @param {{contextTime:number, performanceTime:number}|undefined} stamp
 */
export function outputLag(c, stamp, ms) {
  const said = c.outputLatency || c.baseLatency || 0;
  const behind = stamp?.performanceTime > 0 ? c.currentTime - stamp.contextTime - (ms - stamp.performanceTime) / 1000 : 0;
  return Math.min(0.5, behind > said * 0.6 && behind < said + 0.25 ? behind : said);
}

/** Une mesure de plus. À appeler à chaque image pendant un jeu. */
export function syncClock() {
  const c = getCtx();
  const ms = performance.now();
  // Son pas encore parti, page cachée ou jeu arrêté : on repart de zéro.
  if (c.state !== 'running' || ms - measured > 300) { samples.length = 0; count = 0; mark = null; }
  measured = ms;
  const clock = c.currentTime - ms / 1000;
  samples.push({ clock, heard: clock - outputLag(c, c.getOutputTimestamp?.(), ms) - COMPRESSOR_LAG });
  if (samples.length > KEEP) samples.shift();
  shift = { heard: upper(samples.map((s) => s.heard)), clock: upper(samples.map((s) => s.clock)) };
  if (++count % KEEP) return;
  // Chaque seconde : la carte son a-t-elle manqué de données (un craquement) ? Chrome en tient le compte ; ailleurs,
  // l'horloge du son prend du retard.
  const lost = c.playbackStats?.underrunDuration ?? null;
  if (mark && (lost === null ? shift.clock < mark.clock - 0.004 : lost > mark.lost + 0.003)) crackle(ms);
  mark = { clock: shift.clock, lost };
}
/** Plusieurs craquements en une minute : cet appareil est trop lent pour la latence la plus courte. Prochain démarrage plus sûr. */
function crackle(ms) {
  breaks.push(ms);
  if (store.device.safeAudio === undefined && breaks.filter((t) => ms - t < 60000).length >= 4) { store.device.safeAudio = true; store.saveDevice(); }
}
/** Craquements repérés depuis le début. */
export const crackles = () => breaks.length;

/** Ce qu'on entend à l'instant `ms` (horloge de la page), en secondes de l'horloge du son. */
export function heardAt(ms = performance.now()) {
  if (performance.now() - measured > 8) syncClock();
  return ms / 1000 + shift.heard;
}
/** Le retard total de la sortie du son (secondes). */
export const soundLag = () => { heardAt(); return Math.max(0, shift.clock - shift.heard); };

// ---------- L'image ----------
let frame = 1000 / 60;
let lastFrame = 0;
/** Deux images de retard entre le dessin et l'écran, en général. Le reste (téléviseur, écran lent) se règle à la main. */
export const screenLag = () => (2 * frame) / 1000 + (store.device.screenLag || 0);
export const frameRate = () => 1000 / frame;
/** La moitié d'une image (secondes) : ce qui s'allume d'un coup s'allume à l'image la plus proche, pas à la suivante. */
export const halfFrame = () => frame / 2000;
/** À chaque requestAnimationFrame : ce qu'on entendra quand cette image sera visible. */
export function seenAt(ms) {
  const gap = ms - lastFrame;
  if (gap > 3 && gap < 40) frame += (gap - frame) * 0.05;
  lastFrame = ms;
  syncClock();
  return heardAt(ms) + screenLag();
}

// ---------- Le geste ----------
let last = null; // { at, by, seen }
/** L'heure d'un événement : celle de l'appareil, plus juste que celle où la page l'a traité. */
export const eventTime = (stamp, now) => (stamp > 0 && now - stamp >= 0 && now - stamp < 400 ? stamp : now);
for (const type of ['pointerdown', 'keydown']) {
  globalThis.window?.addEventListener(type, (e) => {
    const now = performance.now();
    last = { at: eventTime(e.timeStamp, now), by: type === 'keydown' ? 'clavier' : e.pointerType === 'touch' ? 'doigt' : 'souris', seen: now };
  }, { capture: true, passive: true });
}
/** Le geste en cours de traitement : { at (ms), by }. */
export function gesture() {
  const now = performance.now();
  return last && now - last.seen < 120 ? last : { at: now, by: 'souris' };
}
const lags = () => store.device.tapLag || {};
/** Retard habituel de ce geste sur cet appareil (secondes) : appris en jouant, séparément pour le doigt, la souris et le clavier. */
export const gestureLag = (by) => lags()[by] ?? 0;
export function learnLag(by, more) {
  const lag = Math.max(-0.2, Math.min(0.35, gestureLag(by) + more));
  store.device.tapLag = { ...lags(), [by]: Math.round(lag * 1000) / 1000 };
  store.saveDevice();
}
export function tapTime() {
  const g = gesture();
  return heardAt(g.at) - gestureLag(g.by);
}
