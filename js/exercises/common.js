// Éléments partagés par les exercices.
import { STEP_COLORS, stepName, stepSubName, midiToNote, noteName, noteSubName } from '../music.js';
import { answerButton, h } from '../ui.js';
import { createPiano } from '../piano.js';
import { playNote } from '../audio.js';

export const ICONS = {
  reading: '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 13h38M5 20h38M5 27h38M5 34h38"/></g><ellipse cx="25" cy="30.5" rx="6" ry="4.4" transform="rotate(-20 25 30.5)" fill="currentColor"/><path d="M30.6 29.5V8" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  listening: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 30v-5a15 15 0 0 1 30 0v5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><rect x="6" y="27" width="10" height="15" rx="5" fill="currentColor"/><rect x="32" y="27" width="10" height="15" rx="5" fill="currentColor"/></svg>',
  singing: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="17" y="5" width="14" height="24" rx="7" fill="currentColor"/><path d="M11 22a13 13 0 0 0 26 0M24 35v7M16 43h16" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>',
  intervals: '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="13" cy="35" rx="6" ry="4.6" transform="rotate(-20 13 35)" fill="currentColor"/><ellipse cx="35" cy="14" rx="6" ry="4.6" transform="rotate(-20 35 14)" fill="currentColor"/><path d="M18 30 30 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="1 6"/><path d="M24 17h7v7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chords: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><ellipse cx="20" cy="36" rx="6.5" ry="4.8" transform="rotate(-20 20 36)"/><ellipse cx="20" cy="25" rx="6.5" ry="4.8" transform="rotate(-20 20 25)"/><ellipse cx="20" cy="14" rx="6.5" ry="4.8" transform="rotate(-20 20 14)"/></g><path d="M26 36V4" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M34 12l3-6 3 6-3 2z" fill="currentColor"/></svg>',
  concert: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 36.5a6 6 0 1 1-4-5.66V11.5l22-5v24.5a6 6 0 1 1-4-5.66V15.6l-14 3.2z" fill="currentColor"/><path d="M41 6l1.2 2.8 2.8 1.2-2.8 1.2L41 14l-1.2-2.8L37 10l2.8-1.2z" fill="currentColor" opacity=".85"/></svg>',
  memory: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><rect x="5" y="5" width="17" height="17" rx="5"/><rect x="26" y="5" width="17" height="17" rx="5" opacity=".38"/><rect x="5" y="26" width="17" height="17" rx="5" opacity=".38"/><rect x="26" y="26" width="17" height="17" rx="5" opacity=".7"/></g><path d="M12 17.5V10l6 -1.5v7.5" fill="none" stroke="#fff" stroke-width="1.9" stroke-linejoin="round"/><circle cx="10.5" cy="17.5" r="2" fill="#fff"/><circle cx="16.5" cy="16" r="2" fill="#fff"/></svg>',
  tower: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><path d="M12 44V20h24v24h-8v-7a4 4 0 0 0-8 0v7z"/><path d="M10 19V9h5v4h5V9h8v4h5V9h5v10z" opacity=".55"/></g><path d="M24 9V2l8 2.6L24 7" fill="currentColor"/><path d="M18 25h3v5h-3zM27 25h3v5h-3z" fill="#fff"/></svg>',
  chrono: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="27" r="15" fill="none" stroke="currentColor" stroke-width="3.6"/><path d="M24 27v-8.5M24 27l5.5 3.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><path d="M19 5.5h10M24 5.5v6M36.5 12.5l2.8-2.8" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>',
  piano: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="9" width="38" height="30" rx="5" fill="none" stroke="currentColor" stroke-width="3.2"/><path d="M14.5 9v30M24 9v30M33.5 9v30" stroke="currentColor" stroke-width="2.4"/><g fill="currentColor"><rect x="11" y="9" width="7" height="17" rx="2"/><rect x="20.5" y="9" width="7" height="17" rx="2"/><rect x="30" y="9" width="7" height="17" rx="2"/></g></svg>',
};

/** Boutons Do, Ré, Mi… (avec le nom secondaire en petit). */
export function stepButtons(steps, secondary, onChoose) {
  return steps.map((step, i) => answerButton({
    label: stepName(step),
    sub: stepSubName(step, secondary),
    color: STEP_COLORS[step],
    index: i,
    onClick: () => onChoose(step),
  }));
}

export function noteLabel(note, secondary) {
  const sub = noteSubName(note, secondary);
  return { main: noteName(note), sub };
}

export function bigName(note, secondary, color) {
  const { main, sub } = noteLabel(note, secondary);
  return h('div', { class: 'big-name', style: color ? `color:${color}` : '' }, main, sub ? h('small', {}, sub) : null);
}

/** « Sol (G) » : nom principal + nom secondaire entre parenthèses. */
export function fullName(note, secondary) {
  const sub = noteSubName(note, secondary);
  return sub ? `${noteName(note)} (${sub})` : noteName(note);
}

export function midiLabel(midi, secondary) {
  return fullName(midiToNote(midi), secondary);
}

/** Petit clavier qui montre des notes allumées ; on peut toucher les touches pour les écouter. */
export function miniPiano(midis, secondary, { cls = 'good', onTouch = null } = {}) {
  const lo = Math.min(...midis);
  const hi = Math.max(...midis);
  const from = lo - (((lo % 12) + 12) % 12);
  const to = Math.max(from + 11, hi + (11 - (((hi % 12) + 12) % 12)));
  const p = createPiano({
    from, to, cls: 'mini', secondary,
    onPress: (m) => { playNote(m, { dur: 1.3, vel: 0.7, quiet: true }); onTouch?.(m); },
  });
  for (const m of midis) p.mark(m, cls);
  return h('div', { class: 'mini-piano' }, p.el, h('div', { class: 'mini-piano-hint' }, 'Touche le clavier pour écouter les notes 🎹'));
}

export function toolButton(label, onClick, cls = 'ghost') {
  return h('button', { class: `btn ${cls}`, type: 'button', onclick: onClick }, label);
}
