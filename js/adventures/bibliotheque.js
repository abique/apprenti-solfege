// Aventure « La bibliothèque enchantée » : le Grand Livre de la musique a perdu toutes ses notes.
// Personnages, dessins et mélodies sont inventés pour l'appli, sauf l'hymne « Ut queant laxis » (Moyen Âge, domaine public),
// d'où viennent les noms Ut, Ré, Mi, Fa, Sol, La. Les sources de chaque fait sont dans docs/aventures/bibliotheque.md.
import { orbitNotes } from './kits/bibliotheque.js';
import { tune, modeTune, hits, join, loop, swell } from './score.js';

// ---------- Petits dessins ----------
const BINDINGS = ['#b9536a', '#d9a24a', '#5f9a7a', '#5479b8', '#8566b8', '#c9764e', '#4b8d9c', '#a98a5c', '#c98aa6'];
/** Une rangée de livres posés sur une planche : largeurs, hauteurs et couleurs variées, toujours les mêmes à chaque dessin. */
const row = (x, y, w, hh, seed) => {
  let k = 0;
  let i = seed * 131;
  let out = '';
  for (let at = x + 3; at < x + w - 6;) {
    k = Math.imul(i++ * 7 + 1, 2654435761) >>> 9;
    const bw = Math.min(6 + (k % 6), x + w - 3 - at);
    const bh = Math.round(hh * (0.66 + (k % 8) / 26));
    if (k % 9 === 0) { at += bw; continue; } // un trou : un livre a été emprunté
    const lean = k % 11 === 0 ? ` transform="rotate(9 ${at} ${y})"` : '';
    out += `<g${lean}><rect x="${at}" y="${y - bh}" width="${bw}" height="${bh}" rx="1.5" fill="${BINDINGS[k % BINDINGS.length]}"/><path d="M${at} ${y - bh + 5}h${bw}M${at} ${y - 6}h${bw}" stroke="#fff3d0" stroke-width="1.2" opacity=".65"/></g>`;
    at += bw + (lean ? 5 : 1);
  }
  return out;
};
/** Une bibliothèque : `x, y` = en bas à gauche. */
const shelf = (x, y, w, rows, hh = 30, seed = 1, wood = '#a06c42') => {
  const total = rows * (hh + 6) + 6;
  return `<g><rect x="${x - 5}" y="${y - total - 4}" width="${w + 10}" height="${total + 4}" rx="4" fill="${wood}"/><rect x="${x}" y="${y - total + 1}" width="${w}" height="${total - 6}" fill="#6a4630"/>`
    + Array.from({ length: rows }, (_, i) => row(x, y - 6 - i * (hh + 6), w, hh, seed + i) + `<rect x="${x - 2}" y="${y - 6 - i * (hh + 6)}" width="${w + 4}" height="5" fill="${wood}"/>`).join('') + '</g>';
};
const lamp = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle class="map-after" cy="-15" r="26" fill="#ffe08a" opacity=".45"/><path d="M-7 0H7L5 -5H-5Z" fill="#a87400"/><path d="M0 -5V-12" stroke="#a87400" stroke-width="3"/><path d="M-9 -11L-5 -24H5L9 -11Z" fill="#ffd25e" stroke="#c98b1c" stroke-width="1.5" stroke-linejoin="round"/></g>`;
const candle = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-34" r="19" fill="#ffe08a" opacity=".4"/><path d="M-11 0H11L8 -5H-8Z" fill="#c98b1c"/><path d="M-5 -5V-25Q0 -28 5 -25V-5Z" fill="#fff6e0" stroke="#d9c4a0" stroke-width="1.4"/><path d="M0 -27Q-7 -34 0 -45Q7 -34 0 -27Z" fill="#ffb02e"/><path d="M0 -28Q-3 -32 0 -38Q3 -32 0 -28Z" fill="#fff3b0"/></g>`;
const ladder = (x, top, bottom, w = 20) => `<g stroke="#8a5a34" stroke-width="4" stroke-linecap="round"><path d="M${x - w / 2} ${bottom}V${top}M${x + w / 2} ${bottom}V${top}"/><path d="${Array.from({ length: Math.floor((bottom - top - 8) / 12) }, (_, i) => `M${x - w / 2} ${bottom - 10 - i * 12}h${w}`).join('')}" stroke-width="3"/></g>`;
const stars = (pts, c = '#fff6cf') => pts.map(([x, y, r = 1.8]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const eighth = (x, y, s = 1, c = '#3b3355') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="5" ry="3.8" transform="rotate(-20)" fill="${c}"/><path d="M4.3 -1V-19Q6 -13 12 -9" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/></g>`;
const pair = (x, y, s = 1, c = '#3b3355') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="5" ry="3.8" transform="rotate(-20)" fill="${c}"/><ellipse cx="16" cy="-3" rx="5" ry="3.8" transform="rotate(-20 16 -3)" fill="${c}"/><path d="M4.3 -1V-19L20.3 -23V-4" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/><path d="M4.3 -17L20.3 -21" stroke="${c}" stroke-width="4.5"/></g>`;
/** Le Grand Livre, ouvert sur son lutrin. `written` : les pages ont retrouvé leur musique. */
const pages = (written) => `<path d="M0 -4Q-22 -20 -52 -13V28Q-22 21 0 36Q22 21 52 28V-13Q22 -20 0 -4Z" fill="#fffaf0" stroke="#d9c4a0" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -4V36" stroke="#cdb48a" stroke-width="2"/>`
  + `<g fill="none" stroke="#cbb98f" stroke-width="1"><path d="M-46 -5Q-24 -11 -5 1M-46 1Q-24 -5 -5 7M-46 11Q-24 5 -5 17M-46 17Q-24 11 -5 23M46 -5Q24 -11 5 1M46 1Q24 -5 5 7M46 11Q24 5 5 17M46 17Q24 11 5 23"/></g>`
  + (written ? eighth(-38, 0, 0.55, '#a6485f') + pair(-24, 0, 0.5, '#5479b8') + eighth(-34, 17, 0.55, '#d9862e') + eighth(-15, 16, 0.5, '#5f9a7a') + eighth(18, -1, 0.5, '#5f9a7a') + pair(28, 1, 0.5, '#5479b8') + eighth(15, 17, 0.5, '#d9862e') + eighth(37, 15, 0.55, '#a6485f') : '');
const lectern = (x, y, s, book) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 0H26L16 -9H-16Z" fill="#8a5a34"/><path d="M-6 -8L-4 -48H4L6 -8Z" fill="#a06c42"/><path d="M-60 -52Q-30 -58 0 -42Q30 -58 60 -52V-46Q30 -50 0 -34Q-30 -50 -60 -46Z" fill="#a6485f" stroke="#7a2f45" stroke-width="1.5"/><g transform="translate(0 -84)">${book}</g></g>`;

const svg = (inner) => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
/** Une salle : mur, lambris, plancher. */
const hall = (wall, floor, props, band = '#000') => svg(`<rect width="680" height="240" fill="${wall}"/><path d="M0 24H680M0 30H680" stroke="${band}" stroke-width="2" opacity=".12"/><rect y="188" width="680" height="52" fill="${floor}"/><path d="M0 188H680" stroke="#000" stroke-width="3" opacity=".16"/><path d="M0 206H680M0 224H680M90 188V206M260 188V206M430 188V206M600 188V206M170 206V224M340 206V224M510 206V224" stroke="#000" stroke-width="1.5" opacity=".1"/>${props}`);

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
/** Un tracé et son reflet, de l'autre côté du corps. */
const both = (d, attrs) => `<path d="${d}" ${attrs}/><path d="${d}" ${attrs} transform="matrix(-1 0 0 1 120 0)"/>`;

const quatrain = {
  name: 'Quatrain', body: '#b8b0c6',
  back: '<path d="M88 100Q124 110 119 84Q115 66 123 56" fill="none" stroke="#a8607a" stroke-width="7.5" stroke-linecap="round"/><path d="M88 100Q124 110 119 84Q115 66 123 56" fill="none" stroke="#f2a9bd" stroke-width="4.5" stroke-linecap="round"/>'
    + '<g stroke="#726c80" stroke-width="2.4"><circle cx="24" cy="34" r="20" fill="#b8b0c6"/><circle cx="96" cy="34" r="20" fill="#b8b0c6"/></g><circle cx="24" cy="35" r="13" fill="#f6bccb"/><circle cx="96" cy="35" r="13" fill="#f6bccb"/>',
  extra: '<ellipse cx="60" cy="84" rx="19" ry="12.5" fill="#e9e4ee"/>',
  whiskers: true,
  front: '<path d="M55.5 87.5H64.5V94Q62.3 96 60 94.3Q57.7 96 55.5 94Z" fill="#fff" stroke="#726c80" stroke-width="1.3" stroke-linejoin="round"/><path d="M60 88V94" stroke="#726c80" stroke-width="1.1"/><ellipse cx="60" cy="77" rx="5.5" ry="4.2" fill="#ef8aa5" stroke="#a8607a" stroke-width="1.4"/>'
    + '<path d="M60 105Q43 93 38 100Q36 112 44 114Q52 113 60 105ZM60 105Q77 93 82 100Q84 112 76 114Q68 113 60 105Z" fill="#d9455f" stroke="#8f2740" stroke-width="1.8" stroke-linejoin="round"/><circle cx="60" cy="105" r="4.8" fill="#ef6d83" stroke="#8f2740" stroke-width="1.8"/>'
    + '<path d="M86 50Q92 24 112 4Q118 22 106 38Q98 48 86 50Z" fill="#fffaf0" stroke="#8d86a0" stroke-width="1.8" stroke-linejoin="round"/><path d="M80 58Q94 34 110 8M98 30L95 24M104 21L112 20M94 37L102 37" fill="none" stroke="#8d86a0" stroke-width="1.7" stroke-linecap="round"/>',
};
const SPIKES = (() => {
  let d = '';
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI * (0.86 + (i / 24) * 1.28);
    const r = i % 2 ? 63 : 49;
    d += `${i ? 'L' : 'M'}${(60 + Math.cos(a) * r * 0.98).toFixed(1)} ${(68 + Math.sin(a) * r).toFixed(1)}`;
  }
  return `${d}Z`;
})();
const eprouvette = {
  name: 'Éprouvette', body: '#f8e6cd', inner: '#f0c9ae',
  back: `<path d="${SPIKES}" fill="#8f684c" stroke="#5e4230" stroke-width="2.2" stroke-linejoin="round"/>`,
  extra: '<path d="M16 72C17 46 34 29 60 29C86 29 103 46 104 72L94 57L87 65L78 52L69 60L60 50L51 60L42 52L33 65L26 57Z" fill="#8f684c" stroke="#5e4230" stroke-width="1.8" stroke-linejoin="round"/>'
    + '<path d="M18 92Q38 101 60 99Q82 101 102 92Q101 107 78 109H42Q19 107 18 92Z" fill="#fff" stroke="#c9d3de" stroke-width="1.8" stroke-linejoin="round"/><path d="M60 99V109M46 99L56 108M74 99L64 108" fill="none" stroke="#c9d3de" stroke-width="1.8"/>',
  front: '<ellipse cx="60" cy="78" rx="5.2" ry="4.3" fill="#4a3a38"/><ellipse cx="58.4" cy="76.7" rx="1.5" ry="1" fill="#fff" opacity=".7"/>'
    + '<path d="M22 47Q60 26 98 47" fill="none" stroke="#4b5a6e" stroke-width="5" stroke-linecap="round"/><g fill="#a5e3e0" stroke="#4b5a6e" stroke-width="3"><circle cx="45" cy="38" r="10.5"/><circle cx="75" cy="38" r="10.5"/></g><path d="M39 37Q41 31 47 31M69 37Q71 31 77 31" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'
    + '<g transform="translate(101 82) rotate(14)"><path d="M-6 -22V14Q-6 20 0 20T6 14V-22Z" fill="#eefaff" stroke="#7fa3b8" stroke-width="1.8"/><path d="M-5 -4H5V14Q5 19 0 19T-5 14Z" fill="#8f7be0"/><path d="M-8 -22H8" stroke="#7fa3b8" stroke-width="3" stroke-linecap="round"/><circle cx="-1" cy="4" r="1.7" fill="#fff" opacity=".8"/><circle cx="2" cy="11" r="1.3" fill="#fff" opacity=".8"/><circle cx="1" cy="-10" r="2" fill="#c9bdf5"/></g><ellipse cx="96" cy="92" rx="7" ry="5.5" fill="#f8e6cd" stroke="#99876f" stroke-width="1.8"/>',
};
const arm = (d, w = 9) => `<path d="${d}" fill="none" stroke="#a8514f" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ff9f93" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const brush = (x, y, a, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 12V-12" stroke="#c98a3a" stroke-width="4" stroke-linecap="round"/><path d="M-3 -11H3V-17H-3Z" fill="#c9d0da" stroke="#8b95a5" stroke-width="1"/><path d="M-4 -17Q-5 -25 0 -31Q5 -25 4 -17Z" fill="${c}"/></g>`;
const HEAD = 'M17 84C6 40 30 8 60 8C90 8 114 40 103 84Z';
const aquarelle = {
  name: 'Aquarelle', body: '#ff9f93',
  back: `${brush(8, 42, -12, '#4f9be0')}${brush(113, 42, 14, '#f0b429')}${arm('M30 92Q2 92 4 70Q5 60 10 50')}${arm('M90 92Q118 92 116 70Q115 60 111 50')}${arm('M34 100Q10 116 3 102Q0 94 7 91')}${arm('M86 100Q110 116 117 102Q120 94 113 91')}<path d="${HEAD}" fill="#ff9f93" stroke="#9e635b" stroke-width="2.4"/>`,
  extra: `<path d="M19 86C9 42 32 10.5 60 10.5C88 10.5 111 42 101 86Z" fill="#ff9f93"/><ellipse cx="38" cy="32" rx="11" ry="6.5" transform="rotate(-38 38 32)" fill="#fff" opacity=".5"/><g opacity=".85"><circle cx="74" cy="26" r="6" fill="#e07a78"/><circle cx="86" cy="38" r="4" fill="#e07a78"/><circle cx="62" cy="18" r="3" fill="#e07a78"/></g>`,
  front: `${arm('M50 100Q50 117 36 116Q26 115 28 107')}${arm('M70 100Q70 117 84 116Q94 115 92 107')}${arm('M58 101Q58 112 52 116', 7)}${arm('M63 101Q63 112 69 116', 7)}<path d="M20 92Q60 104 100 92" fill="none" stroke="#ff9f93" stroke-width="13" stroke-linecap="round"/><g fill="#ffe0da"><circle cx="38" cy="113" r="2"/><circle cx="46" cy="110" r="2"/><circle cx="82" cy="113" r="2"/><circle cx="74" cy="110" r="2"/><circle cx="5" cy="78" r="2"/><circle cx="115" cy="78" r="2"/><circle cx="10" cy="106" r="2"/><circle cx="110" cy="106" r="2"/></g><path d="M86 60q5 -4 9 0q4 5 -1 8q-7 2 -9 -3q-1 -3 1 -5Z" fill="#6fbf73"/><path d="M27 58q4 -3 7 1q2 5 -3 6q-6 -1 -4 -7Z" fill="#4f9be0"/>`,
};
const WING = 'M42 78Q20 84 2 68Q-6 58 0 46Q-6 34 -3 20Q-3 12 6 13Q32 18 48 44Z';
const HINDWING = 'M42 80Q18 74 4 86Q-4 96 6 104Q8 114 22 112Q38 108 48 92Z';
const FEELER = 'M51 36Q32 30 27 3Q27 -1 31 1Q50 10 56 32Z';
const falene = {
  name: 'Falène', body: '#f3e6cd',
  back: both(HINDWING, 'fill="#c58fa5" stroke="#5a3a56" stroke-width="2.2" stroke-linejoin="round"') + both('M9 97Q22 92 36 96', 'fill="none" stroke="#f6dcae" stroke-width="3" stroke-linecap="round"')
    + both(WING, 'fill="#8d6285" stroke="#5a3a56" stroke-width="2.2" stroke-linejoin="round"') + both('M3 21Q24 24 40 48', 'fill="none" stroke="#f6dcae" stroke-width="3" stroke-linecap="round"') + both('M5 63Q14 72 26 73', 'fill="none" stroke="#f6dcae" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 5"')
    + [14, 106].map((x) => `<circle cx="${x}" cy="48" r="12.5" fill="#f6dcae"/><circle cx="${x}" cy="48" r="9" fill="#e8884a"/><circle cx="${x}" cy="48" r="5.8" fill="#3b2b45"/><circle cx="${x - 2}" cy="46" r="2" fill="#fff"/>`).join('')
    + both(FEELER, 'fill="#e3b06c" stroke="#7a5236" stroke-width="2" stroke-linejoin="round"') + both('M54 35Q42 22 30 3M46 24L35 27M41 17L30 19M36 11L28 11M47 25L49 17M42 18L43 10M36 10L37 5', 'fill="none" stroke="#7a5236" stroke-width="1.6" stroke-linecap="round"'),
  extra: '<path d="M18 91q5 9 12 4q5 9 13 4q7 8 17 3q10 5 17 -3q8 5 13 -4q7 5 12 -4Q99 108 60 109Q21 108 18 91Z" fill="#fffaf0" stroke="#d3c09a" stroke-width="1.8" stroke-linejoin="round"/>',
  front: '<g transform="translate(97 92) rotate(12)"><path d="M0 4V27" stroke="#a87400" stroke-width="3.6" stroke-linecap="round"/><path d="M-19 -9Q-10 -15 0 -9Q10 -15 19 -9Q20 3 9 5Q3 5 0 0Q-3 5 -9 5Q-20 3 -19 -9Z" fill="#5f9a7a" stroke="#37614b" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="-9" cy="-4" rx="4.2" ry="2.9" fill="#fffaf0"/><ellipse cx="9" cy="-4" rx="4.2" ry="2.9" fill="#fffaf0"/><path d="M0 6Q-5 3 -8 8Q-12 12 -15 7M0 6Q5 3 8 8Q12 12 15 7" fill="none" stroke="#3b3355" stroke-width="3" stroke-linecap="round"/></g>',
};
const lunette = {
  name: 'Lunette', body: '#756c98',
  back: '<path d="M46 33Q44 18 52 14Q53 22 58 26Q58 14 67 11Q65 22 72 32Z" fill="#756c98" stroke="#48435e" stroke-width="2" stroke-linejoin="round"/>',
  extra: '<ellipse cx="60" cy="96" rx="27" ry="12" fill="#a49cc4"/><circle cx="43" cy="68" r="14.5" fill="#fff"/><circle cx="77" cy="68" r="14.5" fill="#fff"/><circle cx="43" cy="68" r="14.5" fill="#cfeaf5" opacity=".6"/><circle cx="77" cy="68" r="14.5" fill="#cfeaf5" opacity=".6"/>',
  front: '<g fill="none" stroke="#f0a53c" stroke-width="4.2"><circle cx="43" cy="68" r="14.5"/><circle cx="77" cy="68" r="14.5"/><path d="M56 64Q60 60 64 64M28.5 66L18 62M91.5 66L102 62" stroke-linecap="round"/></g><path d="M33 62Q35 57 40 56M67 62Q69 57 74 56" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'
    + '<ellipse cx="60" cy="82" rx="10.5" ry="7.5" fill="#ff9fb4" stroke="#b85d78" stroke-width="2"/><ellipse cx="56.5" cy="79.5" rx="2.8" ry="1.6" fill="#fff" opacity=".7"/><path d="M57 83.5v1M63 83.5v1" stroke="#b85d78" stroke-width="2.2" stroke-linecap="round"/>'
    + both('M8 104Q2 92 12 88Q26 86 30 98Q29 108 18 109Z', 'fill="#ffb3c3" stroke="#b85d78" stroke-width="2" stroke-linejoin="round"') + both('M7 104l-5 5M13 108l-3 6M20 109v6M26 106l4 5', 'fill="none" stroke="#b85d78" stroke-width="5.6" stroke-linecap="round"') + both('M7 104l-5 5M13 108l-3 6M20 109v6M26 106l4 5', 'fill="none" stroke="#fff6ea" stroke-width="2.6" stroke-linecap="round"')
    + '<g transform="translate(98 40) rotate(-38)"><path d="M-16 -5H4V5H-16Z" fill="#c98b1c" stroke="#7d5410" stroke-width="1.6"/><path d="M4 -7H20V7H4Z" fill="#f0c14b" stroke="#7d5410" stroke-width="1.6"/><path d="M20 -9H25V9H20Z" fill="#c98b1c" stroke="#7d5410" stroke-width="1.6"/></g>',
};
const opus = {
  name: 'Opus', body: '#fff8e8', wears: 'chapeauErudit',
  back: '<path d="M4 26Q32 18 60 30Q88 18 116 26V113Q88 106 60 116Q32 106 4 113Z" fill="#a6485f" stroke="#6b2438" stroke-width="2.4" stroke-linejoin="round"/>',
  extra: '<path d="M60 36Q36 21 9 30V107Q36 99 60 111Q84 99 111 107V30Q84 21 60 36Z" fill="#fff8e8" stroke="#cdb48a" stroke-width="1.8" stroke-linejoin="round"/><path d="M60 36V74M60 94V111" stroke="#dcc7a0" stroke-width="2.2"/>'
    + '<g fill="none" stroke="#c4b18a" stroke-width="1.2"><path d="M16 92Q36 87 54 95M16 95.5Q36 90.5 54 98.5M16 99Q36 94 54 102M104 92Q84 87 66 95M104 95.5Q84 90.5 66 98.5M104 99Q84 94 66 102"/></g>',
  front: '<path d="M34 57Q42 51 51 56M69 56Q78 51 86 57" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/><path d="M34 57Q42 51 51 56M69 56Q78 51 86 57" fill="none" stroke="#bfae92" stroke-width="3.6" stroke-linecap="round"/><g fill="#f0c14b" stroke="#a87400" stroke-width="1.6" stroke-linejoin="round"><path d="M4 100V113Q11 111 18 110Z"/><path d="M116 100V113Q109 111 102 110Z"/></g><path d="M78 104V121L84 116L90 121V103Z" fill="#5f9a7a" stroke="#37614b" stroke-width="1.6" stroke-linejoin="round"/>',
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const ICON = {
  plume: icon('<path d="M22 40Q24 14 54 4Q60 26 42 38Q34 43 22 40Z" fill="#fffaf0" stroke="#8d86a0" stroke-width="2.2" stroke-linejoin="round"/><path d="M50 9Q30 22 16 52" fill="none" stroke="#8d86a0" stroke-width="2.4" stroke-linecap="round"/><path d="M30 31L25 24M37 23L34 15M34 34L45 33M41 26L53 22" stroke="#c4bdd6" stroke-width="2" stroke-linecap="round"/><path d="M16 52L13.5 58" stroke="#3b3355" stroke-width="3.6" stroke-linecap="round"/><path d="M20 58q5 -6 10 0t10 0t10 0" fill="none" stroke="#a6485f" stroke-width="3" stroke-linecap="round"/>'),
  verres: icon([[11, '#5fc4a8', 21], [32, '#5cbdf0', 29], [53, '#a78ae8', 35]].map(([x, c, top]) => `<path d="M${x} 42V55M${x - 6} 56H${x + 6}" stroke="#7fa3b8" stroke-width="2.6" stroke-linecap="round"/><path d="M${x - 8.6} ${top}Q${x - 8.6} 42 ${x} 42T${x + 8.6} ${top}Z" fill="${c}"/><path d="M${x - 7.5} 16H${x + 7.5}Q${x + 11} 42 ${x} 42Q${x - 11} 42 ${x - 7.5} 16Z" fill="none" stroke="#7fa3b8" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x - 4.6} 21Q${x - 5.6} 29 ${x - 4} 34" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>`).join('') + '<path d="M6 9q2.5 -4 5 0t5 0M27 9q2.5 -4 5 0t5 0M48 9q2.5 -4 5 0t5 0" fill="none" stroke="#8f7be0" stroke-width="2.4" stroke-linecap="round"/>'),
  celesta: icon('<path d="M9 14Q9 9 14 9H50Q55 9 55 14V56H49V50H15V56H9Z" fill="#b5784a" stroke="#6e4324" stroke-width="2.2" stroke-linejoin="round"/><path d="M15 15H49V29H15Z" fill="#8a5a34"/><g stroke="#fff" stroke-width=".8"><path d="M18 18H21V27H18Z" fill="#ff6b6b"/><path d="M23.5 18.5H26.5V26.5H23.5Z" fill="#ff9f43"/><path d="M29 19H32V26H29Z" fill="#f7c531"/><path d="M34.5 19.5H37.5V25.5H34.5Z" fill="#51cf66"/><path d="M40 20H43V25H40Z" fill="#4dabf7"/><path d="M45 20.5H47.5V24.5H45Z" fill="#9775fa"/></g><path d="M6 33H58V42H6Z" fill="#fffaf0" stroke="#6e4324" stroke-width="2.2" stroke-linejoin="round"/><path d="M13.4 34V42M20.8 34V42M28.2 34V42M35.6 34V42M43 34V42M50.4 34V42" stroke="#6e4324" stroke-width="1.2"/><path d="M11.6 33H15.2V38H11.6ZM19 33H22.6V38H19ZM33.8 33H37.4V38H33.8ZM41.2 33H44.8V38H41.2ZM48.6 33H52.2V38H48.6Z" fill="#3b3355"/>'),
  masque: icon('<path d="M53 30V60" stroke="#a87400" stroke-width="4.5" stroke-linecap="round"/><path d="M5 18Q18 8 32 17Q46 8 59 18Q61 38 44 41Q36 41 32 33Q28 41 20 41Q3 38 5 18Z" fill="#5f9a7a" stroke="#37614b" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 20Q18 13 31 20.5M56 20Q46 13 33 20.5" fill="none" stroke="#f0c14b" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="19" cy="28" rx="7" ry="4.6" fill="#fffaf0" stroke="#37614b" stroke-width="1.5"/><ellipse cx="45" cy="28" rx="7" ry="4.6" fill="#fffaf0" stroke="#37614b" stroke-width="1.5"/><path d="M32 45Q25 40 20 47Q15 53 9 46M32 45Q39 40 44 47Q49 53 55 46" fill="none" stroke="#3b3355" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="12" r="5" fill="#e8884a" stroke="#a8541c" stroke-width="1.6"/>'),
  boite: icon('<path d="M7 34H57V57H7Z" fill="#8566b8" stroke="#4f3880" stroke-width="2.2" stroke-linejoin="round"/><path d="M7 34L12 26H52L57 34Z" fill="#a78ad6" stroke="#4f3880" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 40H50V51H14Z" fill="#fffaf0"/><rect x="16" y="42.5" width="20" height="6" rx="2.5" fill="#f0c14b" stroke="#a87400" stroke-width="1.2"/><g fill="#a87400"><circle cx="20" cy="44.5" r=".9"/><circle cx="25" cy="46.5" r=".9"/><circle cx="29" cy="44.5" r=".9"/><circle cx="33" cy="46.5" r=".9"/></g><path d="M37 43.5H48M37 45.5H47M37 47.5H48" stroke="#7b8598" stroke-width="1.3"/><path d="M57 45H61V39" fill="none" stroke="#a87400" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="61" cy="37.5" r="2.6" fill="#f0c14b" stroke="#a87400" stroke-width="1.2"/><path d="M32 27V20" stroke="#a87400" stroke-width="2.6"/><circle cx="32" cy="12.5" r="8" fill="#e8884a" stroke="#a8541c" stroke-width="1.8"/><ellipse cx="32" cy="12.5" rx="15" ry="4" transform="rotate(-14 32 12.5)" fill="none" stroke="#f0cf9a" stroke-width="2.6"/><path d="M24.2 11Q28 6 32 4.5Q38 6 39.8 10.5" fill="#e8884a"/><circle cx="51" cy="17" r="3.5" fill="#5cbdf0" stroke="#2f7fb0" stroke-width="1.3"/><circle cx="12" cy="13" r="2.6" fill="#ffd84d" stroke="#a87400" stroke-width="1.1"/>'),
  chapeau: icon('<path d="M13 42Q17 16 34 9Q46 4 56 11Q61 16 55 19Q48 13 42 16Q48 26 51 42Q32 32 13 42Z" fill="#6b4a9c" stroke="#432c69" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 26L32 18L37 28L45 26" fill="none" stroke="#f6dfa0" stroke-width="1.3"/><g fill="#fff3c4"><circle cx="24" cy="26" r="2.2"/><circle cx="32" cy="18" r="1.8"/><circle cx="37" cy="28" r="2.6"/><circle cx="45" cy="26" r="2"/></g><path d="M13 39Q32 28 51 39L53 46Q32 34 11 46Z" fill="#f0c14b" stroke="#a87400" stroke-width="1.6"/><path d="M3 50Q32 26 61 50Q62 59 53 56Q32 40 11 56Q2 59 3 50Z" fill="#7d5ab0" stroke="#432c69" stroke-width="2.2" stroke-linejoin="round"/><path d="M56 18V24" stroke="#a87400" stroke-width="1.8"/><path d="M56 23l2.2 4.6 5 .7-3.6 3.5 .8 5-4.4-2.3-4.4 2.3 .8-5-3.6-3.5 5-.7Z" fill="#ffd84d" stroke="#a87400" stroke-width="1.4" stroke-linejoin="round"/>'),
};

// ---------- Musique (mélodies composées pour l'appli) ----------
const DO = 60;
const COLORS = { plume: '#b5607a', verre: '#3f9fb0', celesta: '#dd6f86', masque: '#5a9a6e', boite: '#6a6bd0', chapeau: '#a6485f' };
const oneOf = (a) => a[Math.floor(Math.random() * a.length)];
const rest = (beats) => Object.assign([], { beats });
const up = (notes, n = 12) => Object.assign(notes.map((x) => ({ ...x, midi: x.midi + n })), { beats: notes.beats });

/** Les rimes : une fin commune, et des débuts tous différents. Le premier début est le même partout : c'est le piège. */
const RIMES = [
  { id: 'lune', color: '#e0a02e', end: 'E4 D4 C4:2', starts: ['C5 B4 A4 G4', 'C4 E4 G4 F4', 'G4:2 A4 F4', 'F4 A4 G4:2', 'A4:2 G4 F4'] },
  { id: 'etoile', color: '#5479b8', end: 'A4 B4 C5:2', starts: ['C5 B4 A4 G4', 'C4 D4 E4 G4', 'E4:2 F4 G4', 'G4 E4 F4 G4', 'F4:2 E4 G4'] },
  { id: 'mousse', color: '#5f9a7a', end: 'F4 A4 G4:2', starts: ['C5 B4 A4 G4', 'C4:2 D4 E4', 'E4 D4 E4:2', 'G4 F4 E4 D4', 'C4 E4 D4 E4'] },
  { id: 'encre', color: '#8566b8', end: 'B4 G4 D4:2', starts: ['C5 B4 A4 G4', 'E4 G4 A4:2', 'C5:2 A4 C5', 'G4 A4 C5:2', 'E4 F4 G4 A4'] },
];
const verse = (rime, i) => join(tune(RIMES[rime].starts[i]), tune(RIMES[rime].end));
const poem = (...lines) => ({ pulse: 0.25, parts: [{ instrument: 'clavecin', notes: join(...lines), vel: 0.8 }] });
/** La basse suit la rime : chaque fin de vers a ses deux accords à elle. */
const BASS = { 60: 'C3:2 G3:2 G3:2 C3:2', 72: 'C3:2 G3:2 F3 G3 C4:2', 67: 'C3:2 G3:2 F3:2 E3:2', 62: 'C3:2 E3:2 G3:2 B3:2' };
/** Le poème lu en entier : le clavecin, la harpe pour la basse et la plume qui gratte. */
const recite = (lines) => ({
  pulse: 0.25,
  parts: [
    { instrument: 'clavecin', notes: join(...lines, rest(4)), vel: 0.8 },
    { instrument: 'harpe', notes: join(...lines.map((l) => tune(BASS[l.at(-1).midi])), tune('C3:4')), vel: 0.45 },
    { instrument: 'plume', notes: loop(hits('X--xX-x-'), lines.length * 8), vel: 0.4 },
  ],
});
const UT_QUEANT = tune('C4 D4 F4 D4 E4 D4:2 | D4 D4 C4 D4 E4 E4:2 | E4 F4 G4 E4 D4 E4 C4 D4:2 | F4 G4 A4 G4 F4 D4 D4:2 | G4 A4 G4 F4 E4 F4 G4 D4:2 | A4 G4 A4 F4 G4 A4 A4:2 | G4 F4 E4 D4 C4 E4 D4:3');

/** La corde d'Éprouvette : ce qu'on garde de sa longueur, et de combien le son monte (en demi-tons). */
const STRING = { moitie: 12, tiers: 7, quarts: 5, cinq: 4 };
const onString = (base, id, together = true) => {
  const top = base + STRING[id];
  const notes = [{ midi: base, at: 0, len: 3 }, { midi: top, at: 3, len: 3 }, ...(together ? [{ midi: base, at: 6, len: 5 }, { midi: top, at: 6, len: 5 }] : [])];
  return { pulse: 0.3, parts: [{ instrument: 'harpe', notes: Object.assign(notes, { beats: together ? 10 : 6 }), vel: 0.85 }] };
};
/** Pour la découverte : on alterne deux fois, puis on entend les deux ensemble. */
const twoStrings = (id) => {
  const top = DO + STRING[id];
  const notes = [DO, top, DO, top].map((midi, i) => ({ midi, at: i * 3, len: 3 }));
  return { pulse: 0.3, parts: [{ instrument: 'harpe', notes: Object.assign([...notes, { midi: DO, at: 12, len: 6 }, { midi: top, at: 12, len: 6 }], { beats: 18 }), vel: 0.85 }] };
};
const GLASS_WALTZ = tune('E5:4 G5:2 | D5:4 B4:2 | C5:2 E5:2 A5:2 | G5:4 D5:2 | E5:4 C5:2 | F5:2 E5:2 D5:2 | D5:2 C5:2 B4:2 | C5:6');
const GLASS_BASS = tune('C3:2 G3:2 E4:2 | G3:2 B3:2 D4:2 | A3:2 C4:2 E4:2 | G3:2 B3:2 D4:2 | C3:2 G3:2 E4:2 | D3:2 A3:2 F4:2 | G3:2 D4:2 F4:2 | C3:2 G3:2 C4:2');

const FLOAT_AIR = tune('E5:3 D5 C5 A#4:3 | G#4 A#4 C5 D5 E5:4 | F#5:2 E5 D5 C5:4 | A#4:2 G#4:2 F#4:4 | C5:8');
const FLOAT_ARP = tune('C3 G#3 C4 E4 G#4 E4 C4 G#3 | C3 G#3 C4 E4 G#4 E4 C4 G#3 | D3 A#3 D4 F#4 A#4 F#4 D4 A#3 | D3 A#3 D4 F#4 A#4 F#4 D4 A#3 | C3 G#3 D4 F#4 G#4:4');

/** Les personnages des légendes et leur thème, en degrés : on peut ainsi le passer en mineur. */
const THEMES = {
  licorne: { notes: '5 5 8:2 5 5 8:2 | 10 9 8 9 8:4', tonic: 60, instrument: 'flute', vel: 0.7 },
  geant: { notes: '8:4 5:4 | 4:2 3:2 1:4', tonic: 48, instrument: 'trompette', vel: 0.6 },
  phenix: { notes: '1:3 2 3:3 4 | 5 6 7 8 10:4', tonic: 60, instrument: 'celesta', vel: 0.8 },
  sirene: { notes: '3:2 4 3 5:2 4 3 | 2:2 3 2 5:4', tonic: 60, instrument: 'verre', vel: 0.8 },
};
const NAMES = { licorne: ['🦄', 'La licorne', '#d98ab5'], geant: ['⛰️', 'Le géant', '#8a93a8'], phenix: ['🔥', 'Le phénix', '#e8884a'], sirene: ['🌊', 'La sirène', '#4fa3c9'] };
const castOf = (level) => ['licorne', 'geant', 'phenix', 'sirene'].slice(0, level > 1 ? 4 : 3);
/** Le thème d'un personnage ; `look` : son déguisement. */
const theme = (id, { minor = false, slow = false, shift = 0, instrument = THEMES[id].instrument } = {}) => ({
  pulse: slow ? 0.36 : 0.21,
  parts: [{ instrument, notes: modeTune(minor ? 'biblioMineur' : 'do', THEMES[id].tonic + shift, THEMES[id].notes), vel: instrument === THEMES[id].instrument ? THEMES[id].vel : 0.85 }],
});
const twice = (score) => ({ ...score, parts: score.parts.map((p) => ({ ...p, notes: loop(p.notes, p.notes.beats * 2) })) });
const DRESSING = ['clavecin', 'harpe', 'luth', 'boite', 'roseau'];
/** Un déguisement au hasard : d'abord un autre instrument, puis un vrai changement, puis deux à la fois. */
function disguise(id, level) {
  const look = { instrument: oneOf(DRESSING) };
  const far = id === 'geant' ? 12 : oneOf([-12, 12]);
  const tricks = [{ minor: true }, { slow: true }, { shift: far }].sort(() => Math.random() - 0.5);
  return Object.assign(look, ...tricks.slice(0, level));
}
const part = (id, before, after, instrument = THEMES[id].instrument, shift = 0) => ({ instrument, notes: join(rest(before), modeTune('do', THEMES[id].tonic + shift, THEMES[id].notes), rest(after)), vel: THEMES[id].vel });
const LEGEND_TALE = {
  pulse: 0.21,
  parts: [part('licorne', 0, 48), part('geant', 16, 32), part('phenix', 32, 16), part('licorne', 48, 0), part('phenix', 48, 0, 'boite', 12), { instrument: 'plume', notes: join(loop(hits('X-xxX-xx'), 16), rest(32), loop(hits('X-xxX-xx'), 16)), vel: 0.4 }],
  drone: [{ midis: [48, 55], vel: 0.4 }],
};

// ---------- Les planètes de Lunette ----------
const PLANETS = [
  { id: 'ronron', name: 'Ronron', laps: 1, orbit: 100, instrument: 'harpe', song: [48], vel: 1, color: '#a78ad6', edge: '#5b4390', art: '<path d="M-11 -4Q0 1 11 -4M-11.5 4Q0 9 11.5 4" fill="none" stroke="#7d62b0" stroke-width="2.6"/>' },
  { id: 'goutte', name: 'Goutte', laps: 2, orbit: 83, instrument: 'verre', song: [67, 69], vel: 0.8, color: '#6cc4e8', edge: '#2f7fa8', art: '<path d="M-8 3q4 -5 8 0t8 0M-6 8q3 -4 6 0t6 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>' },
  { id: 'perle', name: 'Perle', laps: 3, orbit: 66, instrument: 'celesta', song: [76, 74, 72], vel: 0.85, color: '#ffb3c9', edge: '#c06486', art: '<ellipse rx="19" ry="5" transform="rotate(-16)" fill="none" stroke="#fff0d0" stroke-width="2.8"/><path d="M-11.5 -3A12 12 0 0 1 10 -6.5Q0 -2 -11.5 -3Z" fill="#ffb3c9"/>' },
  { id: 'tic', name: 'Tic', laps: 4, orbit: 50, instrument: 'boite', song: [84, 79], vel: 0.75, color: '#ffd25e', edge: '#b8821c', art: '<circle cx="4" cy="4" r="3" fill="#e0a02e"/><circle cx="-4" cy="6" r="2" fill="#e0a02e"/><circle cx="5" cy="-5" r="1.8" fill="#e0a02e"/>' },
  { id: 'tac', name: 'Tac', laps: 6, orbit: 35, instrument: 'boite', song: [84, 79], vel: 0.75, color: '#f58a5a', edge: '#a8471c', art: '<path d="M-8 -7L8 7M-10 0L3 11M-2 -11L10 2" stroke="#d9622e" stroke-width="2.2" stroke-linecap="round"/>' },
];
const TEMPO = 0.25;
const orbit = (id, from, turns) => { const p = PLANETS.find((x) => x.id === id); return { instrument: p.instrument, notes: join(rest(from * 12), orbitNotes(p, turns)), vel: p.vel }; };

// ---------- Le morceau en miroir ----------
/** La même musique, lue en partant de la fin. */
export const backwards = (phrase) => Object.assign(phrase.map((n) => ({ ...n, at: phrase.beats - n.at - n.len })).sort((a, b) => a.at - b.at), { beats: phrase.beats });
const MOON = tune('C4:2 E4 G4 B4:2 | A4:2 F#4 D4 C4:2');
const COMET = tune('G4 A4 B4 D5 B4:2 | A4 B4 C5 A4 F#4:2');
const PEARL = tune('E5:2 D5 B4 G4:2 | A4:2 C5 D5 E5:2');
const COMPOSE = {
  type: 'compose', slots: 3, shape: [0, 1, 2, 2, 1, 0], pulse: 0.23, tonic: DO, preview: 'celesta',
  start: 'Deux pages blanches, et toute la nuit pour les remplir !',
  slotNames: [['A', 'le début'], ['B', 'la suite'], ['C', 'le milieu']],
  ask: 'Choisis trois phrases pour la page de gauche. Celle de droite s’écrit toute seule, à l’envers !',
  hint: 'Hmm, la dernière note reste en l’air… À la fin, on entend la phrase A à l’envers. Touche la case A pour la vider, puis choisis une carte 🏠 : elle part de Do et revient à Do.',
  praise: 'Les notes dorées remplissent les deux pages… Écoute, toute la bibliothèque chante !',
  cookLabel: '📖 Lire le Grand Livre', doneLabel: 'C’est mon morceau ! ✨',
  layers: [['celesta', 'Célesta', COLORS.celesta], ['clavecin', 'Clavecin', '#a87a3c'], ['verre', 'Verres', COLORS.verre], ['boite', 'Boîte à musique', COLORS.boite], ['plume', 'Plume', '#8d86a0']].map(([id, name, color]) => ({ id, name, color })),
  cards: [
    { id: 'lune', name: 'Lune', color: '#7d86d8', home: true, notes: MOON },
    { id: 'etoile', name: 'Étoile', color: '#f0b429', home: true, notes: tune('C5:2 G4:2 E4:2 | F#4:2 A4:2 C5:2') },
    { id: 'plume', name: 'Plume', color: '#e07a96', home: true, notes: tune('C4 D4 E4 G4 E4:2 | D4 E4 F#4 D4 C4:2') },
    { id: 'comete', name: 'Comète', color: '#5cbdf0', notes: COMET },
    { id: 'perle', name: 'Perle', color: '#5fb58a', notes: PEARL },
    { id: 'encre', name: 'Encre', color: '#9a7bd0', notes: tune('E4:3 G4:3 | A4:3 F#4:3') },
  ],
  // Chaque phrase tient sur deux mesures à trois temps : un accord de Do, puis un accord de Ré avec son Fa♯ magique.
  // Sur la page de droite, la mélodie recule, et les deux accords changent de place.
  arrange(phrases, layers) {
    const middle = phrases.length / 2;
    const right = (i) => phrases.length > 3 && i >= middle;
    const melody = join(...phrases.map((p, i) => (right(i) ? backwards(p) : p)));
    const home = melody.at(-1).midi % 12 === DO % 12;
    const chordOf = (...midis) => Object.assign(midis.map((midi) => ({ midi, at: 0, len: 6 })), { beats: 6 });
    // Si le morceau rentre à la maison, un grand accord de Do referme le livre.
    const end = (notes, last) => join(...phrases.map((_, i) => notes(right(i))), ...(home ? [last] : []));
    const bars = (onC, onD) => (flip) => (flip ? join(onD, onC) : join(onC, onD));
    const force = 0.55 + layers.size * 0.06;
    const parts = [];
    if (layers.has('celesta') || !layers.has('clavecin')) parts.push({ instrument: 'celesta', notes: join(up(melody), ...(home ? [chordOf(72, 76, 79)] : [])), vel: 0.75 });
    if (layers.has('clavecin')) {
      if (!layers.has('celesta')) parts.push({ instrument: 'clavecin', notes: melody, vel: 0.8 });
      const chord = (a, b, c) => Object.assign([{ midi: a, at: 0, len: 2 }, ...[2, 4].flatMap((at) => [{ midi: b, at, len: 1.5 }, { midi: c, at, len: 1.5 }])], { beats: 6 });
      parts.push({ instrument: 'clavecin', notes: end(bars(chord(48, 55, 64), chord(50, 57, 66)), chordOf(48, 55, 64)), vel: 0.42 });
    }
    if (layers.has('verre')) parts.push({ instrument: 'verre', notes: end(bars(tune('G4:6'), tune('F#4:6')), tune('G4:6')), vel: force * 0.6 });
    if (layers.has('boite')) parts.push({ instrument: 'boite', notes: end(bars(tune('C6 G5 E5 G5 E5 G5'), tune('D6 A5 F#5 A5 F#5 A5')), tune('C5 E5 G5 C6:3')), vel: 0.32 });
    if (layers.has('plume')) parts.push({ instrument: 'plume', notes: loop(hits('X-x-xx'), phrases.length * 12), vel: 0.4 });
    return { pulse: 0.23, parts };
  },
};
const ALL = new Set(COMPOSE.layers.map((l) => l.id));

// ---------- Décors ----------
/** Une rangée de verres, de plus en plus vides : de plus en plus aigus. */
const glasses = (x, y, s, n = 6) => `<g transform="translate(${x} ${y}) scale(${s})">${Array.from({ length: n }, (_, i) => `<g transform="translate(${i * 24} 0)"><path d="M1 ${-24 + i * 3.6}H17L16 -2Q9 2 2 -2Z" fill="${['#ff8f8f', '#ffb265', '#f7d55a', '#7fd094', '#7db4f5', '#b39af0'][i]}"/><path d="M0 -32H18L16.5 -2Q9 3 1.5 -2Z" fill="#fff" fill-opacity=".25" stroke="#7fa3b8" stroke-width="2" stroke-linejoin="round"/><path d="M4 -28V-9" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/></g>`).join('')}</g>`;
const flask = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 -14L-15 -4Q-15 0 -11 0H11Q15 0 15 -4L12 -14Z" fill="${c}"/><path d="M-4 -40V-26L-16 -5Q-17 0 -11 0H11Q17 0 16 -5L4 -26V-40Z" fill="#fff" fill-opacity=".25" stroke="#7fa3b8" stroke-width="2" stroke-linejoin="round"/><path d="M-7 -41H7" stroke="#7fa3b8" stroke-width="3.4" stroke-linecap="round"/><circle cx="-3" cy="-8" r="2" fill="#fff" opacity=".8"/><circle cx="4" cy="-13" r="1.6" fill="#fff" opacity=".8"/></g>`;
const RAINBOW = ['#ff6b6b', '#ff9f43', '#f7c531', '#51cf66', '#4dabf7', '#9775fa'];
/** Le tableau d'Aquarelle : un arc-en-ciel de six couleurs, avec les notes prises pour des taches d'encre. */
const easel = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0L-10 -98M30 0L10 -98M0 -2V-104" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/><path d="M-46 -92H46V-22H-46Z" fill="#fffaf0" stroke="#a06c42" stroke-width="4"/><g fill="none" stroke-width="6.4">${RAINBOW.map((c, i) => `<path d="M${-38 + i * 5.6} -30A${38 - i * 5.6} ${46 - i * 6.4} 0 0 1 ${38 - i * 5.6} -30" stroke="${c}"/>`).join('')}</g><path d="M-44 -24H44V-32Q20 -38 0 -31T-44 -33Z" fill="#8fcf9a"/>${eighth(-33, -76, 0.6)}${pair(20, -78, 0.6)}${eighth(-2, -38, 0.6)}<path d="M-50 -20H50" stroke="#8a5a34" stroke-width="6" stroke-linecap="round"/></g>`;
const paintPot = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 -16H10V-2Q0 3 -10 -2Z" fill="#dfe4ec" stroke="#8b95a5" stroke-width="1.6"/><ellipse cy="-16" rx="10" ry="3.6" fill="${c}" stroke="#8b95a5" stroke-width="1.6"/><path d="M-6 -13Q-5 -6 -3 -12" fill="${c}" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/></g>`;
const UNICORN = 'M-26 0L-24 -15Q-34 -18 -35 -8Q-39 -22 -26 -25Q-14 -29 0 -26Q6 -30 10 -39L6 -43Q12 -46 16 -45L25 -61L22 -43Q30 -36 32 -29Q29 -25 23 -28Q18 -28 17 -19Q16 -13 12 -11L20 -3L16 2L6 -9L4 0H-1L-1 -11Q-10 -9 -17 -11L-20 0Z';
const GIANT = 'M-17 0V-24L-20 -44Q-25 -40 -26 -30L-26 -17Q-23 -11 -28 -8Q-36 -7 -35 -16L-36 -34Q-36 -54 -20 -58L-9 -60Q-14 -66 -12 -74Q-14 -80 -9 -79L-8 -84L-3 -81L1 -86L4 -81L10 -83L10 -78Q14 -78 12 -73Q14 -66 9 -60L20 -58Q36 -54 36 -34L42 -26Q43 -19 36 -18Q28 -18 27 -28L20 -44L17 -24V0H4V-15H-4V0Z';
const PHOENIX = 'M0 -10Q-9 -14 -8 -24Q-28 -20 -42 -40Q-24 -36 -20 -42Q-34 -44 -38 -58Q-20 -44 -7 -40Q-8 -50 0 -54L7 -52Q9 -46 6 -40Q20 -44 38 -58Q34 -44 20 -42Q24 -36 42 -40Q28 -20 8 -24Q9 -14 0 -10ZM-3 -12Q-14 -4 -12 4Q-5 -2 -3 -4Q-4 6 0 11Q4 6 3 -4Q5 -2 12 4Q14 -4 3 -12Z';
/** Le petit théâtre de Falène : un rideau, et les ombres des légendes. */
const theatre = (x, y, s, full = true) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-104 0V-104H104V0Z" fill="#ffe6ae"/><path d="M-104 -26Q-50 -40 0 -28T104 -30V0H-104Z" fill="#f2c777"/><g fill="#5a3a56"><path d="${UNICORN}" transform="translate(-50 -8) scale(.92)"/>${full ? `<path d="${GIANT}" transform="translate(17 -8) scale(.88)"/>` : ''}<path d="${PHOENIX}" transform="translate(${full ? 66 : 36} -44) scale(.72)"/></g><path d="M-112 -112H-62Q-66 -58 -92 -34Q-84 -14 -92 4H-112Z" fill="#b9485c" stroke="#7a2438" stroke-width="2"/><path d="M112 -112H62Q66 -58 92 -34Q84 -14 92 4H112Z" fill="#b9485c" stroke="#7a2438" stroke-width="2"/><path d="M-98 -108Q-98 -60 -103 -36M-82 -108Q-84 -70 -96 -44M98 -108Q98 -60 103 -36M82 -108Q84 -70 96 -44" fill="none" stroke="#7a2438" stroke-width="2" opacity=".5"/><path d="M-116 -116H116V-98Q97 -84 77 -98Q58 -84 39 -98Q19 -84 0 -98Q-19 -84 -39 -98Q-58 -84 -77 -98Q-97 -84 -116 -98Z" fill="#cf5a6d" stroke="#7a2438" stroke-width="2"/><path d="M-118 2H118V14H-118Z" fill="#8a5a34"/><path d="M-94 -36h10M84 -36h10" stroke="#f0c14b" stroke-width="5" stroke-linecap="round"/></g>`;
const mask = (x, y, s, c, moustache = true) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24 -10Q-12 -19 0 -11Q12 -19 24 -10Q25 6 10 9Q4 8 0 2Q-4 8 -10 9Q-25 6 -24 -10Z" fill="${c}" stroke="#4a3558" stroke-width="2" stroke-linejoin="round"/><ellipse cx="-11" cy="-3" rx="5.5" ry="3.7" fill="#fffaf0"/><ellipse cx="11" cy="-3" rx="5.5" ry="3.7" fill="#fffaf0"/>${moustache ? '<path d="M0 11Q-6 7 -10 13Q-14 18 -19 12M0 11Q6 7 10 13Q14 18 19 12" fill="none" stroke="#3b3355" stroke-width="3.6" stroke-linecap="round"/>' : ''}</g>`;
/** La grande lunette astronomique, sur son pied. */
const telescope = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 -44L-24 0M3 -44L24 0M0 -44V0" stroke="#8a5a34" stroke-width="6" stroke-linecap="round"/><g transform="translate(0 -50) rotate(-34)"><path d="M-44 -7H-16V7H-44Z" fill="#c98b1c" stroke="#7d5410" stroke-width="2"/><path d="M-50 -5H-44V5H-50Z" fill="#4a3558"/><path d="M-16 -11H28V11H-16Z" fill="#f0c14b" stroke="#7d5410" stroke-width="2"/><path d="M28 -15H62V15H28Z" fill="#e0a02e" stroke="#7d5410" stroke-width="2"/><path d="M62 -18H69V18H62Z" fill="#c98b1c" stroke="#7d5410" stroke-width="2"/><path d="M-12 -6H24M32 -9H58" stroke="#fff3c4" stroke-width="3" stroke-linecap="round" opacity=".8"/></g><circle cy="-48" r="8" fill="#a87400" stroke="#6e4a00" stroke-width="2"/></g>`;
/** Un petit système de planètes en laiton : une lampe au milieu, des boules sur leurs bras. */
const orrery = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 0H16L8 -7H-8Z" fill="#a87400"/><path d="M0 -6V-40" stroke="#a87400" stroke-width="4"/><g fill="none" stroke="#d9b45a" stroke-width="2"><ellipse cy="-42" rx="50" ry="13"/><ellipse cy="-42" rx="32" ry="8"/></g><circle cy="-44" r="9" fill="#ffd84d" stroke="#d99a00" stroke-width="2"/><circle cx="-49" cy="-40" r="7" fill="#a78ad6" stroke="#5b4390" stroke-width="1.8"/><circle cx="40" cy="-34" r="5.5" fill="#6cc4e8" stroke="#2f7fa8" stroke-width="1.8"/><circle cx="20" cy="-48.5" r="4" fill="#ffb3c9" stroke="#c06486" stroke-width="1.6"/></g>`;
/** Un clavecin vu de côté : un long bec, un couvercle ouvert, deux claviers. */
const harpsichord = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-50 0V-34M44 0V-34M-8 0V-30" stroke="#6e4324" stroke-width="6" stroke-linecap="round"/><path d="M-58 -58L58 -58L70 -108L-20 -108Q-50 -96 -58 -58Z" fill="#7fb6a4" stroke="#46705f" stroke-width="2.4" stroke-linejoin="round"/><path d="M-60 -58H62V-34H-60Z" fill="#c98d5a" stroke="#6e4324" stroke-width="2.4" stroke-linejoin="round"/><path d="M34 -56H76V-40H34Z" fill="#fffaf0" stroke="#6e4324" stroke-width="2"/><path d="M40 -56V-41M46 -56V-41M52 -56V-41M58 -56V-41M64 -56V-41M70 -56V-41" stroke="#6e4324" stroke-width="1.3"/><path d="M34 -49H76" stroke="#3b3355" stroke-width="3" stroke-dasharray="3 3"/><path d="M-52 -46H26" stroke="#f0c14b" stroke-width="2.6"/></g>`;

const NIGHT = [[40, 26], [112, 54, 1.4], [150, 18, 2], [204, 40, 1.4], [420, 24], [470, 62, 1.4], [520, 20, 2], [566, 48, 1.4], [640, 28, 2], [660, 76, 1.4], [16, 84, 1.4], [398, 74, 1.4]];
const MAP = `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="680" height="340" fill="#3d3f86"/><path d="M0 306Q170 290 340 304T680 300V340H0Z" fill="#5a7f6e"/>${stars(NIGHT)}
    <path d="M598 30a17 17 0 1 0 16 25a13.5 13.5 0 1 1 -16 -25Z" fill="#fff3c4"/>
    <defs><radialGradient id="biblioLueur"><stop offset=".45" stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs><g class="map-after"><ellipse cx="340" cy="200" rx="430" ry="235" fill="url(#biblioLueur)"/></g>
    <path d="M10 140L52 108H194V140ZM384 140V108H452L470 140Z" fill="#a6485f"/><path d="M452 146L556 92L672 146Z" fill="#a6485f"/>
    <path d="M190 140V122Q190 26 287 26T384 122V140Z" fill="#5b67b5" stroke="#d9b45a" stroke-width="4"/><path d="M287 26V12" stroke="#d9b45a" stroke-width="4" stroke-linecap="round"/><circle cx="287" cy="11" r="5" fill="#ffd84d"/>
    <path d="M322 34Q376 56 380 118L338 134Q336 74 300 27Q312 28 322 34Z" fill="#2b2d6b"/>${stars([[330, 52, 2], [352, 76, 1.6], [343, 98, 1.4], [366, 96, 2]])}
    <path d="M14 140H464V322H14Z" fill="#8a5a3e"/><path d="M464 140H666V322H464Z" fill="#8a5a3e"/>
    <path d="M22 147H233V226H22Z" fill="#8d6f9c"/><path d="M241 147H456V226H241Z" fill="#f3d6cf"/>
    <path d="M22 236H233V315H22Z" fill="#edd7ae"/><path d="M241 236H456V315H241Z" fill="#cde4df"/>
    <path d="M472 147H658V315H472Z" fill="#f4e0b8"/>
    <path d="M22 219H456V226H22ZM22 308H658V315H22Z" fill="#c08a5c"/>
    ${shelf(108, 309, 116, 2, 27, 3)}${shelf(30, 262, 60, 1, 0, 1, '#edd7ae').replace(/fill="#6a4630"/, 'fill="none"')}
    ${flask(352, 309, 0.8, '#8f7be0')}<path d="M366 290H424V294H366ZM372 294V308M418 294V308" fill="#a06c42" stroke="#a06c42" stroke-width="3"/>${glasses(368, 290, 0.42, 5)}
    ${easel(292, 220, 0.6)}${paintPot(262, 220, '#4dabf7', 0.6)}${paintPot(326, 220, '#ff6b6b', 0.6)}
    ${theatre(84, 212, 0.5, false)}
    ${telescope(336, 134, 0.6)}
    ${ladder(438, 222, 309, 16)}${ladder(236, 136, 220, 14)}
    <path d="M384 126Q470 118 492 172Q512 222 482 250Q470 270 500 296" fill="none" stroke="#7a4a2a" stroke-width="17" stroke-linecap="round"/><path d="M384 126Q470 118 492 172Q512 222 482 250Q470 270 500 296" fill="none" stroke="#e59a5a" stroke-width="11" stroke-linecap="round"/>
    ${shelf(596, 214, 56, 1, 26, 8)}
    <g class="map-after"><circle cx="604" cy="252" r="52" fill="#ffe08a" opacity=".55"/></g>
    <g class="map-before">${lectern(604, 309, 0.72, pages(false))}</g><g class="map-after">${lectern(604, 309, 0.72, pages(true))}</g>
    <rect class="map-before" x="0" width="680" height="340" fill="#9a94e0" style="mix-blend-mode:multiply"/>
    <g class="map-before">${stars(NIGHT)}<path d="M598 30a17 17 0 1 0 16 25a13.5 13.5 0 1 1 -16 -25Z" fill="#fff3c4"/></g>
    <g class="map-after">${lamp(238, 309, 0.7)}${lamp(28, 219, 0.7)}${lamp(448, 219, 0.7)}
      ${pair(556, 206, 0.9, '#a6485f')}${eighth(640, 190, 0.9, '#5479b8')}${eighth(590, 172, 0.8, '#d9862e')}${pair(408, 60, 0.9, '#ffd84d')}${eighth(170, 76, 0.9, '#ffd84d')}${eighth(520, 84, 0.8, '#ffd84d')}${pair(96, 88, 0.8, '#ffd84d')}</g>
    <g fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"><path d="M100 288Q180 300 262 284"/><path d="M336 298Q400 306 438 286V214"/><path d="M354 206Q290 214 236 204"/><path d="M212 172Q236 160 236 134"/><path d="M286 106Q340 122 388 126Q466 122 490 172Q508 222 482 246"/></g></svg>`;

export default {
  id: 'bibliotheque',
  title: 'La bibliothèque enchantée',
  subtitle: 'Un Grand Livre tout blanc, des savants distraits et une musique en miroir',
  color: '#7d5ab0',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M22.6 21Q14 13 3 16V40Q14 37 22.6 43.5ZM25.4 21Q34 13 45 16V40Q34 37 25.4 43.5Z"/><path d="M24 17V7L34 4.5V13" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="21" cy="17" r="3.6" fill="currentColor"/><circle cx="31" cy="13.5" r="3.6" fill="currentColor"/></svg>',
  intro: 'Cette nuit, dans la bibliothèque, on a entendu un grand soupir de papier. Le Grand Livre de la musique s’est ouvert tout seul… et ses pages sont blanches ! Plus une seule note. {ami} et toi, vous partez les chercher, d’étage en étage.',
  outro: 'Toutes les lampes se sont rallumées, et le Grand Livre chante ! Tu peux rejouer chaque étape, et écrire un nouveau morceau en miroir quand tu veux.',
  // Célesta, verres et boîte à musique : le côté mystérieux de la musique.
  music: {
    level: 0.8, mode: 'biblioMineur', tonic: 72, bar: 6, pulse: 0.46, leads: [['celesta', 0.42], ['boite', 0.35], ['verre', 0.28]],
    pad: { kind: 'verre', chords: [[1, 5], [6, 8], [4, 8], [5, 7]], octave: -24, vel: 0.9 },
    ostinato: [{ instrument: 'boite', vel: 0.16, octave: -12, cell: '1 5 8 10 8 5 | 1 6 8 10 8 6' }],
    cells: ['1 3 5 8:3 | 7 6 5 4:3', '5 4 3 2:3 | 3 2 1:4', '3:3 2 3 4 | 5:6', '8:2 7 8:3 | 6:2 5 6:3', '1 5 3 6 5 3 | 4:3 2:3', '5 8 7 6 5 4 | 3 2 1:4', '3 2 1 0:3 | 1:6', '4:2 5 3:3 | 2:2 0 1:3'],
    steps: {
      poesie: { kinds: ['duo', 'seul', 'berce', 'duo'] },
      science: { pulse: 0.56, leads: [['verre', 0.3], ['celesta', 0.4]], kinds: ['calme', 'echo', 'seul'] },
      art: { mode: 'biblioTons', leads: [['celesta', 0.42], ['verre', 0.26]], kinds: ['marche', 'berce', 'calme', 'echo'], pad: { kind: 'verre', chords: [[1, 3], [2, 4], [3, 5]], octave: -24, vel: 0.8 }, ostinato: [{ instrument: 'boite', vel: 0.15, octave: -12, cell: '1 3 5 7 5 3 | 2 4 6 8 6 4' }], cells: ['1 2 3 4:3 | 3 2 1:4', '5 4 3 5:3 | 6:6', '7:2 6 5:3 | 4 3 2 3:3', '3 5 4 2:3 | 1:6', '1 3 2 4 3 5 | 4:6', '4 3 2 3 2 0 | 1:6'] },
      legendes: { leads: [['clavecin', 0.24, -12], ['celesta', 0.4]], kinds: ['seul', 'marche', 'duo', 'calme'], pad: { kind: 'cordes', chords: [[1, 5], [6, 8], [4, 8], [5, 7]], octave: -24, vel: 0.8 } },
      astronomie: { pulse: 0.5, leads: [['celesta', 0.4], ['verre', 0.28]], kinds: ['canon', 'berce', 'calme'], ostinato: [{ instrument: 'boite', vel: 0.15, octave: -12, cell: '1:3 5:3 8:3 5:3' }, { instrument: 'celesta', vel: 0.12, octave: 0, cell: '5:4 3:4 8:4' }] },
      musique: { leads: [['celesta', 0.42], ['clavecin', 0.22, -12], ['boite', 0.34]], kinds: ['canon', 'duo', 'berce', 'seul'] },
    },
  },
  bag: 'Entre les pages du Grand Livre',
  replayLabel: '🎶 Écouter mon morceau en miroir',
  reward: { accessory: 'chapeauErudit', name: 'Chapeau d’érudit', text: 'Un érudit, c’est quelqu’un qui a lu beaucoup de livres… et qui a encore envie d’apprendre. {ami} peut porter ce chapeau aussi !' },

  // .map-before : la bibliothèque endormie ; .map-after : les lampes rallumées et le Grand Livre qui chante.
  map: MAP,

  steps: [
    {
      id: 'poesie', name: 'Le rayon des poèmes', learn: 'la rime en musique', pos: [9.5, 79], ambience: 'biblioPoemes', color: COLORS.plume,
      scene: hall('#ecd3a8', '#b98253', `${shelf(18, 189, 150, 4, 32, 2)}${shelf(512, 189, 150, 4, 32, 5)}<path d="M276 126V66Q276 28 340 28T404 66V126Z" fill="#3d3f86" stroke="#8a5a34" stroke-width="6"/><path d="M356 46a17 17 0 1 0 14 26a14 14 0 1 1 -14 -26Z" fill="#fff3c4"/>${stars([[300, 60, 2], [318, 92, 1.6], [388, 96, 1.8], [300, 110, 1.4], [340, 112, 1.6]])}<path d="M340 30V126M276 82H404" stroke="#8a5a34" stroke-width="3.5"/>
        <path d="M232 172H448V182H232ZM246 182V222M434 182V222" fill="#8a5a34" stroke="#6e4324" stroke-width="3.5" stroke-linejoin="round"/><path d="M288 172Q280 162 292 158Q334 168 372 156Q384 162 376 172Z" fill="#fffaf0" stroke="#d9c4a0" stroke-width="1.8"/><path d="M302 164q4 -4 7 0t7 0t7 0M330 164q4 -4 7 0t7 0t7 0" fill="none" stroke="#6b5a86" stroke-width="1.8" stroke-linecap="round"/><path d="M396 172V160H414V172Z" fill="#4a5fa0" stroke="#2f3f73" stroke-width="1.6"/><path d="M405 160Q402 132 424 116Q430 136 408 158Z" fill="#fff" stroke="#8d86a0" stroke-width="1.6"/>${candle(262, 172, 0.9)}`),
      who: { creature: quatrain, role: 'le rat de bibliothèque' },
      story: [
        'Bonsoir, bonsoir ! Entrez sans bruit : les poèmes dorment la nuit. Je suis Quatrain, rat de papier. Des rimes, voilà mon goûter !',
        'Le Grand Livre est blanc ? Quelle histoire ! Moi, je n’ai rien vu dans le noir. J’ai juste trouvé ces virgules, toutes rondes… comme des bulles.',
        'Oh ! Ce ne sont pas des virgules ? Ce sont des croches ? Mille pardons ! Mes vers sont tout mélangés, maintenant. Aide-moi à retrouver ceux qui riment, et je te rends tes notes.',
      ],
      discover: {
        title: 'La rime en musique',
        text: 'Deux vers riment quand ils finissent par le même son : « Entrez sans bruit », « la nuit ». La musique aussi sait rimer ! Deux phrases commencent autrement, mais elles finissent par les mêmes notes.',
        demos: [
          { label: 'Ces deux-là riment', score: poem(verse(0, 1), rest(2), verse(0, 3)) },
          { label: 'Ces deux-là ne riment pas', score: poem(verse(0, 1), rest(2), verse(1, 3)) },
          { label: 'Un poème sans paroles', score: recite([verse(1, 1), verse(0, 2), verse(1, 2), verse(0, 3)]) },
          { label: 'Le poème d’Ut, Ré, Mi', score: { pulse: 0.3, parts: [{ instrument: 'flute', notes: UT_QUEANT, vel: 0.7 }], drone: [{ midis: [50], vel: 0.35 }] } },
        ],
        truth: 'Le nom des notes vient d’un poème ! Il y a mille ans, le moine Guido d’Arezzo apprenait à ses élèves à chanter un poème en latin. Ses petits bouts de vers commencent par Ut, Ré, Mi, Fa, Sol, La… et chacun part une note plus haut. Le Si est venu bien plus tard, et Ut est devenu Do.',
        legend: 'On raconte que l’auteur de ce poème, Paul Diacre, était tout enroué un jour où il devait chanter. Il aurait écrit ces vers pour retrouver sa voix !',
      },
      challenge: {
        type: 'biblioRimes', skill: 'listening', instrument: 'clavecin', pulse: 0.25,
        start: 'Des vers tout mélangés… On cherche les rimes ?',
        hint: 'Pas tout à fait ! Le début, on s’en moque : écoute surtout les dernières notes.',
        families: RIMES, recite,
        rounds: [
          [{ form: 'AABB' }, { form: 'ABABCC' }],
          [{ form: 'AABBCC' }, { form: 'ABABCC', trap: true }],
          [{ form: 'ABABCC', trap: true }, { form: 'ABBACDDC', trap: true }],
        ],
      },
      win: 'Merci, merci, oreille fine ! Mes vers ont retrouvé leurs rimes. Voici tes notes, et en cadeau : ma plume d’oie, pour écrire tout haut !',
      souvenir: { id: 'plume', listen: 2, name: 'La plume d’oie', icon: ICON.plume, text: 'Elle écrit les poèmes. Et dans un clavecin, c’est une petite plume qui pince la corde !' },
    },
    {
      id: 'science', name: 'Le laboratoire des sons', learn: 'l’octave et la quinte', pos: [44, 79], ambience: 'biblioLabo', color: COLORS.verre,
      scene: hall('#cfe6e0', '#a98a6c', `${shelf(16, 189, 118, 4, 32, 4, '#7f9a94')}${shelf(556, 189, 110, 4, 32, 9, '#7f9a94')}<path d="M214 34H466V120H214Z" fill="#3f6b62" stroke="#a06c42" stroke-width="6"/><g fill="none" stroke="#fff" stroke-linecap="round"><path d="M236 56H380M236 80H308M236 104H332" stroke-width="3"/><path d="M236 50V62M380 50V62M236 74V86M308 74V86M236 98V110M332 98V110" stroke-width="2.5"/><path d="M320 80H380M344 104H380" stroke-width="2" stroke-dasharray="2 7" opacity=".6"/></g><g fill="#ffe08a" font-size="19" font-weight="800"><text x="404" y="62">1</text><text x="400" y="87">½</text><text x="400" y="111">⅔</text></g>
        <path d="M200 176H480V187H200ZM216 187V226M464 187V226" fill="#a06c42" stroke="#6e4324" stroke-width="3.5" stroke-linejoin="round"/>${glasses(268, 175, 1.05)}${flask(232, 176, 1, '#8f7be0')}${flask(448, 176, 0.9, '#f08bb4')}<g fill="none" stroke="#fff" stroke-width="2" opacity=".85"><circle cx="226" cy="131" r="4"/><circle cx="234" cy="125" r="2.6"/><circle cx="448" cy="136" r="3.5"/><circle cx="454" cy="129" r="2.2"/></g>`),
      who: { creature: eprouvette, role: 'la hérissonne savante' },
      story: [
        'Stop ! Plus un geste ! … Voilà, c’est noté : « deux visiteurs, très souriants ». Je suis Éprouvette, hérissonne et savante. Je mesure absolument tout !',
        'Tes notes perdues ? Euh… Regarde dans mes verres. J’y ai trouvé de drôles de bulles noires. Elles ne pétillent pas, elles chantent !',
        'Ce sont des notes ? Mais bien sûr ! Un son, c’est quelque chose qui tremble très vite. Viens, on va le vérifier avec ma corde. Une savante vérifie toujours !',
      ],
      discover: {
        title: 'Un son, ça vibre',
        text: 'Une longue corde vibre lentement : le son est grave. Une corde plus courte vibre plus vite : le son est aigu. Garde juste la moitié de la corde, et tu entends la même note, en plus aigu : c’est l’octave. Garde les deux tiers, et c’est la quinte, de Do à Sol !',
        demos: [
          { label: 'La moitié : l’octave', score: twoStrings('moitie') },
          { label: 'Les deux tiers : la quinte', score: twoStrings('tiers') },
          { label: '½, ⅓, ¼, ⅕, ⅙… l’escalier de la corde', score: { pulse: 0.32, parts: [{ instrument: 'harpe', notes: tune('C3:2 C4:2 G4:2 C5:2 E5:2 G5:3 | E5 C5 G4 C4 C3:5'), vel: 0.85 }] } },
          { label: 'La valse des verres', score: { pulse: 0.19, parts: [{ instrument: 'verre', notes: GLASS_WALTZ, vel: 0.85 }, { instrument: 'harpe', notes: GLASS_BASS, vel: 0.45 }] } },
        ],
        pads: { instrument: 'verre', midis: [60, 62, 64, 67, 69, 72], text: 'Voici mes verres. Plus il y a d’eau, plus le verre est lourd : il vibre lentement, et la note est grave. Essaie aussi dans ta cuisine !' },
        truth: 'En 1761, Benjamin Franklin a construit un instrument avec des bols de verre qui tournent : on les frotte avec les doigts mouillés. Mozart et Beethoven ont écrit de la musique pour lui !',
        legend: 'On raconte que Pythagore a découvert l’octave et la quinte en écoutant des marteaux chez un forgeron. Mais des savants ont vérifié : avec des marteaux, ça ne marche pas. Avec une corde, oui !',
      },
      challenge: {
        type: 'quiz', skill: 'intervals', goal: 4,
        icon: icon('<path d="M5 45H59V54H5Z" fill="#c98d5a" stroke="#6e4324" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 45L12 33L15 45ZM49 45L52 33L55 45Z" fill="#6e4324"/><path d="M12 33H52" stroke="#8b95a5" stroke-width="2.4"/><path d="M32 33Q42 23 52 33Q42 43 32 33Z" fill="none" stroke="#3f9fb0" stroke-width="2.4"/><path d="M27 45L32 31L37 45Z" fill="#f0c14b" stroke="#a87400" stroke-width="1.8" stroke-linejoin="round"/><path d="M36 14q3 -4 6 0t6 0M39 21q3 -4 6 0" fill="none" stroke="#3f9fb0" stroke-width="2.2" stroke-linecap="round"/>'),
        start: 'Prêt pour les mesures ? J’ai mis mes grandes oreilles !',
        ask: 'J’entends d’abord la corde entière, puis un morceau de la corde. Quelle longueur Éprouvette a-t-elle gardée ?',
        hint: 'L’octave, c’est presque la même note, en plus aigu. Dans la quinte, on entend bien deux notes différentes. Compare avec les exemples !',
        choices: (level) => [
          { id: 'moitie', label: 'La moitié', sub: '½ · l’octave', color: '#5cbdf0' },
          { id: 'tiers', label: 'Les deux tiers', sub: '⅔ · la quinte', color: '#f0b429' },
          ...(level > 0 ? [{ id: 'quarts', label: 'Les trois quarts', sub: '¾ · la quarte', color: '#6fbf73' }] : []),
          ...(level > 1 ? [{ id: 'cinq', label: 'Les quatre cinquièmes', sub: '⅘ · la tierce', color: '#d98ab5' }] : []),
        ],
        compare: (level) => ['moitie', 'tiers', 'quarts', 'cinq'].slice(0, 2 + level).map((id) => ({ label: { moitie: '½', tiers: '⅔', quarts: '¾', cinq: '⅘' }[id], score: onString(DO, id) })),
        // Au début, la corde entière donne toujours Do ; ensuite, la longueur de départ change aussi.
        question(level) {
          const answer = oneOf(['moitie', 'tiers', 'quarts', 'cinq'].slice(0, 2 + level));
          return { answer, score: onString(level ? oneOf([55, 57, 60, 62]) : DO, answer, level < 2) };
        },
      },
      win: 'Expérience réussie ! Je note : « oreille extraordinaire ». Souligné deux fois, avec une étoile !',
      souvenir: { id: 'verres', listen: 3, name: 'Les verres chantants', icon: ICON.verres, text: 'Beaucoup d’eau pour le grave, un fond d’eau pour l’aigu.' },
    },
    {
      id: 'art', name: 'L’atelier des couleurs', learn: 'la gamme par tons', pos: [57.5, 55], ambience: 'biblioAtelier', color: COLORS.celesta,
      scene: hall('#f6dfd8', '#c39a78', `<path d="M196 0H484L460 40H220Z" fill="#a9c8ea" stroke="#fff" stroke-width="5"/><path d="M340 0V40M268 0L280 40M412 0L400 40" stroke="#fff" stroke-width="4"/><g stroke="#a06c42" stroke-width="5"><path d="M34 62H124V128H34Z" fill="#7f9fd6"/><path d="M548 56H652V124H548Z" fill="#ffd98a"/></g><circle cx="80" cy="88" r="13" fill="#fff3c4"/><path d="M36 118Q80 98 122 114V126H36Z" fill="#4f6fae"/><path d="M550 104Q576 78 600 100T650 96V122H550Z" fill="#d98ab5"/><circle cx="626" cy="78" r="9" fill="#e8604f"/>
        ${easel(340, 214, 1.55)}<path d="M206 218q14 -9 26 -1q14 8 -3 11q-24 3 -23 -10ZM466 222q12 -8 24 0q8 8 -9 9q-18 0 -15 -9Z" fill="#4dabf7" opacity=".75"/><path d="M440 208q10 -6 17 0q6 7 -7 8q-14 0 -10 -8Z" fill="#ff9f43" opacity=".8"/>${paintPot(252, 214, RAINBOW[0], 1.15)}${paintPot(228, 206, RAINBOW[2], 1)}${paintPot(428, 214, RAINBOW[3], 1.1)}${paintPot(456, 204, RAINBOW[5], 1)}`),
      who: { creature: aquarelle, role: 'la pieuvre peintre' },
      story: [
        'Attention, peinture fraîche ! Je suis Aquarelle, la pieuvre peintre. J’ai huit bras et huit pinceaux… et ils ne sont jamais d’accord.',
        'Des notes de musique ? Oh ! Je croyais que c’étaient des taches d’encre. Mon troisième bras gauche en a mis partout sur mon tableau !',
        'Depuis, mon arc-en-ciel chante une gamme très étrange : une note par couleur. Rejoue ses petites phrases, et les notes se décolleront toutes seules.',
      ],
      discover: {
        title: 'La gamme par tons',
        text: 'Dans la gamme de Do, il y a des grands pas, les tons, et deux petits pas, les demi-tons. Dans la gamme par tons, tous les pas sont pareils ! Alors, plus de vraie maison où rentrer : la musique flotte, comme une couleur dans l’eau.',
        demos: [
          { label: 'La gamme de Do', score: { pulse: 0.25, parts: [{ instrument: 'celesta', notes: modeTune('do', DO, '1:2 2:2 3:2 4:2 5:2 6:2 7:2 8:4'), vel: 0.8 }] } },
          { label: 'La gamme par tons', score: { pulse: 0.25, parts: [{ instrument: 'celesta', notes: modeTune('biblioTons', DO, '1:2 2:2 3:2 4:2 5:2 6:2 7:4'), vel: 0.8 }] } },
          { label: 'Le tableau qui flotte', score: { pulse: 0.24, parts: [{ instrument: 'celesta', notes: FLOAT_AIR, vel: 0.85 }, { instrument: 'harpe', notes: swell(FLOAT_ARP, 0.75, 0.5), vel: 0.55 }] } },
        ],
        pads: { instrument: 'celesta', midis: [60, 62, 64, 66, 68, 70, 72], text: 'Un célesta : de petits marteaux frappent des lames de métal. Six notes, six couleurs, puis le Do revient. Invente un nuage de musique !' },
        truth: 'En 1909, Claude Debussy a écrit un prélude pour piano, « Voiles », presque entièrement avec la gamme par tons. Voiles de bateau, ou voiles légers ? Le titre ne le dit pas ! Le célesta, lui, a été inventé à Paris en 1886.',
        legend: 'En Chine, on raconte que le peintre Wu Daozi a peint une montagne sur le mur d’un palais. Il a frappé dans ses mains, une grotte s’est ouverte dans le tableau… et il est entré dedans !',
      },
      challenge: {
        type: 'echo', skill: 'listening', instrument: 'celesta',
        hint: 'Presque ! Chante la phrase dans ta tête : est-ce que ça monte ou ça descend ?',
        pads: [[60, 62, 64, 66], [60, 62, 64, 66, 68], [60, 62, 64, 66, 68, 70, 72]],
        lengths: [[2, 3, 3], [3, 3, 4, 4], [4, 4, 5, 5]],
      },
      win: 'Splendide ! Mes huit bras t’applaudissent. Enfin, sept : le dernier est encore en train de peindre.',
      souvenir: { id: 'celesta', listen: 2, name: 'Le célesta', icon: ICON.celesta, text: 'Il ressemble à un petit piano, mais il chante comme une nuit étoilée.' },
    },
    {
      id: 'legendes', name: 'Le théâtre des légendes', learn: 'le thème d’un personnage', pos: [29, 55], ambience: 'biblioTheatre', color: COLORS.masque,
      scene: hall('#7a5c8a', '#6d4a3a', `${shelf(-8, 189, 134, 4, 32, 6)}${shelf(556, 189, 134, 4, 32, 7)}${theatre(340, 176, 1.24)}<path d="M206 194H474V226H206Z" fill="#a06c42" stroke="#6e4324" stroke-width="3"/>${mask(258, 211, 0.75, '#6cc4e8')}${mask(340, 211, 0.75, '#f0b429')}${mask(422, 211, 0.75, '#e07a96')}`, '#fff'),
      who: { creature: falene, role: 'le papillon de nuit conteur' },
      story: [
        'Chuuut… Le rideau se lève ! Je suis Falène, et je raconte les légendes. N’aie pas peur de ces grands yeux : ils sont dessinés sur mes ailes !',
        'Les petits signes noirs du Grand Livre ? Ciel ! J’ai cru que c’étaient des moustaches. J’en ai collé sur tous mes masques.',
        'Ce soir, mes personnages se cachent sous un déguisement. Mais chacun garde son thème : sa petite mélodie à lui. Démasque-les, et je te rends toutes mes moustaches !',
      ],
      discover: {
        title: 'Le thème d’un personnage',
        text: 'Au théâtre, au cinéma, à l’opéra, un personnage peut avoir sa propre mélodie : c’est son thème. Le compositeur peut la déguiser, plus lente, plus grave, plus triste, avec un autre instrument… On la reconnaît quand même, à sa forme et à son rythme !',
        demos: [
          { label: '🦄 Le thème de la licorne', score: twice(theme('licorne')) },
          { label: 'Déguisée en mineur', score: twice(theme('licorne', { minor: true, instrument: 'harpe' })) },
          { label: 'Déguisée en éléphant', score: theme('licorne', { slow: true, shift: -12, instrument: 'clavecin' }) },
          { label: 'La légende entière', score: LEGEND_TALE },
        ],
        truth: 'En 1830, dans sa « Symphonie fantastique », Hector Berlioz a donné une mélodie à la femme que son héros aime. Elle revient dans les cinq parties, chaque fois différente : au bal, elle danse la valse… et à la fin, une petite clarinette la joue en faisant des grimaces !',
        legend: 'On raconte que le phénix, un oiseau de feu, vivait cinq cents ans, puis renaissait de ses cendres. Un peu comme un thème : il revient toujours, avec des plumes neuves.',
      },
      challenge: {
        type: 'quiz', skill: 'listening', emoji: '🎭', goal: 4,
        start: 'Qui se cache derrière le rideau ?',
        ask: 'Quel personnage s’est déguisé ?',
        hint: 'Écoute la forme : la licorne galope, le géant descend à grands pas, le phénix s’envole vers l’aigu.',
        choices: (level) => castOf(level).map((id) => ({ id, label: `${NAMES[id][0]} ${NAMES[id][1]}`, color: NAMES[id][2] })),
        compare: (level) => castOf(level).map((id) => ({ label: `${NAMES[id][0]} Vrai thème`, score: theme(id) })),
        question(level) {
          const answer = oneOf(castOf(level));
          return { answer, score: theme(answer, disguise(answer, level)), ...(answer === 'sirene' && { hint: 'Écoute la forme : cette mélodie se balance tout doucement, comme les vagues.' }) };
        },
      },
      win: 'Tous démasqués ! Bravo, bravo ! Le public se lève. Reprends tes notes… Oh, je peux garder juste une moustache ?',
      souvenir: { id: 'masque', listen: 3, name: 'Le masque à moustache', icon: ICON.masque, text: 'On change de visage, mais on garde sa mélodie.' },
    },
    {
      id: 'astronomie', name: 'La coupole aux étoiles', learn: 'les rythmes qui tournent ensemble', pos: [36.5, 30], ambience: 'biblioCoupole', color: COLORS.boite,
      scene: svg(`<rect width="680" height="240" fill="#4a5199"/><path d="M40 240Q60 -40 340 -40T640 240Z" fill="#5f69b8"/><g fill="none" stroke="#d9b45a" stroke-width="4" opacity=".75"><path d="M340 -40V188M196 -20Q120 70 112 190M484 -20Q560 70 568 190M60 130Q340 80 620 130"/></g><path d="M262 -40Q236 60 246 178H434Q444 60 418 -40Z" fill="#22245c" stroke="#d9b45a" stroke-width="5"/>${stars([[282, 20, 2.2], [310, 54, 1.6], [352, 22, 1.8], [392, 44, 2.4], [272, 84, 1.8], [410, 92, 1.8], [330, 96, 1.6], [376, 118, 1.6], [288, 130, 1.8]])}<path d="M282 20L310 54L352 22L392 44" fill="none" stroke="#fff6cf" stroke-width="1.2" opacity=".6"/>
        <rect y="188" width="680" height="52" fill="#8a6248"/><path d="M0 188H680" stroke="#5c3f2e" stroke-width="4"/>${telescope(352, 216, 1.45)}${orrery(248, 216, 0.95)}<path d="M438 216V190Q452 184 466 190Q480 184 494 190V216Q480 210 466 216Q452 210 438 216Z" fill="#fffaf0" stroke="#cdb48a" stroke-width="1.8"/><circle cx="452" cy="200" r="4" fill="none" stroke="#6a6bd0" stroke-width="1.8"/><circle cx="480" cy="201" r="5.5" fill="none" stroke="#6a6bd0" stroke-width="1.8"/>`),
      who: { creature: lunette, role: 'la taupe astronome' },
      story: [
        'Qui est là ? Un nuage ? Une comète ? Ah, c’est toi, avec {ami} ! Je suis Lunette, taupe et astronome. De près, je ne vois rien. Mais les étoiles, je les vois très bien !',
        'J’ai fait une découverte extraordinaire : douze nouvelles planètes, toutes rondes et toutes blanches ! … Comment ça, des rondes ? Des notes de musique ?',
        'Bon, bon, je te les rends. Mais aide-moi d’abord : dans mon ciel, chaque planète chante en tournant. Ce soir, il y a des nuages, et je ne sais plus lesquelles sont là !',
      ],
      discover: {
        title: 'Des rythmes qui tournent',
        text: 'Imagine deux planètes. Pendant le même temps, Goutte fait deux tours, et Perle en fait trois. Chacune chante quand elle passe dans la lumière de l’étoile. Les deux rythmes se croisent, puis se retrouvent : c’est le « trois contre deux ».',
        demos: [
          { label: 'Goutte : 2 tours', score: { pulse: TEMPO, parts: [orbit('goutte', 0, 3)] } },
          { label: 'Perle : 3 tours', score: { pulse: TEMPO, parts: [orbit('perle', 0, 3)] } },
          { label: 'Trois contre deux', score: { pulse: TEMPO, parts: [orbit('goutte', 0, 4), orbit('perle', 0, 4)] } },
          { label: 'Le ballet du ciel', score: { pulse: TEMPO, parts: [orbit('ronron', 0, 5), orbit('goutte', 1, 4), orbit('perle', 2, 3), orbit('tic', 3, 2)] } },
          { label: 'La chanson de la Terre', score: { pulse: 0.5, parts: [{ instrument: 'verre', notes: tune('E4:3 F4:2 E4:4 -'), vel: 0.9 }] } },
        ],
        truth: 'En 1619, l’astronome Johannes Kepler a vraiment écrit la musique des planètes ! Plus une planète va vite, plus sa note est aiguë. La Terre change très peu de vitesse : d’après lui, elle chante seulement « Mi, Fa, Mi ».',
        legend: 'Dans l’Antiquité, certains savants pensaient que les astres jouaient une musique magnifique. Pourquoi ne l’entend-on pas ? Parce qu’on l’entend depuis sa naissance, disaient-ils : on ne la remarque plus !',
      },
      challenge: {
        type: 'biblioOrbites', skill: 'reading', pulse: TEMPO,
        start: 'Des nuages… Il faut regarder avec les oreilles !',
        hint: 'Réécoute le ciel mystère : une voix grave, une voix de verre, un petit carillon ?',
        twinHint: 'Tic et Tac ont la même voix ! Écoute laquelle tourne : Tac va plus vite.',
        planets: PLANETS,
        levels: [
          { planets: ['ronron', 'goutte', 'perle'], sizes: [1, 2, 2] },
          { planets: ['ronron', 'goutte', 'perle', 'tic'], sizes: [2, 2, 3] },
          { planets: ['ronron', 'goutte', 'perle', 'tic', 'tac'], sizes: [2, 3, 3] },
        ],
      },
      win: 'Par ma lunette ! Tu as l’oreille la plus fine de la galaxie. Enfin… de la bibliothèque. Mais elle est grande !',
      souvenir: { id: 'boite', listen: 3, name: 'La boîte à planètes', icon: ICON.boite, text: 'On tourne la manivelle, et tout un petit ciel se met à chanter.' },
    },
    {
      id: 'musique', name: 'Le salon du Grand Livre', learn: 'la musique en miroir', pos: [75.5, 77], ambience: 'biblioSalon', color: COLORS.chapeau,
      scene: hall('#f3dfb4', '#b98253', `${shelf(6, 189, 128, 4, 32, 11)}${shelf(548, 189, 128, 4, 32, 12)}<circle cx="340" cy="112" r="104" fill="#ffe9a8" opacity=".75"/><circle cx="340" cy="112" r="66" fill="#fff6d6" opacity=".8"/>${harpsichord(226, 214, 0.86)}${lectern(352, 226, 1.35, pages(false))}${candle(452, 214, 1.25)}${pair(286, 78, 1, '#a6485f')}${eighth(346, 62, 1, '#5479b8')}${eighth(410, 76, 1, '#d9862e')}${stars([[272, 76, 2.4], [424, 36, 2.2], [330, 60, 1.8]], '#f0b429')}`),
      who: { creature: opus, role: 'le Grand Livre' },
      story: [
        'Aaaah… Quel bon courant d’air ! Je suis le Grand Livre, mais tu peux m’appeler Opus. Des virgules, des bulles, des taches, des moustaches et des planètes : toutes mes notes sont revenues !',
        'Tu te demandes qui les avait prises ? Personne ! On ne m’avait plus ouvert depuis cent ans. Elles s’ennuyaient… alors elles sont parties jouer ailleurs.',
        'La musique ne se range pas : elle se joue ! Regarde, il me reste deux pages blanches, face à face, comme un visage et son reflet. C’est toi qui vas les remplir.',
      ],
      discover: {
        title: 'La musique en miroir',
        text: 'Écris une mélodie sur la page de gauche. Sur la page de droite, recopie les mêmes notes en partant de la fin, comme dans un miroir. La musique part en promenade, puis elle refait tout le chemin à l’envers, jusqu’à la maison !',
        demos: [
          { label: 'À l’endroit', score: { pulse: 0.24, parts: [{ instrument: 'celesta', notes: up(join(MOON, COMET)), vel: 0.7 }] } },
          { label: 'À l’envers', score: { pulse: 0.24, parts: [{ instrument: 'celesta', notes: up(backwards(join(MOON, COMET))), vel: 0.7 }] } },
          { label: 'Les deux pages, avec l’orchestre', score: COMPOSE.arrange([MOON, COMET, PEARL, PEARL, COMET, MOON], ALL) },
        ],
        truth: 'En 1747, Jean-Sébastien Bach a envoyé au roi de Prusse des énigmes en musique. Dans l’une, deux musiciens lisent la même mélodie en même temps : l’un du début à la fin, l’autre de la fin au début. On l’appelle le « canon du crabe » !',
        legend: 'On raconte qu’à Alexandrie, en Égypte, chaque bateau devait prêter ses livres à la grande bibliothèque. Elle les recopiait… et elle rendait la copie ! L’original, elle le gardait.',
      },
      challenge: COMPOSE,
      win: 'C’est écrit, et c’est magnifique ! Promets-moi une seule chose : ouvre-moi souvent. Une musique qu’on joue ne s’ennuie jamais.',
      souvenir: { id: 'chapeau', listen: 2, name: 'Le chapeau d’Opus', icon: ICON.chapeau, text: 'Le chapeau étoilé des curieux, pour ceux qui aiment chercher.' },
    },
  ],
};
