// La musique dessinée : chaque voix a sa couleur, le temps va de gauche à droite, l'aigu est en haut.
// Un trait passe sur chaque note au moment où on l'entend.
import { getCtx, LEAD, stopMusic } from '../audio.js';
import { seenAt } from '../clock.js';
import { playScore, scoreBeats } from '../adventures/score.js';
import { midiToFlat, midiToNote, noteName, noteSubName } from '../music.js';
import { h } from '../ui.js';

export const PART_COLORS = ['#8f78f5', '#ff8a4c', '#2fb98a', '#f2689a', '#3fa9e6', '#d9a400', '#a86bd6', '#6a8f3c'];
const DRUM_ROW = 24;

/** @param {{secondary?:string}} options @returns {{el:HTMLElement, show:Function, play:Function, stop:Function}} */
export function makeRoll({ secondary = 'en' } = {}) {
  const art = h('div', { class: 'rouleau-dessin', 'aria-hidden': 'true' });
  const legend = h('div', { class: 'rouleau-voix' });
  const el = h('div', { class: 'rouleau' }, art, legend);
  let shapes = []; // { el, from, to }
  let head = null;
  let xOf = () => 0;
  let raf = 0;
  let shown = null;

  function show(score) {
    if (shown === score) return;
    shown = score;
    const width = Math.max(300, Math.min(900, art.clientWidth || 640));
    const beats = scoreBeats(score) || 1;
    const left = 8;
    const step = (width - left * 2) / beats;
    xOf = (b) => left + b * step;
    const drones = (score.drone || []).map((d) => ({ name: d.name || 'le bourdon', color: '#b9a88a', notes: d.midis.map((midi) => ({ midi, at: d.from ?? 0, len: (d.to ?? beats) - (d.from ?? 0) })) }));
    const voices = [...drones, ...score.parts.filter((p) => !p.drum)];
    const drums = score.parts.filter((p) => p.drum);
    let k = 0;
    const colorOf = new Map([...drones.map((d) => [d, d.color]), ...score.parts.map((p) => [p, PART_COLORS[k++ % PART_COLORS.length]])]);
    const midis = voices.flatMap((v) => v.notes.map((n) => n.midi));
    const hi = Math.max(...midis);
    const lo = Math.min(...midis);
    const row = midis.length ? Math.max(4.5, Math.min(17, 170 / (hi - lo + 1))) : 0;
    // Des notes éloignées laissent de la place : on épaissit les blocs, tant que deux notes entendues ensemble ne se touchent pas.
    const every = voices.flatMap((v) => v.notes);
    let near = 24;
    for (const a of every) for (const b of every) if (a.midi > b.midi && a.midi - b.midi < near && a.at < b.at + b.len && b.at < a.at + a.len) near = a.midi - b.midi;
    const thick = Math.max(row, Math.min(16, near * row));
    const top = 8 + (thick - row) / 2;
    const tall = midis.length ? row * (hi - lo + 1) + (thick - row) / 2 : 0;
    const height = top + tall + (tall && drums.length ? 8 : 0) + drums.length * DRUM_ROW + 8;
    let svg = '';
    if (score.bar) for (let b = 0; b <= beats + 0.01; b += score.bar) svg += `<line x1="${xOf(b).toFixed(1)}" x2="${xOf(b).toFixed(1)}" y1="2" y2="${height - 2}" class="barre"/>`;
    const spans = [];
    // La première voix (la mélodie) se dessine en dernier : elle passe devant les accords.
    for (const v of [...voices].reverse()) for (const n of v.notes) {
      const w = Math.max(3, n.len * step - 1.5);
      const y = top + (hi - n.midi) * row - (thick - row) / 2;
      const name = (score.flats ? midiToFlat : midiToNote)(Math.round(n.midi));
      const text = thick >= 11 && w >= 25 ? `<text x="${(xOf(n.at) + 5).toFixed(1)}" y="${(y + thick / 2 + 4).toFixed(1)}">${noteName(name)}${w >= 52 && noteSubName(name, secondary) ? `<tspan dx="3" class="petit">${noteSubName(name, secondary)}</tspan>` : ''}</text>` : '';
      svg += `<g class="bloc"><rect x="${xOf(n.at).toFixed(1)}" y="${(y + 0.7).toFixed(1)}" width="${w.toFixed(1)}" height="${(thick - 1.4).toFixed(1)}" rx="${Math.min(5, thick / 2.4).toFixed(1)}" fill="${colorOf.get(v)}"/>${text}</g>`;
      spans.push([n.at, n.at + n.len]);
    }
    drums.forEach((d, i) => {
      const y = top + tall + (tall ? 8 : 0) + i * DRUM_ROW + DRUM_ROW / 2;
      svg += `<line x1="${left}" x2="${width - left}" y1="${y}" y2="${y}" class="fil"/>`;
      for (const n of d.notes) {
        svg += `<g class="bloc"><circle cx="${(xOf(n.at) + 5).toFixed(1)}" cy="${y}" r="${n.midi < 50 ? 8 : 5}" fill="${colorOf.get(d)}"/></g>`;
        spans.push([n.at, n.at + Math.max(0.5, n.len)]);
      }
    });
    art.innerHTML = `<svg viewBox="0 0 ${width} ${height.toFixed(0)}" width="100%" preserveAspectRatio="xMidYMid meet">${svg}<line class="tete" y1="0" y2="${height.toFixed(0)}" x1="0" x2="0" opacity="0"/></svg>`;
    head = art.querySelector('.tete');
    shapes = [...art.querySelectorAll('.bloc')].map((x, i) => ({ el: x, from: spans[i][0], to: spans[i][1] }));
    const names = [...drones, ...score.parts].filter((v, i, all) => v.name && all.findIndex((x) => x.name === v.name) === i);
    legend.replaceChildren(...names.map((v) => h('span', {}, h('i', { style: `background:${colorOf.get(v)}` }), v.name)));
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    head?.setAttribute('opacity', '0');
    shapes.forEach((s) => s.el.classList.remove('on'));
  }
  /** Joue la partition et fait courir le trait. @returns {number} sa durée en secondes */
  function play(score, onEnd) {
    stopMusic();
    stop();
    show(score);
    const start = getCtx().currentTime + LEAD + 0.08;
    const seconds = playScore(score, { delay: 0.08 }) - 0.08;
    const pulse = score.pulse ?? 0.24;
    const line = head;
    const run = (ms) => {
      const x = (seenAt(ms) - start) / pulse;
      if (x * pulse > seconds + 0.25) { stop(); onEnd?.(); return; }
      raf = requestAnimationFrame(run);
      if (x < 0) return;
      line.setAttribute('opacity', '1');
      line.setAttribute('transform', `translate(${xOf(Math.min(x, seconds / pulse)).toFixed(1)} 0)`);
      for (const s of shapes) s.el.classList.toggle('on', x >= s.from && x < s.to);
    };
    raf = requestAnimationFrame(run);
    return seconds;
  }
  return { el, show, play, stop, get playing() { return !!raf; } };
}
