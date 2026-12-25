// Colima, l'escargot architecte : sa coquille est un escalier en colimaçon. Et la tourelle, la tenue gagnée au sommet.
import { ACCESSORIES } from '../avatars.js';
import { TOWER_HAT } from './state.js';

const INK = '#3b3355';
const spiral = (cx, cy, r, turns, k = 0) => {
  let d = '';
  for (let i = 0; i <= 90; i++) {
    const t = i / 90;
    const a = -0.6 + t * turns * 2 * Math.PI;
    const q = r * (1 - t * 0.93) - k;
    d += `${i ? 'L' : 'M'}${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`;
  }
  return d;
};
/** Les marches : de petits traits en travers de la spirale. */
const steps = Array.from({ length: 21 }, (_, i) => {
  const t = i / 27;
  const a = -0.6 + t * 2.3 * 2 * Math.PI;
  const r1 = 33 * (1 - t * 0.93);
  const r2 = Math.max(2, r1 - 12 * (1 - t * 0.7));
  return `M${(80 + r1 * Math.cos(a)).toFixed(1)} ${(66 + r1 * Math.sin(a)).toFixed(1)}L${(80 + r2 * Math.cos(a)).toFixed(1)} ${(66 + r2 * Math.sin(a)).toFixed(1)}`;
}).join('');

const MOUTHS = {
  idle: 'M27 66Q33 71 39 66', happy: 'M26 64Q33 75 40 64Z', sad: 'M28 69Q33 64 38 69', wow: 'M33 63a4 5 0 1 0 .1 0Z',
};

/** @param {{mood?:'idle'|'happy'|'sad'|'wow', size?:number|string}} options */
export function colimaSVG({ mood = 'idle', size = 120 } = {}) {
  const shut = mood === 'happy';
  const eye = (x, y) => (shut
    ? `<circle cx="${x}" cy="${y}" r="7.5" fill="#ffe3c2" stroke="${INK}" stroke-width="2"/><path d="M${x - 4} ${y + 1.5}Q${x} ${y - 4} ${x + 4} ${y + 1.5}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
    : `<circle cx="${x}" cy="${y}" r="7.5" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${x + 1}" cy="${y + 0.5}" r="3.6" fill="${INK}"/><circle cx="${x + 2.3}" cy="${y - 1}" r="1.2" fill="#fff"/>`);
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="Colima, l’escargot architecte">
    <ellipse cx="62" cy="109" rx="50" ry="5" fill="${INK}" opacity=".1"/>
    <path d="M30 50L24 28M38 50L43 25" stroke="#e8b98a" stroke-width="5.5" stroke-linecap="round"/><path d="M30 50L24 28M38 50L43 25" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity=".35"/>
    <path d="M12 104Q7 99 13 92Q20 87 20 78L20 62Q20 47 33 47Q47 47 47 61L48 82Q50 92 66 92L106 97Q117 100 113 105Q110 109 100 109L24 109Q15 109 12 104Z" fill="#ffd9b0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="80" cy="66" r="34" fill="#f7a95c" stroke="${INK}" stroke-width="2.4"/>
    <path d="${steps}" stroke="#c9742e" stroke-width="2.2" stroke-linecap="round"/>
    <path d="${spiral(80, 66, 33, 2.3)}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#fff3b8" stroke="${INK}" stroke-width="1.4"><path d="M97 82v-5a3 3 0 0 1 6 0v5Z"/><path d="M62 89v-5a3 3 0 0 1 6 0v5Z"/><path d="M55 54v-5a3 3 0 0 1 6 0v5Z"/></g>
    ${eye(24, 26)}${eye(44, 23)}
    <circle cx="25" cy="61" r="3.6" fill="#ff8fab" opacity=".6"/><circle cx="42" cy="61" r="3.6" fill="#ff8fab" opacity=".6"/>
    <path d="${MOUTHS[mood] || MOUTHS.idle}" fill="${mood === 'happy' || mood === 'wow' ? '#c4495f' : 'none'}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="rotate(38 18 44)"><rect x="4" y="42" width="24" height="5.5" rx="1.5" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/><path d="M4 42L-3 44.7L4 47.5Z" fill="#fff1d6" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><rect x="25" y="42" width="5" height="5.5" rx="1.5" fill="#ff8fab" stroke="${INK}" stroke-width="1.6"/></g>
  </svg>`;
}

if (!ACCESSORIES.some((a) => a.id === TOWER_HAT)) {
  ACCESSORIES.push({
    id: TOWER_HAT, name: 'Tourelle dorée', need: 0, tower: true,
    svg: `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M40 38Q60 45 80 38L78 20Q60 25 42 20Z" fill="#c9b3f5"/><path d="M38 21V11H45V16H52V11H68V16H75V11H82V21Q60 27 38 21Z" fill="#b197fc"/><path d="M46 12Q46 -4 60 -7Q74 -4 74 12Q60 16 46 12Z" fill="#ffd23f"/><path d="M60 -7V-14" stroke-linecap="round"/></g><path d="M60 -14L72 -11L60 -7Z" fill="#ff6f91" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><g fill="#fff3b8" stroke="${INK}" stroke-width="1.4"><path d="M47 34V29a2.6 2.6 0 0 1 5.2 0V35Z"/><path d="M57.4 36V31a2.6 2.6 0 0 1 5.2 0V36Z"/><path d="M67.8 35V29a2.6 2.6 0 0 1 5.2 0V34Z"/></g>`,
  });
}
