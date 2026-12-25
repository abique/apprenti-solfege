// Les dessins des savoirs : figures de notes, claviers, formes, frise du temps… Tous en SVG, écrits à la main.
import { isBlack } from '../piano.js';
import { midiToFlat, midiToNote, noteName, noteSubName, STEP_COLORS } from '../music.js';

const INK = '#3b3355';
const SOFT = '#736a93';
const wrap = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" class="fig${w > 600 ? ' large' : ''}" style="max-width:${w}px" role="img" aria-label="${label}">${body}</svg>`;
const txt = (x, y, s, { size = 15, fill = INK, anchor = 'middle', weight = 800 } = {}) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${s}</text>`;

// ---------- Figures de notes ----------
const head = (full) => (full
  ? `<ellipse rx="8" ry="6" transform="rotate(-20)" fill="${INK}"/>`
  : `<ellipse rx="7" ry="5" transform="rotate(-20)" fill="#fff" stroke="${INK}" stroke-width="2.6"/>`);
const stem = `<path d="M7.2 -2V-34" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
const flag = (y) => `<path d="M7.2 ${y}C8 ${y + 8} 17 ${y + 9} 14 ${y + 21}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
const dot = `<circle cx="14" cy="1" r="2.6" fill="${INK}"/>`;
const SIGNS = {
  ronde: `<ellipse rx="10" ry="6.6" fill="${INK}"/><ellipse rx="4.6" ry="4.4" transform="rotate(35)" fill="#fff"/>`,
  blanche: head(false) + stem,
  noire: head(true) + stem,
  croche: head(true) + stem + flag(-34),
  double: head(true) + stem + flag(-34) + flag(-25),
  'blanche pointée': head(false) + stem + dot,
  'noire pointée': head(true) + stem + dot,
  pause: `<path d="M-14 -16H14" stroke="${INK}" stroke-width="1.6"/><rect x="-9" y="-16" width="18" height="8" fill="${INK}"/>`,
  'demi-pause': `<path d="M-14 -8H14" stroke="${INK}" stroke-width="1.6"/><rect x="-9" y="-16" width="18" height="8" fill="${INK}"/>`,
  soupir: `<g transform="translate(-8 -32) scale(1.25)"><path d="M5 2L12 10.5C8.5 13.5 9 16 13 20C8.5 18.5 6.5 20.5 10 26C3.5 23 2.5 17.5 8 17.5L3.5 12.5C7 9.5 7.5 6.5 5 2Z" fill="${INK}"/></g>`,
  'demi-soupir': `<circle cx="-4" cy="-20" r="3.6" fill="${INK}"/><path d="M-4 -17C0 -14 5 -16 8 -21L0 2" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
};
export const VALUES = { ronde: 4, 'blanche pointée': 3, blanche: 2, 'noire pointée': 1.5, noire: 1, croche: 0.5, double: 0.25, pause: 4, 'demi-pause': 2, soupir: 1, 'demi-soupir': 0.5 };
/** Une figure de note ou de silence, seule. */
export const noteSign = (name, size = 46) => `<svg viewBox="-20 -42 42 54" width="${size}" height="${Math.round(size * 1.28)}" role="img" aria-label="${name}">${SIGNS[name]}</svg>`;

/** Des figures côte à côte, avec leur nom et leur durée. */
export const signsFig = (names, unit = (n) => (VALUES[n] >= 1 ? `${String(VALUES[n]).replace('.', ',')} temps` : VALUES[n] === 0.5 ? '½ temps' : '¼ de temps')) => wrap(names.length * 122, 104, names.map((n, i) => `<g transform="translate(${61 + i * 122} 50)">${SIGNS[n]}</g>${txt(61 + i * 122, 80, n, { size: 14 })}${txt(61 + i * 122, 97, unit(n), { size: 12.5, fill: SOFT })}`).join(''), names.join(', '));

/** L'arbre des valeurs : chaque ligne remplit exactement la même durée. */
export const valueTree = () => {
  const rows = [['ronde', 1], ['blanche', 2], ['noire', 4], ['croche', 8]];
  return wrap(480, 236, rows.map(([n, k], r) => Array.from({ length: k }, (_, i) => {
    const w = 470 / k;
    return `<rect x="${5 + i * w + 1.5}" y="${6 + r * 57}" width="${w - 3}" height="51" rx="10" fill="${['#e9e2ff', '#ffe6d6', '#d9f5ea', '#ffe0eb'][r]}"/><g transform="translate(${5 + i * w + w / 2 - 3} ${46 + r * 57}) scale(.92)">${SIGNS[n]}</g>`;
  }).join('')).join(''), 'Une ronde dure autant que deux blanches, quatre noires ou huit croches');
};

/** Une fraction de mesure expliquée : « 3/4 ». */
export const signFig = (top, bottom, topText, bottomText) => wrap(420, 116, `
  <g stroke="${INK}" stroke-width="1.6">${[0, 1, 2, 3, 4].map((i) => `<path d="M10 ${22 + i * 18}H120"/>`).join('')}</g>
  <g font-size="44" font-weight="800" fill="${INK}" text-anchor="middle"><text x="66" y="56">${top}</text><text x="66" y="93">${bottom}</text></g>
  <path d="M96 40H146" stroke="#8f78f5" stroke-width="3" stroke-linecap="round"/><path d="M96 78H146" stroke="#ff8a4c" stroke-width="3" stroke-linecap="round"/>
  ${txt(156, 45, topText, { anchor: 'start', size: 16 })}${txt(156, 83, bottomText, { anchor: 'start', size: 16 })}`, `${top} sur ${bottom} : ${topText}, ${bottomText}`);

/** Des temps : X fort, x léger, . rien. Un trait sépare les groupes. */
export const beatsFig = (rows) => {
  const n = Math.max(...rows.map((r) => r[1].replaceAll('|', '').length));
  const step = Math.min(44, 460 / n);
  const left = Math.max(...rows.map((r) => r[0].length)) * 8.4 + 18;
  return wrap(Math.round(left + n * step + 12), rows.length * 46 + 6, rows.map(([label, pattern, color = '#8f78f5'], r) => {
    let i = 0;
    const y = 26 + r * 46;
    return txt(6, y + 5, label, { anchor: 'start', size: 14, fill: SOFT }) + [...pattern].map((ch) => {
      const x = left + (i + 0.5) * step;
      if (ch === '|') return `<path d="M${x - step / 2} ${y - 18}V${y + 18}" stroke="#cfc7e4" stroke-width="2"/>`;
      i++;
      return `<circle cx="${x}" cy="${y}" r="${ch === 'X' ? 13 : ch === 'x' ? 8 : 3}" fill="${ch === '.' ? '#ddd6ea' : color}"/>`;
    }).join('');
  }).join(''), rows.map((r) => `${r[0]} : ${r[1]}`).join(' ; '));
};

/** Un clavier avec des touches marquées : { 60: 'texte' } ou une liste de notes (leur nom s'écrit). */
export const keysFig = (marks, { from = 60, to = 72, flats = false, secondary = 'en' } = {}) => {
  const map = Array.isArray(marks) ? Object.fromEntries(marks.map((m) => [m, null])) : marks;
  const whites = [];
  for (let m = from; m <= to; m++) if (!isBlack(m)) whites.push(m);
  const w = Math.min(46, 620 / whites.length);
  const name = (m) => (flats ? midiToFlat : midiToNote)(m);
  const tag = (m, x, y, big) => { const n = name(m); return map[m] != null ? txt(x, y, map[m], { size: big ? 15 : 12, fill: '#fff' }) : txt(x, y - (big ? 7 : 0), noteName(n), { size: big ? 14 : 10.5, fill: '#fff' }) + (big ? txt(x, y + 7, noteSubName(n, secondary), { size: 10.5, fill: '#fff', weight: 700 }) : ''); };
  let out = whites.map((m, i) => `<rect x="${2 + i * w}" y="2" width="${w - 2}" height="116" rx="7" fill="${m in map ? STEP_COLORS[name(m).step] : '#fff'}" stroke="#cfc7e4" stroke-width="2"/>${m in map ? tag(m, 1 + (i + 0.5) * w, 100, true) : ''}`).join('');
  for (let m = from; m <= to; m++) if (isBlack(m)) {
    const x = 1 + whites.filter((q) => q < m).length * w;
    out += `<rect x="${x - w * 0.32}" y="2" width="${w * 0.64}" height="72" rx="5" fill="${m in map ? STEP_COLORS[name(m).step] : INK}" stroke="${INK}" stroke-width="1.6"/>${m in map ? tag(m, x, 60, false) : ''}`;
  }
  return wrap(Math.round(whites.length * w + 4), 122, out, `Clavier : ${Object.keys(map).map((m) => noteName(name(Number(m)))).join(', ')}`);
};

const FORM = { A: '#9d87ff', B: '#ffa069', C: '#4cc79c', D: '#f783ac', "A'": '#c6b8ff', "A''": '#dcd3ff', R: '#ffbe3d', '?': '#d5cde6' };
/** Les parties d'un morceau, en cases de couleur : formFig(['A','B','A'], { A: 'le thème' }). */
export const formFig = (parts, names = {}) => {
  const w = Math.min(92, 600 / parts.length);
  return wrap(Math.round(parts.length * w + 4), 74, parts.map((p, i) => `<rect x="${2 + i * w}" y="4" width="${w - 6}" height="64" rx="14" fill="${FORM[p] || '#c9e6ff'}"/>${txt(i * w + w / 2 - 1, names[p] ? 33 : 44, p, { size: 22 })}${names[p] ? txt(i * w + w / 2 - 1, 54, names[p], { size: 11.5 }) : ''}`).join(''), parts.join(' '));
};

/** Deux ondes : la grave tremble lentement, l'aiguë vite. */
export const waveFig = () => {
  const wave = (k, y, a) => { let d = `M150 ${y}`; for (let x = 0; x <= 320; x += 4) d += `L${150 + x} ${(y - a * Math.sin((x / 320) * 2 * Math.PI * k)).toFixed(1)}`; return d; };
  return wrap(480, 130, `${txt(8, 40, 'son grave', { anchor: 'start' })}${txt(8, 100, 'son aigu', { anchor: 'start' })}<path d="${wave(3, 35, 22)}" fill="none" stroke="#8f78f5" stroke-width="4" stroke-linejoin="round"/><path d="${wave(12, 95, 22)}" fill="none" stroke="#ff8a4c" stroke-width="4" stroke-linejoin="round"/>`, 'Un son grave vibre lentement, un son aigu vibre vite');
};

/** Tons et demi-tons d'une gamme majeure : de grandes et de petites marches. */
export const stairsFig = (steps = [2, 2, 1, 2, 2, 2, 1], names = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do']) => {
  let y = 176;
  let out = '';
  names.forEach((n, i) => {
    out += `<rect x="${6 + i * 60}" y="${y}" width="58" height="${196 - y}" rx="7" fill="${STEP_COLORS[i % 7]}" opacity=".85"/>${txt(35 + i * 60, y - 7, n, { size: 15 })}`;
    if (i < steps.length) { out += txt(35 + i * 60, 191, steps[i] === 2 ? 'ton' : '½ ton', { size: 12, fill: '#fff' }); y -= steps[i] * 13; }
  });
  return wrap(492, 200, out, 'Les marches de la gamme majeure : ton, ton, demi-ton, ton, ton, ton, demi-ton');
};

export const PERIODS = [['Préhistoire', 'il y a 40 000 ans', '#b98d62'], ['Antiquité', 'jusque vers 500', '#d9a83f'], ['Moyen Âge', '500 – 1400', '#6d9a5b'], ['Renaissance', '1400 – 1600', '#4aa9a0'], ['Baroque', '1600 – 1750', '#4b8fd6'], ['Classique', '1750 – 1820', '#8a78e8'], ['Romantique', '1820 – 1900', '#d06aa8'], ['Depuis 1900', 'et toi !', '#f0785a']];
/** La frise du temps, avec les périodes dont on parle en couleur (data-vu : à amener sous les yeux quand la figure défile). */
export const timelineFig = (active) => wrap(728, 92, `<path d="M8 64H720" stroke="#cfc7e4" stroke-width="5" stroke-linecap="round"/>${PERIODS.map(([name, when, color], i) => {
  const on = active.includes(i);
  const x = 46 + i * 91;
  return `<circle${on ? ' data-vu' : ''} cx="${x}" cy="64" r="${on ? 13 : 7}" fill="${on ? color : '#cfc7e4'}"/>${txt(x, on ? 28 : 34, name, { size: on ? 14 : 11.5, fill: on ? INK : '#9a92b3' })}${on ? txt(x, 44, when, { size: 10.5, fill: SOFT, weight: 700 }) : ''}`;
}).join('')}`, `Frise du temps : ${active.map((i) => PERIODS[i][0]).join(', ')}`);

/** La carte des humeurs : vite ou lent, majeur ou mineur. */
export const moodFig = () => {
  const box = (x, y, color, a, b) => `<rect x="${x}" y="${y}" width="196" height="76" rx="16" fill="${color}"/>${txt(x + 98, y + 35, a, { size: 17 })}${txt(x + 98, y + 57, b, { size: 12.5, fill: SOFT })}`;
  return wrap(470, 190, `${txt(30, 50, 'vite', { size: 14, fill: SOFT })}${txt(30, 134, 'lent', { size: 14, fill: SOFT })}${txt(160, 184, 'majeur', { size: 14, fill: SOFT })}${txt(364, 184, 'mineur', { size: 14, fill: SOFT })}${box(62, 4, '#ffe9a8', 'joie, fête', 'on saute')}${box(266, 4, '#ffd0c4', 'colère, course', 'on s’agite')}${box(62, 88, '#d5f3e3', 'tendresse, calme', 'on respire')}${box(266, 88, '#d3ddf8', 'tristesse, nostalgie', 'on se souvient')}`, 'Vite et majeur : la joie. Vite et mineur : la colère. Lent et majeur : la tendresse. Lent et mineur : la tristesse.');
};

/** Une corde qui vibre en entier, en deux, en trois, en quatre. */
export const stringFig = () => wrap(480, 190, [1, 2, 3, 4].map((k, r) => {
  const y = 26 + r * 45;
  let up = `M120 ${y}`; let down = `M120 ${y}`;
  for (let x = 0; x <= 340; x += 5) { const a = 15 * Math.sin((x / 340) * Math.PI * k); up += `L${120 + x} ${(y - a).toFixed(1)}`; down += `L${120 + x} ${(y + a).toFixed(1)}`; }
  const color = ['#8f78f5', '#ff8a4c', '#2fb98a', '#f2689a'][r];
  return `${txt(8, y + 5, ['entière', 'en deux', 'en trois', 'en quatre'][r], { anchor: 'start', size: 14, fill: SOFT })}<path d="${up}" fill="none" stroke="${color}" stroke-width="3"/><path d="${down}" fill="none" stroke="${color}" stroke-width="3" opacity=".4"/><circle cx="120" cy="${y}" r="4" fill="${INK}"/><circle cx="460" cy="${y}" r="4" fill="${INK}"/>`;
}).join(''), 'Une corde vibre en entier, et en même temps en deux, en trois, en quatre morceaux');

/** Des longueurs comparées, en petites cases : barsFig([['tierce mineure', 3], …], 'demi-tons'). */
export const barsFig = (rows, unit) => {
  const left = Math.max(...rows.map((r) => r[0].length)) * 8.2 + 16;
  const n = Math.max(...rows.map((r) => r[1]));
  const step = Math.min(26, 330 / n);
  return wrap(Math.round(left + n * step + 40), rows.length * 30 + 4, rows.map(([label, k], r) => `${txt(4, 21 + r * 30, label, { anchor: 'start', size: 14, fill: SOFT })}${Array.from({ length: k }, (_, i) => `<rect x="${left + i * step}" y="${5 + r * 30}" width="${step - 3}" height="22" rx="5" fill="${STEP_COLORS[r % 7]}"/>`).join('')}${txt(left + k * step + 14, 21 + r * 30, k, { size: 14 })}`).join(''), rows.map((r) => `${r[0]} : ${r[1]} ${unit}`).join(', '));
};

/** Un accord en étages : chaque note sur la précédente, avec l'écart écrit à côté. */
export const stackFig = (stacks) => {
  const step = stacks.some((s) => s[2].some((g) => g && g.length > 7)) ? 190 : 168;
  const base = 36 + (Math.max(...stacks.map((s) => s[1].length)) - 1) * 46; // le haut de la note la plus grave
  return wrap(stacks.length * step + 14, base + 60, stacks.map(([title, notes, gaps], k) => {
    const x = 38 + k * step;
    return notes.map((n, i) => {
      const y = base - 32 - i * 46 + 4;
      return `<rect x="${x}" y="${y}" width="62" height="32" rx="10" fill="${STEP_COLORS[[0, 2, 4, 6][i]]}"/>${txt(x + 31, y + 22, n, { size: 15, fill: '#fff' })}${gaps[i] ? `<path d="M${x + 70} ${y + 14}V${y - 28}" stroke="#cfc7e4" stroke-width="3" stroke-linecap="round"/>${txt(x + 78, y - 2, gaps[i], { anchor: 'start', size: 12.5, fill: SOFT })}` : ''}`;
    }).join('') + txt(x + 31, base + 28, title, { size: 15 });
  }).join(''), stacks.map((s) => `${s[0]} : ${s[1].join(', ')}`).join(' ; '));
};
