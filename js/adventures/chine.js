// Aventure « Le rouleau aux mille fleurs » : une peinture de montagnes et d'eau est restée à l'encre pâle, et la musique lui
// rend ses couleurs, morceau par morceau. Un rouleau chinois se lit de droite à gauche : la carte aussi.
// Fil conducteur : cinq notes, et mille façons de les faire fleurir. Personnages, dessins et mélodies sont inventés pour
// l'appli, sauf « Mo Li Hua » (La fleur de jasmin), un air traditionnel. Faits et sources : docs/aventures/chine.md.
import { BLOOM, bloom, GONG, singBranch } from './kits/chine.js';
import { hits, join, tune } from './score.js';

const INK = '#3b3355';

// ---------- Deux palettes : l'encre pâle du début, puis les bleus et les verts des vieux rouleaux ----------
const PALE = {
  sky: '#f7f1e2', far: '#e4e2d8', hill: '#cfd1cf', cap: '#b3b8be', low: '#dfddd2', line: '#979ca5', leaf: '#c3c7c7', leaf2: '#abb0b5', trunk: '#9a9ca1', wall: '#f1ecdf', roof: '#a3a8b0', edge: '#767c87',
  red: '#b9babb', gold: '#d8d4c8', water: '#e8e7de', ripple: '#b3b8bd', bronze: '#b4babd', wood: '#b9b8b3', grass: '#d8d8ce', flower: '#efeadd', stone: '#c4c5c3', shade: '#d9d6cb',
};
const FULL = {
  sky: '#fdf3d7', far: '#c5e3cf', hill: '#6cb89a', cap: '#3f93b8', low: '#e6c88a', line: '#2f7f6b', leaf: '#79c465', leaf2: '#55a552', trunk: '#8f654b', wall: '#fff4de', roof: '#3f9384', edge: '#246258',
  red: '#d94a44', gold: '#ffcf4a', water: '#a8dde2', ripple: '#ffffff', bronze: '#6aa88c', wood: '#bd7c50', grass: '#b3d98b', flower: '#ffb3c8', stone: '#b9b3a6', shade: '#eed9b0',
};
/** Un morceau de peinture : à l'encre, et par-dessus le même en couleurs, qui apparaît quand l'étape n est réussie. */
const paint = (n, draw) => `${draw(PALE)}<g class="chine-teinte chine-t${n}">${draw(FULL)}</g>`;
const at = (x, y, s, art, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">${art}</g>`;

// ---------- Montagnes et eau ----------
/** Un pic de shanshui : le sommet bleu, le flanc vert, le pied couleur de terre, et quelques plis au pinceau. */
const peak = (x, y, w, t, P) => {
  const X = (k) => (x + w * k).toFixed(1);
  const Y = (k) => (y - t * k).toFixed(1);
  const side = `M${X(-0.5)} ${Y(0)}Q${X(-0.44)} ${Y(0.42)} ${X(-0.28)} ${Y(0.6)}Q${X(-0.24)} ${Y(0.96)} ${X(-0.03)} ${Y(1)}Q${X(0.14)} ${Y(0.99)} ${X(0.19)} ${Y(0.74)}Q${X(0.36)} ${Y(0.68)} ${X(0.39)} ${Y(0.42)}Q${X(0.48)} ${Y(0.24)} ${X(0.5)} ${Y(0)}Z`;
  return `<path d="${side}" fill="${P.hill}" stroke="${P.line}" stroke-width="1.8" stroke-linejoin="round"/>`
    + `<path d="M${X(-0.28)} ${Y(0.6)}Q${X(-0.24)} ${Y(0.96)} ${X(-0.03)} ${Y(1)}Q${X(0.14)} ${Y(0.99)} ${X(0.19)} ${Y(0.74)}Q${X(0.12)} ${Y(0.62)} ${X(0.05)} ${Y(0.7)}Q${X(-0.04)} ${Y(0.56)} ${X(-0.12)} ${Y(0.66)}Q${X(-0.2)} ${Y(0.54)} ${X(-0.28)} ${Y(0.6)}Z" fill="${P.cap}"/>`
    + `<path d="M${X(-0.5)} ${Y(0)}Q${X(-0.47)} ${Y(0.2)} ${X(-0.42)} ${Y(0.24)}Q${X(-0.2)} ${Y(0.1)} ${X(0)} ${Y(0.16)}Q${X(0.24)} ${Y(0.08)} ${X(0.46)} ${Y(0.2)}Q${X(0.5)} ${Y(0.1)} ${X(0.5)} ${Y(0)}Z" fill="${P.low}"/>`
    + `<path d="M${X(-0.16)} ${Y(0.84)}Q${X(-0.22)} ${Y(0.6)} ${X(-0.3)} ${Y(0.34)}M${X(0.02)} ${Y(0.88)}Q${X(0)} ${Y(0.6)} ${X(-0.09)} ${Y(0.3)}M${X(0.1)} ${Y(0.8)}Q${X(0.14)} ${Y(0.54)} ${X(0.12)} ${Y(0.26)}M${X(0.28)} ${Y(0.56)}Q${X(0.32)} ${Y(0.4)} ${X(0.3)} ${Y(0.22)}" fill="none" stroke="${P.line}" stroke-width="1.5" stroke-linecap="round" opacity=".65"/>`;
};
/** La brume : des bandes de papier laissées blanches entre les montagnes. */
const mist = (x, y, w, c = '#fbf6ea') => `<g fill="${c}" opacity=".9"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${(w * 0.075).toFixed(1)}"/><ellipse cx="${x - w * 0.42}" cy="${y + w * 0.07}" rx="${w * 0.6}" ry="${(w * 0.06).toFixed(1)}"/><ellipse cx="${x + w * 0.46}" cy="${y - w * 0.05}" rx="${w * 0.5}" ry="${(w * 0.055).toFixed(1)}"/></g>`;
const ripples = (pts, P) => `<path d="${pts.map(([x, y]) => `M${x} ${y}q7 -5 14 0t14 0`).join('')}" fill="none" stroke="${P.ripple}" stroke-width="2.2" stroke-linecap="round"/>`;
/** Une cascade : elle tombe entre deux rochers, et mousse en bas. */
const cascade = (x, top, bottom, w, P) => `<path d="M${x - w * 0.5} ${top}Q${x - w * 0.75} ${(top + bottom) / 2} ${x - w} ${bottom}H${x + w}Q${x + w * 0.7} ${(top + bottom) / 2} ${x + w * 0.5} ${top}Q${x} ${top - 6} ${x - w * 0.5} ${top}Z" fill="${P.water}" stroke="${P.line}" stroke-width="1.4"/><path d="M${x - w * 0.12} ${top + 8}Q${x - w * 0.3} ${(top + bottom) / 2} ${x - w * 0.42} ${bottom - 12}M${x + w * 0.2} ${top + 16}Q${x + w * 0.24} ${(top + bottom) / 2} ${x + w * 0.4} ${bottom - 18}" fill="none" stroke="${P.ripple}" stroke-width="2.4" stroke-linecap="round"/><g fill="#fffdf6" stroke="${P.ripple}" stroke-width="1.2"><circle cx="${x - w * 0.8}" cy="${bottom}" r="${w * 0.34}"/><circle cx="${x + w * 0.8}" cy="${bottom}" r="${w * 0.34}"/><circle cx="${x}" cy="${bottom + 2}" r="${w * 0.46}"/></g>`;
/** Un pin de peintre : tronc tordu, aiguilles en nuages plats. */
const pine = (x, y, s, P) => at(x, y, s, `<path d="M-3 0Q-9 -18 1 -30Q9 -42 -1 -58" fill="none" stroke="${P.trunk}" stroke-width="5.5" stroke-linecap="round"/><path d="M1 -30Q14 -32 22 -40M3 -40Q-10 -42 -20 -50" fill="none" stroke="${P.trunk}" stroke-width="3" stroke-linecap="round"/><g fill="${P.leaf2}" stroke="${P.edge}" stroke-width="1.4"><ellipse cx="25" cy="-43" rx="17" ry="7"/><ellipse cx="-22" cy="-53" rx="17" ry="7"/><ellipse cx="0" cy="-65" rx="19" ry="8"/></g>`);
const bamboo = (x, y, hh, P) => `<path d="M${x} ${y}Q${x + 3} ${y - hh * 0.5} ${x + 1} ${y - hh}" fill="none" stroke="${P.leaf2}" stroke-width="6" stroke-linecap="round"/><path d="${[0.2, 0.42, 0.64, 0.86].map((k) => `M${x - 3} ${y - hh * k}h7`).join('')}" stroke="${P.wall}" stroke-width="1.8"/><g fill="${P.leaf}">${[[0.95, 1], [0.8, -1], [0.7, 1], [0.55, -1]].map(([k, d]) => `<path d="M${x} ${y - hh * k}q${10 * d} -9 ${24 * d} -4q${-10 * d} 8 ${-24 * d} 4ZM${x} ${y - hh * k}q${13 * d} 2 ${20 * d} 12q${-14 * d} -2 ${-20 * d} -12Z"/>`).join('')}</g>`;

// ---------- Maisons, toits qui se relèvent ----------
/** Un toit aux coins relevés, de largeur 2w, posé à y = 0. */
const roof = (w, t, P) => `<path d="M${-w} 0Q${-w * 0.72} ${-t * 0.12} ${-w * 0.52} ${-t}H${w * 0.52}Q${w * 0.72} ${-t * 0.12} ${w} 0Q${w * 0.9} ${t * 0.26} ${w * 0.78} ${t * 0.2}H${-w * 0.78}Q${-w * 0.9} ${t * 0.26} ${-w} 0Z" fill="${P.roof}" stroke="${P.edge}" stroke-width="2" stroke-linejoin="round"/><path d="M${-w * 0.56} ${-t}H${w * 0.56}" stroke="${P.edge}" stroke-width="${Math.max(3, t * 0.2)}" stroke-linecap="round"/><path d="${[-0.36, -0.18, 0, 0.18, 0.36].map((k) => `M${w * k} ${-t * 0.86}L${w * k * 1.5} ${t * 0.1}`).join('')}" stroke="${P.edge}" stroke-width="1.3" opacity=".55"/>`;
/** La maison de thé, sur pilotis, et son pont en zigzag (on dit que les mauvais esprits ne savent pas tourner). */
const teaHouse = (x, y, s, P) => at(x, y, s, `<path d="M-38 0V14M-14 0V14M14 0V14M38 0V14" stroke="${P.trunk}" stroke-width="4.5"/><path d="M-46 -4H46V4H-46Z" fill="${P.wood}" stroke="${P.edge}" stroke-width="1.6"/><path d="M-38 -4V-36H38V-4Z" fill="${P.wall}" stroke="${P.edge}" stroke-width="1.6"/><path d="M-32 -8V-30H-14V-8ZM14 -8V-30H32V-8Z" fill="${P.gold}" stroke="${P.red}" stroke-width="2"/><path d="M-23 -8V-30M-32 -19H-14M23 -8V-30M14 -19H32" stroke="${P.red}" stroke-width="1.4"/><path d="M-8 -4V-28H8V-4Z" fill="${P.red}"/>${at(0, -36, 1, roof(56, 17, P))}<path d="M-20 -53V-68H20V-53Z" fill="${P.wall}" stroke="${P.edge}" stroke-width="1.6"/><path d="M-13 -57V-65H13V-57Z" fill="${P.gold}" stroke="${P.red}" stroke-width="1.6"/>${at(0, -68, 1, roof(34, 14, P))}`);
/** Le petit théâtre : une estrade, deux colonnes, un grand toit, et le rideau. */
const theatre = (x, y, s, P) => at(x, y, s, `<path d="M-46 0V-14H46V0Z" fill="${P.stone}" stroke="${P.edge}" stroke-width="1.6"/><path d="M-38 -14V-52H38V-14Z" fill="${P.gold}" stroke="${P.edge}" stroke-width="1.6"/><path d="M-38 -52H-10Q-14 -30 -30 -24Q-36 -18 -38 -14ZM38 -52H10Q14 -30 30 -24Q36 -18 38 -14Z" fill="${P.red}"/><path d="M-41 -14V-54M41 -14V-54" stroke="${P.red}" stroke-width="5.5"/>${at(0, -54, 1, roof(62, 22, P))}<circle cx="0" cy="-83" r="4.6" fill="${P.gold}" stroke="${P.edge}" stroke-width="1.4"/>`);
/** Le pavillon ouvert à tous les vents. */
const pavilion = (x, y, s, P) => at(x, y, s, `<path d="M-34 0V-6H34V0Z" fill="${P.stone}" stroke="${P.edge}" stroke-width="1.6"/><path d="M-27 -6V-42M-10 -6V-42M10 -6V-42M27 -6V-42" stroke="${P.red}" stroke-width="4.6"/><path d="M-27 -16H-10M10 -16H27" stroke="${P.red}" stroke-width="2.6"/><path d="M-46 -38Q-22 -44 -5 -72H5Q22 -44 46 -38Q40 -32 34 -34H-34Q-40 -32 -46 -38Z" fill="${P.roof}" stroke="${P.edge}" stroke-width="2" stroke-linejoin="round"/><path d="M-3 -66Q-10 -46 -20 -36M3 -66Q10 -46 20 -36" fill="none" stroke="${P.edge}" stroke-width="1.4" opacity=".6"/><circle cx="0" cy="-76" r="5" fill="${P.gold}" stroke="${P.edge}" stroke-width="1.5"/>`);
/** Une cloche bianzhong : pas ronde mais aplatie, une bouche en arc, et ses petits boutons de bronze. */
const bell = (x, y, s, P = FULL) => at(x, y, s, `<path d="M0 -14V-4" stroke="${P.edge}" stroke-width="5" stroke-linecap="round"/><path d="M-13 -5H13L20 34Q0 21 -20 34Z" fill="${P.bronze}" stroke="${P.edge}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-15.5 9H15.5M-17.5 20Q0 13 17.5 20" fill="none" stroke="${P.edge}" stroke-width="1.6"/><g fill="${P.gold}"><circle cx="-9" cy="0.5" r="1.9"/><circle cx="-9" cy="5.5" r="1.9"/><circle cx="9" cy="0.5" r="1.9"/><circle cx="9" cy="5.5" r="1.9"/><circle cx="0" cy="3" r="1.9"/></g>`);
const bellRack = (x, y, s, P) => at(x, y, s, `<path d="M-62 0V-74M62 0V-74" stroke="${P.red}" stroke-width="6" stroke-linecap="round"/><path d="M-70 -72H70" stroke="${P.red}" stroke-width="7" stroke-linecap="round"/><path d="M-70 -72H70" stroke="${P.gold}" stroke-width="1.8" stroke-dasharray="4 7"/>${[[-42, 1.12], [-10, 0.92], [18, 0.76], [42, 0.62]].map(([a, k]) => bell(a, -55, k, P)).join('')}`);
/** Un mûrier : ses feuilles en cœur, et ses mûres. */
const mulberry = (x, y, s, P) => at(x, y, s, `<path d="M-6 0Q-3 -26 -7 -44H8Q4 -24 9 0Z" fill="${P.trunk}" stroke="${P.edge}" stroke-width="1.8"/><path d="M0 -36Q-16 -48 -26 -50M2 -38Q16 -50 26 -54" stroke="${P.trunk}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-44 -48Q-56 -70 -36 -80Q-34 -104 -10 -100Q4 -116 20 -100Q44 -100 42 -78Q58 -64 42 -48Q30 -36 14 -44Q0 -34 -16 -44Q-32 -36 -44 -48Z" fill="${P.leaf}" stroke="${P.edge}" stroke-width="2" stroke-linejoin="round"/><g fill="${P.leaf2}">${[[-28, -62], [-12, -82], [12, -66], [26, -84], [32, -60], [-4, -58], [-32, -82]].map(([a, b]) => `<path d="M${a} ${b}q-8 -9 0 -13q8 4 0 13Z"/>`).join('')}</g><g fill="${P.red}">${[[-18, -52], [4, -84], [22, -56], [-30, -70], [36, -76]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.7"/>`).join('')}</g>`);
const boat = (x, y, s, P) => at(x, y, s, `<path d="M-26 -4Q0 8 28 -6Q22 9 0 10Q-20 9 -26 -4Z" fill="${P.wood}" stroke="${P.edge}" stroke-width="1.6"/><path d="M-10 0V-12Q2 -20 14 -12V0" fill="${P.shade}" stroke="${P.edge}" stroke-width="1.6"/>`);

// ---------- Fleurs ----------
const flower = (kind, x, y, r) => at(x, y, r / 20, BLOOM[kind]);
const peony = (x, y, s, c = '#f58aa8', d = '#c2456c') => at(x, y, s, `<path d="M-20 10Q-6 2 0 12Q8 2 22 9Q12 20 0 15Q-12 20 -20 10Z" fill="#5fae5c" stroke="#357a3f" stroke-width="1.4"/><g fill="${c}" stroke="${d}" stroke-width="1.5"><circle cx="-10" cy="1" r="8.5"/><circle cx="10" cy="1" r="8.5"/><circle cx="-6" cy="-8" r="8.5"/><circle cx="7" cy="-8" r="8.5"/><circle cx="0" cy="4" r="9"/></g><path d="M-6 -2Q0 -10 6 -2Q7 6 0 7Q-7 6 -6 -2ZM-2 -2Q0 -5 3 -1" fill="#ffd0dc" stroke="${d}" stroke-width="1.4"/>`);
const duck = (x, y, s, male, flip = 1) => at(x, y, s, male
  ? '<path d="M-22 0Q-20 14 2 14Q22 14 24 2Q14 6 6 -2Q-6 -10 -22 0Z" fill="#f3b15e" stroke="#a35a1f" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 0Q8 -16 20 -18Q18 -8 22 0Z" fill="#f27a2c" stroke="#a35a1f" stroke-width="1.6"/><path d="M-24 4Q-16 14 -4 12Q-10 2 -10 -4Z" fill="#7a5bb0"/><circle cx="-18" cy="-9" r="8.5" fill="#fff2dc" stroke="#a35a1f" stroke-width="1.6"/><path d="M-25 -13Q-18 -23 -7 -14Q-6 -8 -8 -4Q-14 -12 -25 -13Z" fill="#3f9384" stroke="#246258" stroke-width="1.3"/><path d="M-26 -9L-33 -6L-26 -5Z" fill="#e8434a"/><circle cx="-20" cy="-8" r="1.7" fill="#3b3355"/>'
  : '<path d="M-22 0Q-20 14 2 14Q22 14 25 1Q14 5 6 -2Q-6 -9 -22 0Z" fill="#b9a893" stroke="#75634f" stroke-width="1.8" stroke-linejoin="round"/><g fill="#efe6d6"><circle cx="-8" cy="6" r="1.7"/><circle cx="-2" cy="9" r="1.7"/><circle cx="-14" cy="8" r="1.7"/></g><path d="M4 2Q14 0 20 5Q12 9 4 7Z" fill="#8f7d69"/><circle cx="-18" cy="-9" r="8.2" fill="#c9bba8" stroke="#75634f" stroke-width="1.6"/><path d="M-26 -9L-32 -6L-26 -5Z" fill="#8f8a92"/><circle cx="-20" cy="-8" r="3" fill="#fff"/><circle cx="-20" cy="-8" r="1.7" fill="#3b3355"/>', flip);
/** Le sceau rouge du peintre, avec le caractère « fleur » (花). */
const seal = (x, y, s) => at(x, y, s, '<rect x="-15" y="-15" width="30" height="30" rx="5" fill="#d23c3a"/><path d="M-10 -8H10M-4 -11V-5M4 -11V-5M-4 -3Q-6 3 -10 5M-6.5 2V11M8 -1Q4 3 0 4M1 -3V6Q1 10 5 10H9V6" fill="none" stroke="#fff6e6" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>');

// ---------- Instruments, posés debout (base en 0,0), pour les décors et les souvenirs ----------
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
/** Guzheng : 21 cordes, et 21 chevalets en diagonale, comme un vol d'oies. */
const GUZHENG = `<path d="M-23 -4Q0 3 23 -4L20 -148Q0 -156 -20 -148Z" fill="#c98a52" stroke="#6d3d22" stroke-width="2.4" stroke-linejoin="round"/><path d="M-22 -14Q0 -8 22 -14L23 -4Q0 3 -23 -4ZM-20.4 -136Q0 -143 20.4 -136L20 -148Q0 -156 -20 -148Z" fill="#6d3d22"/><path d="${many(21, (i) => `M${(-17.5 + i * 1.75).toFixed(2)} -13V-138`)}" stroke="#fff3d6" stroke-width=".62"/><g fill="#fffaf0" stroke="#5a3019" stroke-width=".5">${many(21, (i) => `<path d="M${(-17.5 + i * 1.75).toFixed(2)} ${(-112 + i * 3.9).toFixed(1)}l-1.6 3.6h3.2Z"/>`)}</g><path d="M-9 -4Q0 -8 9 -4" stroke="#ffcf4a" stroke-width="1.8" fill="none"/>`;
/** Guqin : sept cordes sur une table de laque, étroite à la taille, et treize points de nacre sur le bord. */
const GUQIN = `<path d="M-15 0Q-17 -34 -14 -46Q-18 -52 -16 -64L-15 -104Q-19 -110 -17 -120L-16 -146Q0 -154 16 -146L17 -120Q19 -110 15 -104L16 -64Q18 -52 14 -46Q17 -34 15 0Q0 5 -15 0Z" fill="#5b2f2a" stroke="#2f1719" stroke-width="2.4" stroke-linejoin="round"/><path d="M-13 -136Q0 -141 13 -136V-131Q0 -136 -13 -131Z" fill="#c79a55"/><path d="${many(7, (i) => `M${(-7.5 + i * 2.9).toFixed(1)} -133V-2`)}" stroke="#ffeec8" stroke-width=".9"/><g fill="#fff7de">${many(13, (i) => { const d = Math.abs(i - 6); return `<circle cx="-11.6" cy="${(-67 + Math.sign(i - 6) * (d * 11.5 - d * d * 0.32)).toFixed(1)}" r="${i === 6 ? 2 : 1.45}"/>`; })}</g>`;
/** Erhu : deux cordes, deux chevilles d'un même côté, une petite caisse, et l'archet pris entre les cordes. */
const ERHU = '<path d="M-19 -2L-16 -30H16L19 -2Q0 4 -19 -2Z" fill="#a3512f" stroke="#5f2a18" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="0" cy="-16" rx="13" ry="12" fill="#efe0bd" stroke="#5f2a18" stroke-width="1.8"/><path d="M-6 -21q6 4 12 0M-7 -15q7 4 14 0M-6 -9q6 4 12 0" fill="none" stroke="#bba271" stroke-width="1.3"/><path d="M-2.6 -29V-146Q-2 -152 5 -153Q9 -152 8 -148Q3 -148 2.8 -142V-29Z" fill="#a3512f" stroke="#5f2a18" stroke-width="1.8" stroke-linejoin="round"/><path d="M2 -134H-19M2 -119H-19" stroke="#5f2a18" stroke-width="4.6" stroke-linecap="round"/><path d="M-13 -134H-19M-13 -119H-19" stroke="#ffcf4a" stroke-width="2.2" stroke-linecap="round"/><path d="M-3.4 -132L-2.8 -16M3.6 -118L2.8 -16" stroke="#fff7e2" stroke-width="1.5"/><path d="M-5 -96H5" stroke="#ffcf4a" stroke-width="2.6" stroke-linecap="round"/><path d="M-30 -52Q4 -64 40 -49" fill="none" stroke="#8a5a34" stroke-width="3" stroke-linecap="round"/><path d="M-29 -50L39 -46" stroke="#fffaf0" stroke-width="2.4"/>';
/** Pipa : une poire de bois, quatre cordes, des frettes. */
const PIPA = `<path d="M-23 -26Q-25 -2 0 0Q25 -2 23 -26Q19 -58 7 -80H-7Q-19 -58 -23 -26Z" fill="#e0a860" stroke="#7a4a22" stroke-width="2.4" stroke-linejoin="round"/><path d="M-6 -78L-5 -112Q-4 -124 8 -126Q12 -122 7 -118Q5 -114 5.4 -108L6 -78Z" fill="#8a4a2a" stroke="#4f2816" stroke-width="2" stroke-linejoin="round"/><path d="M-5 -108H-14M-5 -100H-14M5 -104H14M5 -96H14" stroke="#4f2816" stroke-width="3" stroke-linecap="round"/><path d="${[-86, -78, -70, -63, -56, -50, -44].map((y, i) => `M${-6 - i * 0.9} ${y}H${6 + i * 0.9}`).join('')}" stroke="#fff3d6" stroke-width="1.9" stroke-linecap="round"/><path d="M-10 -14H10" stroke="#7a4a22" stroke-width="3.4" stroke-linecap="round"/><path d="M-4 -110L-6 -14M-1.4 -110L-2 -14M1.4 -110L2 -14M4 -110L6 -14" stroke="#fffaf0" stroke-width=".9"/>`;
const gong = (kind, x, y, s) => at(x, y, s, `<g transform="translate(-60 -68)">${GONG[kind]}</g>`);
const mallet = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0V34" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/><rect x="-8" y="-12" width="16" height="17" rx="6" fill="#d94a44" stroke="#8f2b2b" stroke-width="2"/></g>`;
/** Théière et tasse. */
const TEAPOT = '<path d="M-24 -8Q-26 -30 0 -31Q26 -30 24 -8Q20 2 0 2Q-20 2 -24 -8Z" fill="#b4573c" stroke="#6f2d1c" stroke-width="2.2"/><path d="M-22 -16Q-36 -18 -39 -31L-33 -32Q-30 -24 -20 -24Z" fill="#b4573c" stroke="#6f2d1c" stroke-width="2.2" stroke-linejoin="round"/><path d="M22 -24Q38 -26 37 -14Q34 -5 22 -7" fill="none" stroke="#6f2d1c" stroke-width="6.4" stroke-linecap="round"/><path d="M22 -24Q38 -26 37 -14Q34 -5 22 -7" fill="none" stroke="#b4573c" stroke-width="2.8" stroke-linecap="round"/><path d="M-12 -30Q0 -38 12 -30Z" fill="#c96c4e" stroke="#6f2d1c" stroke-width="2"/><circle cx="0" cy="-38" r="3.6" fill="#c96c4e" stroke="#6f2d1c" stroke-width="1.8"/><path d="M-15 -20Q-12 -26 -4 -27" fill="none" stroke="#e59a7c" stroke-width="3" stroke-linecap="round"/>';
const cup = (x, y, s) => at(x, y, s, '<path d="M-11 -14H11Q10 0 0 1Q-10 0 -11 -14Z" fill="#fffaf0" stroke="#3f77a8" stroke-width="2"/><ellipse cx="0" cy="-14" rx="11" ry="3.4" fill="#d9b45c" stroke="#3f77a8" stroke-width="1.8"/><path d="M-6 -7q3 -3 6 0t6 0" fill="none" stroke="#3f77a8" stroke-width="1.5"/>');

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
const both = (inner) => `${inner}<g transform="translate(120 0) scale(-1 1)">${inner}</g>`;
/** Un ver à soie dodu : ses anneaux, sa petite corne au bout, et une feuille déjà entamée. */
const sisi = {
  name: 'Sisi', body: '#fffaf0',
  back: '<path d="M114 46Q122 40 118 31" fill="none" stroke="#b08a5f" stroke-width="4" stroke-linecap="round"/><g fill="#ffeccb" stroke="#a89a86" stroke-width="2.4"><circle cx="113" cy="53" r="8.4"/><circle cx="112" cy="69" r="11.4"/><circle cx="103" cy="90" r="18"/></g><path d="M103 63Q112 69 122 63M96 76Q108 82 119 78" fill="none" stroke="#dcbb88" stroke-width="2.6" stroke-linecap="round"/><g fill="#e6cda4" stroke="#a89a86" stroke-width="1.6"><ellipse cx="112" cy="107" rx="4.8" ry="3.6"/><ellipse cx="101" cy="108" rx="4.8" ry="3.6"/></g>',
  extra: '<g fill="none" stroke="#ecdfc6" stroke-width="3" stroke-linecap="round"><path d="M22 58Q60 43 98 58"/><path d="M19 95Q60 108 101 95"/></g><g fill="none" stroke="#a8764a" stroke-width="3" stroke-linecap="round"><path d="M36 57Q43 51 51 56M69 56Q77 51 84 57"/></g><path d="M47 41Q51 36 55 40M65 40Q69 36 73 41" fill="none" stroke="#c9a878" stroke-width="3" stroke-linecap="round"/>',
  front: '<path d="M8 96Q2 78 16 70Q34 72 41 86Q44 94 39 100Q35 95 31 100Q27 95 23 101Q14 104 8 96Z" fill="#79c465" stroke="#3f8a44" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 77Q22 84 33 95M18 81L15 90M24 86L30 81" fill="none" stroke="#3f8a44" stroke-width="1.7" stroke-linecap="round"/><g fill="#fff6e4" stroke="#a89a86" stroke-width="1.8"><circle cx="43" cy="93" r="5"/><circle cx="36" cy="103" r="4.6"/></g>',
};
/** Un canard mandarin : la huppe, le grand sourcil blanc, les « favoris » orange, et ses deux voiles dressées. */
const yaya = {
  name: 'Yaya', body: '#fff6e6',
  back: `${both('<path d="M24 94Q-4 84 0 40Q18 46 32 74Z" fill="#f58a34" stroke="#a4511a" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 50Q11 72 24 86" fill="none" stroke="#ffd39a" stroke-width="3.4" stroke-linecap="round"/>')}<path d="M36 42Q30 10 64 3Q96 0 113 20Q102 19 95 24Q108 30 109 44Q96 37 84 42Z" fill="#c8622c" stroke="#7d3514" stroke-width="2.2" stroke-linejoin="round"/><path d="M44 38Q44 15 67 11Q84 9 97 17Q82 20 78 38Z" fill="#2f8f7c"/>`,
  extra: `<path d="M50 66Q45 46 38 34Q60 26 82 34Q75 46 70 66Q60 60 50 66Z" fill="#c8622c"/><path d="M55 62Q52 44 47 32Q60 28.5 73 32Q68 44 65 62Q60 59 55 62Z" fill="#2f8f7c"/><path d="M17 86Q24 104 60 107Q96 104 103 86Q88 96 60 96Q32 96 17 86Z" fill="#7a5bb0"/><path d="M26 95Q32 101 41 103M94 95Q88 101 79 103" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>${both('<g fill="#f58a34" stroke="#a4511a" stroke-width="1.2" stroke-linejoin="round"><path d="M30 79Q22 71 8 73Q16 81 30 81Z"/><path d="M30 81.5Q20 78.5 8 83.5Q18 89.5 31 84.5Z"/><path d="M31 85Q22 86 13 94Q25 96 33 88Z"/></g>')}`,
  front: '<path d="M51 73Q60 68 69 73Q78 79 77 86Q74 93 60 94Q46 93 43 86Q42 79 51 73Z" fill="#ee5a4c" stroke="#a02d28" stroke-width="2.2" stroke-linejoin="round"/><path d="M45 85Q60 91.5 75 85" fill="none" stroke="#a02d28" stroke-width="1.8" stroke-linecap="round"/><path d="M53 80.5Q60 76 67 80.5Q66 87.4 60 87.6Q54 87.4 53 80.5Z" fill="#ffd9cf"/><circle cx="53" cy="76.6" r="1.4" fill="#a02d28"/><circle cx="67" cy="76.6" r="1.4" fill="#a02d28"/>',
};
/** Un rhinopithèque doré : visage bleu, nez retroussé, et une coiffe d'opéra à longues plumes de faisan. */
const feather = '<path d="M50 27Q34 -4 2 6" fill="none" stroke="#7a4a22" stroke-width="7.4" stroke-linecap="round"/><path d="M50 27Q34 -4 2 6" fill="none" stroke="#f1c27a" stroke-width="4.4" stroke-linecap="round"/><path d="M44 15L39 19M36 8L33 13M27 4L25 9.5M17 3L17 9M8 4L9 9" stroke="#7a4a22" stroke-width="2.4" stroke-linecap="round"/>';
const jinjin = {
  name: 'Jinjin', body: '#f3ac45',
  back: `<path d="M94 96Q122 98 117 74Q113 62 104 67" fill="none" stroke="#a4681a" stroke-width="10" stroke-linecap="round"/><path d="M94 96Q122 98 117 74Q113 62 104 67" fill="none" stroke="#f3ac45" stroke-width="6" stroke-linecap="round"/>${both(feather)}${both('<circle cx="17" cy="66" r="8" fill="#f3ac45" stroke="#a4681a" stroke-width="2.2"/><circle cx="17.5" cy="66" r="3.8" fill="#a9cdea"/>')}`,
  extra: `<path d="M60 58Q48 48 34 55Q24 66 32 80Q40 96 60 97Q80 96 88 80Q96 66 86 55Q72 48 60 58Z" fill="#b5d6ef" stroke="#7fa9cc" stroke-width="1.8"/>${both('<path d="M20 86L13 90M22 93L16 99M29 100L25 106" stroke="#a4681a" stroke-width="2.4" stroke-linecap="round"/>')}<path d="M46 86Q48 77 60 77Q72 77 74 86Q73 97 60 98Q47 97 46 86Z" fill="#fbdcd0"/>`,
  front: `<path d="M55.5 73Q55 67 58.5 69.5M64.5 73Q65 67 61.5 69.5" fill="none" stroke="#4d7ba3" stroke-width="2.6" stroke-linecap="round"/><path d="M28 49Q60 27 92 49L88 38Q60 16 32 38Z" fill="#d94a44" stroke="#8f2b2b" stroke-width="2.2" stroke-linejoin="round"/><path d="M29 46Q60 25 91 46" fill="none" stroke="#ffcf4a" stroke-width="3"/><g stroke="#8a5a1c" stroke-width="1.4"><circle cx="60" cy="27" r="7.4" fill="#ffcf4a"/><circle cx="60" cy="27" r="3.4" fill="#3f93b8"/><g fill="#fff6e6"><circle cx="42" cy="31" r="4.4"/><circle cx="78" cy="31" r="4.4"/><circle cx="31" cy="40" r="3.6"/><circle cx="89" cy="40" r="3.6"/></g></g>`,
};
/** Un buffle d'eau : deux grandes cornes en croissant, des oreilles tombantes, et un brin d'herbe à mâcher. */
const niuniu = {
  name: 'Niuniu', body: '#9a9db0',
  back: both('<path d="M36 40C10 44 -8 26 2 2C6 -2 9 1 8 6C8 22 24 28 46 28Z" fill="#6a6478" stroke="#423d52" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 24Q16 34 32 35M5 14Q9 24 16 28" fill="none" stroke="#8f89a0" stroke-width="2" stroke-linecap="round"/><path d="M24 54Q4 48 -1 60Q6 74 22 68Z" fill="#878aa0" stroke="#5d6074" stroke-width="2.2" stroke-linejoin="round"/><path d="M18 57Q8 55 5 60Q10 66 18 64Z" fill="#dba9ae"/>'),
  extra: '<path d="M50 32Q52 44 47 50M60 30Q61 45 59 52M70 32Q69 44 74 49" fill="none" stroke="#6a6d82" stroke-width="4" stroke-linecap="round"/><path d="M34 60Q43 55 53 61M67 61Q77 55 86 60" fill="none" stroke="#6a6d82" stroke-width="2.4" stroke-linecap="round"/><path d="M35 89Q36 73 60 72Q84 73 85 89Q84 103 60 104Q36 103 35 89Z" fill="#d3cbd3" stroke="#6a6d82" stroke-width="2"/><ellipse cx="53.5" cy="77" rx="3.2" ry="2.3" fill="#6a6478"/><ellipse cx="66.5" cy="77" rx="3.2" ry="2.3" fill="#6a6478"/>',
  front: '<path d="M67 89Q86 96 104 86" fill="none" stroke="#5fa24c" stroke-width="3" stroke-linecap="round"/><path d="M92 92Q96 84 106 78Q106 88 97 91Z" fill="#79c465" stroke="#3f8a44" stroke-width="1.6" stroke-linejoin="round"/>',
};
/** Une pie bleue (calotte noire, ailes d'azur, très longue queue) qui ne sait pas faire simple : ruban, grelot, pivoine. */
const huahua = {
  name: 'Huahua', body: '#fbf6ee',
  back: '<path d="M84 102Q106 86 108 30Q116 18 124 30Q124 92 96 109Z" fill="#4f9bd9" stroke="#23456e" stroke-width="2.2" stroke-linejoin="round"/><path d="M108.2 34Q109 24 116 23Q123 24 123.6 34Q116 40 108.2 34Z" fill="#fff"/><path d="M116 40Q114 82 94 102" fill="none" stroke="#23456e" stroke-width="1.7" opacity=".6"/>',
  extra: '<path d="M16.5 70Q18 30 60 30Q102 30 103.5 70Q94 57 80 60Q68 62 60 71Q52 62 40 60Q26 57 16.5 70Z" fill="#343a62"/>',
  front: `<path d="M20 76Q2 84 6 105Q20 102 29 91ZM100 76Q118 84 114 105Q100 102 91 91Z" fill="#6fb1e6" stroke="#23456e" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 98Q17 93 20 85M111 98Q103 93 100 85" fill="none" stroke="#fffdf6" stroke-width="3.4" stroke-linecap="round"/><path d="M52 76Q60 71 68 76L61 89Q60 91 59 89Z" fill="#4a4660" stroke="#2c2a40" stroke-width="2" stroke-linejoin="round"/><path d="M55 79.5Q60 82 65 79.5" stroke="#8a86a4" stroke-width="1.5" fill="none"/><path d="M29 94Q60 108 91 94" fill="none" stroke="#d94a44" stroke-width="4.6" stroke-linecap="round"/><circle cx="60" cy="102" r="5.6" fill="#ffcf4a" stroke="#a87412" stroke-width="1.8"/><path d="M57 103H63" stroke="#a87412" stroke-width="1.6"/>${peony(78, 32, 0.92)}${flower('jasmin', 58, 27, 7.5)}`,
};
/** Une sauterelle chanteuse : très longues antennes, ailes repliées, et deux grandes pattes prêtes à bondir. */
const guoguo = {
  name: 'Guoguo', body: '#a5d152', belly: '#eef7cf',
  back: `${both('<path d="M26 92L2 50" stroke="#567f1f" stroke-width="10" stroke-linecap="round"/><path d="M26 92L2 50" stroke="#8cbc3b" stroke-width="6" stroke-linecap="round"/><path d="M2 50L-1 104" stroke="#567f1f" stroke-width="5.4" stroke-linecap="round"/><path d="M2 50L-1 104" stroke="#a5d152" stroke-width="2.6" stroke-linecap="round"/>')}<path d="M34 52Q26 16 60 12Q94 16 86 52Z" fill="#7a9b3a" stroke="#4d6b1c" stroke-width="2.2"/><path d="M60 13V44M46 20Q44 32 46 44M74 20Q76 32 74 44" stroke="#4d6b1c" stroke-width="1.5" fill="none" opacity=".7"/>`,
  extra: '<path d="M36 56Q44 51 52 56M68 56Q76 51 84 56" fill="none" stroke="#6f9a2a" stroke-width="2.6" stroke-linecap="round"/>',
  front: both('<path d="M53 34Q44 4 10 -2" fill="none" stroke="#567f1f" stroke-width="2.6" stroke-linecap="round"/><circle cx="53" cy="35" r="3.4" fill="#8cbc3b" stroke="#567f1f" stroke-width="1.6"/><path d="M52 88Q46 94 49 99" fill="none" stroke="#567f1f" stroke-width="2.4" stroke-linecap="round"/>'),
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const digit = (d, x, y, c) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="var(--font), sans-serif" font-size="17" font-weight="800" fill="${c}">${d}</text>`;
const ICON = {
  chiffres: icon(`<path d="M12 8H52V56H12Z" fill="#fffaf0" stroke="#b9a06c" stroke-width="2.2"/><path d="M8 5H56V11H8ZM8 53H56V59H8Z" fill="#8a4a2a" stroke="#5a2c18" stroke-width="1.8" stroke-linejoin="round"/>${digit(1, 21, 29, '#e05252')}${digit(2, 32, 29, '#e2852a')}${digit(3, 43, 29, '#cfa213')}${digit(5, 26, 48, '#3b93dd')}${digit(6, 39, 48, '#8463e0')}`),
  cloche: icon(at(32, 20, 1.18, bell(0, 0, 1))),
  gong: icon(`${gong('cang', 28, 35, 0.52)}${mallet(50, 38, 0.6, 28)}`),
  guqin: icon(`<g transform="translate(12 60) rotate(38) scale(.45)">${GUQIN}</g>`),
  branche: icon(`<path d="M5 53Q22 50 32 36Q42 22 59 13" fill="none" stroke="#6a4630" stroke-width="5" stroke-linecap="round"/><path d="M5 53Q22 50 32 36Q42 22 59 13M30 39Q42 41 48 50" fill="none" stroke="#8f654b" stroke-width="3" stroke-linecap="round"/>${flower('prunier', 19, 41, 11)}${flower('jasmin', 47, 49, 10)}${flower('lotus', 40, 20, 13)}${at(57, 13, 0.42, BLOOM.bouton)}`),
  erhu: icon(`<g transform="translate(23 61) rotate(17) scale(.375)">${ERHU}</g>`),
};

// ---------- Musique (mélodies composées pour l'appli) ----------
const rest = (beats) => Object.assign([], { beats });
const part = (instrument, notes, vel = 0.75) => ({ instrument, notes, vel });
const down = (notes, d = 12) => Object.assign(notes.map((n) => ({ ...n, midi: n.midi - d, ...(n.to != null && { to: n.to - d }) })), { beats: notes.beats });
const up = (notes) => down(notes, -12);
const only = (instrument, text, pulse = 0.3, vel = 0.78) => ({ pulse, parts: [part(instrument, tune(text), vel)] });
/** Une cascade de cordes, du haut en bas (ou de bas en haut) : le geste préféré du guzheng. */
const FIVE = [48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];
const sweep = (from, count, way = -1, len = 0.25) => { const a = FIVE.indexOf(from); return Object.assign(Array.from({ length: count }, (_, i) => ({ midi: FIVE[a + way * i], at: i * len, len: 3, vel: 0.5 + (0.4 * i) / count })), { beats: count * len }); };
/** Un accord de sheng : la note, sa quinte (ou sa quarte), et l'octave. */
const breath = (roots, len) => Object.assign(roots.flatMap((r, i) => [r, ...(r % 12 === 4 ? [r + 5] : [r + 7]), r + 12].map((midi) => ({ midi, at: i * len, len: len * 0.98 }))), { beats: roots.length * len });

// Étape 1 : l'air du jardin, droit puis avec la main gauche.
const GARDEN = tune('E4:2 G4 A4 G4:2 E4:2 | D4:2 E4 G4 E4:4 | A4:2 C5 A4 G4:2 E4:2 | D4:2 E4 D4 C4:4');
const GARDEN_BENT = tune('D4~E4:2 G4 A4 G4:2 E4:2 | D4:2 E4 G4 D4~E4:4 | A4:2 C5 A4 G4:2 E4:2 | D4:2 E4 D4 C4:4');

// Étape 4 : ce que raconte le guqin. L'oreille a des indices : grave ou aigu, lent ou rapide, lié ou piqué.
const IMAGES = {
  montagne: ['C3:4 G3:4 | C4:6 G3:2 | D3:4 A3:4 | C3:7', 'D3:4 A3:4 | G3:2 C4:6 | G2:4 D3:4 | C3:7', 'C3:3 C4:5 | A2:4 E3:4 | G3:5 D3:3 | C3:7'],
  riviere: ['E3 G3 A3 C4 D4 C4 A3 G3 | A3 C4 D4 E4 D4 C4 A3 C4 | A3 G3 E3 G3 A3 G3 E3 D3 | E3 G3 E3 D3 C3:4', 'C4 A3 G3 A3 C4 D4 E4 D4 | C4 D4 C4 A3 G3 A3 G3 E3 | G3 A3 C4 A3 G3 E3 D3 E3 | G3 A3 G3 E3 D3:4', 'G3 A3 C4 D4 E4 G4 E4 D4 | C4 D4 E4 D4 C4 A3 G3 A3 | C4 A3 G3 E3 G3 E3 D3 C3 | D3 E3 G3 A3 G3:4'],
  pluie: ['G4 - G4 - | G4 G4 - A4 | - G4 - E4 | E4 E4 - G4 | - G4 G4 - | A4 - G4 - | E4 - - -', 'A4 - - A4 | - A4 G4 - | G4 G4 - - | E4 - G4 G4 | - A4 - A4 | A4 - G4 - | G4 - - -', 'E4 E4 - G4 | - G4 - G4 | A4 - A4 - | - G4 G4 - | E4 - E4 - | G4 - - G4 | E4 - - -'],
  lune: ['G5:4 C5:4 | E5:3 D5:3 C5:2 | G4:4 C5:4 | G5:7', 'C5:4 G5:4 | A5:3 G5:5 | E5:4 D5:4 | C5:7', 'E5:4 G5:4 | C5:3 D5:5 | G5:3 E5:5 | C5:7'],
};
const PULSE = { montagne: 0.36, riviere: 0.17, pluie: 0.2, lune: 0.34 };
const seen = (id, text) => ({ pulse: PULSE[id], parts: [part(id === 'lune' ? 'chinePerle' : 'guqin', id === 'pluie' ? Object.assign(tune(text).map((n) => ({ ...n, len: 0.4 })), { beats: tune(text).beats }) : tune(text), id === 'montagne' ? 0.95 : id === 'pluie' ? 0.8 : 0.78)] });
/** Deux images à la suite, avec un silence entre les deux. */
function thenSee(a, b) {
  const stretch = (id, text) => { const k = PULSE[id] / 0.1; const s = seen(id, text).parts[0]; return { ...s, notes: Object.assign(s.notes.map((n) => ({ ...n, at: n.at * k, len: n.len * k })), { beats: s.notes.beats * k }) }; };
  const first = stretch(...a);
  const second = stretch(...b);
  return { pulse: 0.1, parts: [first, { ...second, notes: join(rest(first.notes.beats + 8), second.notes) }] };
}
const oneOf = (list) => list[Math.floor(Math.random() * list.length)];
const PAIRS = [['montagne', 'riviere'], ['riviere', 'montagne'], ['pluie', 'lune'], ['lune', 'riviere'], ['montagne', 'pluie']];
const SIGNS = { montagne: ['山', 'la montagne', '#5b8f7a'], riviere: ['水', 'la rivière', '#3f93c8'], pluie: ['雨', 'la pluie', '#7d84b8'], lune: ['月', 'la lune', '#d9a62e'] };
const CLUES = {
  montagne: 'Grave, lent, avec de grands pas d’une note à l’autre : qu’est-ce qui est très grand, et ne bouge pas ?',
  riviere: 'Les notes se suivent sans jamais s’arrêter, vers le haut, vers le bas : qu’est-ce qui coule comme ça ?',
  pluie: 'De petites notes sèches, qui se répètent, toc, toc-toc : qu’est-ce qui tombe comme ça ?',
  lune: 'Très aigu, très calme, comme une clochette : qu’est-ce qui brille tout là-haut, la nuit ?',
};

// Étape 5 : une mélodie nue, et ses fleurs.
const BRANCH = [64, 67, 69, 67, 64, 62, 60];
const bare = (list) => singBranch(list, list.map(() => 'bouton'));
const TEA = tune('E4:4 G4:4 | A4:4 G4:4 | E4:4 D4:4 | C4:8');
/** « Mo Li Hua », air traditionnel, noté en croches (sources : docs/aventures/chine.md). */
export const JASMINE = tune(`E4:2 E4 G4 A4 C5 C5 A4 | G4:2 G4 A4 G4:2 -:2 | E4:2 E4 G4 A4 C5 C5 A4 | G4:2 G4 A4 G4:2 -:2
  | G4:2 G4:2 G4:2 E4 G4 | A4:2 A4:2 G4:4 | E4:2 D4 E4 G4:2 E4 D4 | C4:2 C4 D4 C4:4
  | E4 D4 C4 E4 D4:3 E4 | G4:2 A4 C5 G4:4 | D4:2 E4 G4 D4 E4 C4 A3 | G3:4 A3:2 C4:2 | D4:3 E4 C4 D4 C4 A3 | G3:6 -:2`);

// Étape 6 : quatre petites phrases. À chaque retour, la mélodie fleurit un peu plus.
const STRAIGHT = ['E4:2 G4 A4 G4:4', 'E4:2 D4 E4 G4:4', 'E4:2 G4 A4 G4:4', 'E4 D4 E4 D4 C4:4'].map(tune);
const TURNING = ['E4:2 G4 A4 G4:4', 'E4:2 D4 E4 G4:4', 'D5:2 C5 A4 D5:4', 'A4 G4 E4 D4 C4:4'].map(tune);
/**
 * Trois tours : la mélodie nue à l'erhu ; quelques fleurs ; puis toutes les fleurs, ensemble.
 * La mélodie de l'enfant reste toujours là, dessous.
 */
function flourish(phrases, layers) {
  const line = join(...phrases);
  const n = line.beats;
  const has = (id) => layers.has(id);
  const parts = [part('erhu', join(line, line, line), 0.62)];
  if (has('guzheng')) parts.push(part('guzheng', join(rest(n - 2), sweep(60, 8, 1), down(bloom(line, 0)), down(bloom(line, 1)), sweep(84, 14)), 0.5));
  if (has('dizi')) parts.push(part('dizi', join(rest(n), up(bloom(line, 1)), up(bloom(line, 2))), 0.42));
  if (has('pipa')) parts.push(part('pipa', join(rest(2 * n), bloom(line, 2)), 0.5));
  if (has('sheng')) {
    // Un accord par demi-phrase, bâti sur la première note qu'on y entend.
    const roots = Array.from({ length: n / 4 }, (_, i) => { const m = line.filter((x) => x.at <= i * 4).at(-1).midi % 12; return 48 + m; });
    parts.push(part('sheng', join(rest(n), breath([...roots, ...roots], 4), breath([48], 4)), 0.3));
  }
  if (has('gongs')) {
    const beat = 'X-x-X-x-';
    parts.push(part('chineBan', join(rest(n), hits(beat.repeat(n / 4))), 0.34), part('chineGong', join(rest(n), ...Array.from({ length: n / 4 }, (_, i) => hits(i % 2 ? '----x-x-' : '----x---')), hits('X')), 0.36));
  }
  return { pulse: 0.29, parts };
}

const COLORS = { murier: '#4f9d4a', etang: '#2f8fb0', theatre: '#cf4a40', cascade: '#5a74b8', the: '#c2558a', pavillon: '#b98016' };

// ---------- Décors : le papier, la peinture à l'encre, et ce qui est déjà en couleurs ----------
const PAPER = '#f9f3e4';
const scene = (n, draw, props) => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="${PAPER}"/>${paint(n, (P) => `<rect width="680" height="240" fill="${P.sky}"/>${draw(P)}`)}${props}</svg>`;

/** « 2 400 » et « 简谱 » ne se laissent pas séparer au bout d'une ligne (sauf dans les dessins). */
const solid = (text) => (text.startsWith('<') ? text : text.replace(/(\d) (?=\d{3})/g, '$1\u00a0').replace(/([\u4e00-\u9fff])(?=[\u4e00-\u9fff)])/g, '$1\u2060').replace(/\((?=[\u4e00-\u9fff])/g, '(\u2060'));
const tidy = (x, key) => (typeof x === 'string' ? (['id', 'type', 'actor', 'notes', 'score', 'lines'].includes(key) ? x : solid(x)) : Array.isArray(x) ? x.map((y) => tidy(y, key)) : x && Object.getPrototypeOf(x) === Object.prototype ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ['score', 'notes', 'lines', 'music', 'creature', 'actor'].includes(k) ? v : tidy(v, k)])) : x);

export default tidy({
  id: 'chine', title: 'Le rouleau aux mille fleurs', subtitle: 'Voyage en Chine, dans une peinture à l’encre', color: '#1f9a78',
  // Un rouleau à demi ouvert, avec une fleur à cinq pétales : les cinq notes.
  icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 9H38V39H10Z" fill="currentColor" opacity=".45"/><path d="M8 5Q12 5 12 9V39Q12 43 8 43Q4 43 4 39V9Q4 5 8 5ZM40 5Q44 5 44 9V39Q44 43 40 43Q36 43 36 39V9Q36 5 40 5Z" fill="currentColor"/><g transform="translate(24 24)" fill="currentColor">${[0, 72, 144, 216, 288].map((a) => `<path d="M0 -2Q-6.4 -7 0 -12.5Q6.4 -7 0 -2Z" transform="rotate(${a})"/>`).join('')}</g></svg>`,
  intro: 'Dans une vieille maison de thé dort un long rouleau de papier. Une peintre, Mo, y a tracé des montagnes et de l’eau, à l’encre pâle. Mais pas une couleur, pas une fleur ! Sur le bord, elle a écrit : « Les couleurs sont dans la musique. » {ami} et toi, vous entrez dans la peinture. Attention, un rouleau se lit de droite à gauche !',
  outro: 'Le rouleau a retrouvé toutes ses couleurs, et ses mille fleurs. Regarde en bas : un sceau rouge vient d’apparaître. C’est le tien ! Tu peux rejouer chaque étape, et composer une autre mélodie quand tu veux.',
  music: {
    level: 0.9, mode: 'chineModeGong', tonic: 60, bar: 8, pulse: 0.32, rest: [5, 10], leads: [['guzheng', 0.3], ['dizi', 0.13]], kinds: ['seul', 'berce', 'duo', 'calme'],
    ostinato: [{ instrument: 'guzheng', vel: 0.15, octave: -12, cell: '1 4 6 4 5 4 6 4' }],
    pad: { kind: 'souffle', chords: [[1, 4], [5, 8], [4, 7], [1, 4]], octave: -12, vel: 0.1 },
    cells: ['3:2 4 5 4:4', '5:2 6 5 4:2 3:2', '2:2 3 4 3:4', '3 2 3 4 5:4', '6:3 5 4:4', '4 3 2 3 1:4', '5 4 3 2 1:4', '2:3 3 1:4'],
    steps: {
      etang: { leads: [['bianzhong', 0.24], ['dizi', 0.12]], kinds: ['seul', 'calme', 'echo'], ostinato: [], cells: ['1:2 3:2 4:4', '5:2 6:2 5:4', '4:2 3:2 5:4', '3:3 4 1:4', '6:2 5:2 3:4', '5:2 3:2 1:4', '4 3 2:2 1:4'] },
      theatre: { leads: [['pipa', 0.26], ['dizi', 0.13]], kinds: ['marche', 'duo', 'trois'], pulse: 0.28, ostinato: [{ instrument: 'chineBan', vel: 0.05, hits: 'X---x---' }, { instrument: 'pipa', vel: 0.1, octave: -12, cell: '1:2 4:2 1:2 4:2' }], cells: ['3 4 5 4 3:2 5:2', '6 5 4 5 4:4', '2 3 4:2 3:4', '5 6 5 4 3:4', '4:2 5 4 2:4', '6:2 7 6 5:4', '4 3 2 3 1:4', '3 2 1 2 1:4', '5 4 3 2 1:4'] },
      cascade: { mode: 'chineModeYu', tonic: 57, pulse: 0.36, leads: [['guqin', 0.21]], kinds: ['seul', 'calme'], ostinato: [], pad: { kind: 'souffle', chords: [[1, 4], [3, 6], [4, 7], [1, 4]], octave: -12, vel: 0.08 }, cells: ['1:4 4:4', '5:2 4:2 3:4', '6:3 5 4:4', '3:2 4:2 5:4', '4:2 3:2 1:4', '2:3 3 1:4', '4:4 1:4'] },
      the: { mode: 'chineModeZhi', tonic: 55, leads: [['dizi', 0.13], ['pipa', 0.24], ['erhu', 0.12]], kinds: ['duo', 'trois', 'berce'], ostinato: [{ instrument: 'pipa', vel: 0.09, cell: '1 4 6 4 1 4 6 4' }], cells: ['4 5 6:2 5 4 3:2', '3:2 4 5 4:4', '6 7 6 5 4:4', '5 4 3 4 5:4', '4 3 2 3 1:4', '2 3 2 0 1:4', '3 4 3 2 1:4'] },
      pavillon: { leads: [['erhu', 0.14], ['guzheng', 0.3]], kinds: ['seul', 'berce', 'duo'], cells: ['3:2 4 5 4:4', '5:3 6 5:4', '6:2 7 6 5:4', '4:2 3 4 2:4', '3 2 3 4 3:4', '4 3 2:2 1:4', '2:2 3 2 1:4', '5 4 2 3 1:4'] },
    },
  },
  bag: 'Dans le coffret de la peintre',
  replayLabel: '🌸 Écouter ma mélodie en fleurs',
  reward: { accessory: 'chineTigre', name: 'Bonnet-tigre', text: 'Un bonnet-tigre, comme en portent les tout-petits en Chine, avec ses oreilles et ses gros yeux brodés. On dit qu’il fait peur aux mauvais esprits. {ami} peut le porter aussi, même pour la sieste !' },

  // Un rouleau déroulé, à lire de droite à gauche. Encre pâle au début ; chaque étape réussie rend ses couleurs à un morceau.
  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="680" height="340" fill="#e9dcc0"/><rect y="16" width="680" height="308" fill="${PAPER}"/>
    ${paint(4, (P) => `<rect x="140" y="16" width="280" height="308" fill="${P.sky}" opacity="0"/><path d="M0 150Q90 104 190 128T400 116T560 128T680 112V240H0Z" fill="${P.far}"/>`)}
    ${paint(6, (P) => `${peak(56, 214, 118, 92, P)}`)}
    ${paint(2, (P) => `${peak(560, 196, 170, 118, P)}${peak(476, 200, 120, 86, P)}`)}
    ${paint(4, (P) => `${peak(196, 214, 120, 128, P)}${peak(342, 212, 130, 150, P)}${peak(266, 222, 150, 176, P)}${cascade(270, 92, 206, 10, P)}${pine(318, 118, 0.42, P)}`)}
    ${mist(420, 176, 120)}${mist(150, 184, 100)}${mist(610, 178, 90)}
    ${paint(1, (P) => `<path d="M540 232Q600 196 680 206V324H520Z" fill="${P.grass}"/>${mulberry(642, 246, 0.94, P)}${mulberry(566, 214, 0.5, P)}`)}
    ${paint(2, (P) => `<path d="M428 214Q486 178 548 214Q520 226 486 224Q450 226 428 214Z" fill="${P.low}"/>${bellRack(492, 204, 0.62, P)}`)}
    ${paint(3, (P) => `<path d="M330 236Q396 200 470 226Q500 262 470 300H330Z" fill="${P.grass}"/>${theatre(398, 222, 0.92, P)}`)}
    ${paint(5, (P) => `<path d="M0 262Q120 226 240 238T420 262T680 280V324H0Z" fill="${P.water}"/>${ripples([[36, 300], [260, 288], [330, 312], [150, 308], [420, 296]], P)}`)}
    ${paint(2, (P) => `${ripples([[470, 304], [540, 296], [600, 312]], P)}`)}
    ${paint(6, (P) => `<path d="M0 156Q36 140 74 156Q106 176 118 212Q132 246 96 262Q40 272 0 262Z" fill="${P.hill}" stroke="${P.line}" stroke-width="2"/><path d="M0 156Q36 140 74 156Q86 166 78 172Q50 162 30 174Q14 166 0 172Z" fill="${P.cap}"/><path d="M22 184Q18 216 28 246M52 182Q56 214 48 250M86 196Q92 222 84 248" fill="none" stroke="${P.line}" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>${pavilion(48, 156, 0.86, P)}${pine(108, 214, 0.5, P)}`)}
    ${paint(5, (P) => `<path d="M178 246L206 254L232 244L262 256" fill="none" stroke="${P.edge}" stroke-width="9" stroke-linejoin="round"/><path d="M178 246L206 254L232 244L262 256" fill="none" stroke="${P.wood}" stroke-width="5.6" stroke-linejoin="round"/>${teaHouse(150, 244, 0.78, P)}${boat(330, 298, 0.7, P)}`)}
    <g class="chine-teinte chine-t2">${duck(556, 306, 0.72, true)}${duck(520, 312, 0.66, false)}</g>
    <g class="map-after">
      <path d="M-4 66Q40 70 74 44T138 22" fill="none" stroke="#8f654b" stroke-width="5" stroke-linecap="round"/><path d="M52 58Q70 66 86 62" fill="none" stroke="#8f654b" stroke-width="3" stroke-linecap="round"/>
      ${[[12, 62, 10], [38, 60, 12], [64, 50, 11], [90, 60, 10], [94, 34, 12], [126, 24, 10]].map(([x, y, r]) => flower('prunier', x, y, r)).join('')}
      ${[[226, 306, 14], [386, 308, 13], [452, 312, 11]].map(([x, y, r]) => flower('lotus', x, y, r)).join('')}
      ${[[650, 300, 0.9], [622, 312, 0.7], [672, 278, 0.7]].map(([x, y, s], i) => peony(x, y, s, i % 2 ? '#fff3e0' : '#f58aa8', i % 2 ? '#d9a86c' : '#c2456c')).join('')}
      ${[[590, 214, 7], [534, 232, 7], [352, 248, 7], [446, 246, 7], [474, 216, 6], [606, 286, 7], [18, 238, 8], [70, 250, 7], [330, 188, 6], [218, 204, 6]].map(([x, y, r]) => flower('jasmin', x, y, r)).join('')}
      <g fill="#f8a5b5"><ellipse cx="176" cy="60" rx="5" ry="3" transform="rotate(30 176 60)"/><ellipse cx="214" cy="38" rx="5" ry="3" transform="rotate(-24 214 38)"/><ellipse cx="318" cy="44" rx="5" ry="3" transform="rotate(14 318 44)"/><ellipse cx="410" cy="78" rx="5" ry="3" transform="rotate(50 410 78)"/><ellipse cx="462" cy="48" rx="5" ry="3" transform="rotate(-30 462 48)"/><ellipse cx="600" cy="56" rx="5" ry="3" transform="rotate(20 600 56)"/></g>
      ${seal(36, 298, 0.95)}
    </g>
    <path d="M0 14H680M0 326H680" stroke="#1f9a78" stroke-width="3"/><path d="M0 7H680M0 333H680" stroke="#c9a96a" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
    <g fill="none" stroke="#6b6470" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round" opacity=".75"><path d="M572 268Q548 278 520 262"/><path d="M480 256Q452 280 424 276"/><path d="M380 268Q350 270 326 242"/><path d="M280 236Q256 268 218 276"/><path d="M168 272Q128 270 110 236"/></g></svg>`,

  steps: [
    {
      id: 'murier', name: 'Le jardin du mûrier', learn: 'le guzheng et la musique écrite en chiffres', pos: [88, 78], ambience: 'chineJardin', color: COLORS.murier,
      scene: scene(1, (P) => `${peak(120, 176, 230, 120, P)}${peak(560, 172, 260, 132, P)}${mist(340, 150, 200, '#fbf6ea')}<path d="M0 168Q170 146 340 164T680 160V240H0Z" fill="${P.grass}"/><path d="M0 196V152H680V196Z" fill="${P.wall}" stroke="${P.edge}" stroke-width="2"/><path d="M0 152Q14 144 28 152T56 152T84 152T112 152T140 152T168 152T196 152T224 152T252 152T280 152T308 152T336 152T364 152T392 152T420 152T448 152T476 152T504 152T532 152T560 152T588 152T616 152T644 152T672 152T700 152" fill="none" stroke="${P.edge}" stroke-width="6"/><path d="M0 214Q170 194 340 208T680 204V240H0Z" fill="${P.low}"/>${mulberry(352, 206, 1.62, P)}${mulberry(76, 206, 1.05, P)}${mulberry(640, 208, 1.1, P)}`,
        `<g transform="translate(350 226) rotate(4) scale(.86)">${GUZHENG}</g>`),
      who: { creature: sisi, role: 'le ver à soie qui compte tout' },
      story: [
        'Mille deux cent trois, mille deux cent quatre… Oh, une visite ! Moi, c’est Sisi. Je compte mes feuilles avant de les manger. Après, c’est trop tard.',
        'Autrefois, les cordes de musique étaient en soie. Ma famille en est très fière ! Mo m’a laissé une mélodie pour mon guzheng… mais regarde : il n’y a que des chiffres ! J’ai cru que c’était l’addition du goûter.',
        'Et en plus, je ne trouve ni la corde du 4, ni la corde du 7. Aide-moi à lire, {ami} ! Si on joue juste, mon mûrier retrouvera peut-être son vert.',
      ],
      discover: {
        title: 'Des chiffres qui chantent',
        text: 'En Chine, on écrit souvent les mélodies avec des chiffres : 1 pour Do, 2 pour Ré, 3 pour Mi, 5 pour Sol, 6 pour La. Le guzheng a justement une corde pour chacune de ces cinq notes, et ça recommence plus haut. Et le 4 ? Et le 7 ? Ils n’ont pas de corde : la main gauche appuie sur la corde d’à côté, et la note monte jusqu’à eux !',
        demos: [
          { label: '1, 2, 3, 5, 6 : les cinq notes', score: only('guzheng', 'C4:2 D4:2 E4:2 G4:2 A4:2 C5:5', 0.28) },
          { label: 'Une cascade de cordes', score: { pulse: 0.3, parts: [part('guzheng', join(sweep(84, 15), rest(3), sweep(55, 12, 1), rest(1), tune('C5:5')), 0.7)] } },
          { label: 'La corde du 3… et si on appuie : le 4 !', score: only('guzheng', 'E4:4 E4~F4:5 | E4 E4~F4 G4:2 A4:2 G4:4', 0.32) },
          { label: 'L’air du jardin, tout droit', score: { pulse: 0.28, parts: [part('guzheng', GARDEN)] } },
          { label: 'Le même, quand la main gauche s’amuse', score: { pulse: 0.28, parts: [part('guzheng', GARDEN_BENT), part('guzheng', tune('C3:4 G3:4 | C3:4 A3:4 | A3:4 C3:4 | G3:4 C3:4'), 0.4)] } },
        ],
        pads: { instrument: 'guzheng', midis: [60, 62, 64, 67, 69, 72], text: 'Joue 3, 5, 6, 5, 3 : Mi, Sol, La, Sol, Mi !' },
        truth: 'Le guzheng d’aujourd’hui a le plus souvent 21 cordes, chacune sur son petit chevalet. Le koto du Japon est son descendant ! La musique en chiffres s’appelle jiǎnpǔ (简谱), « notation simple ». L’idée est venue de France, elle est passée par le Japon, et on s’en sert partout en Chine.',
        legendTitle: '🎨 Les cinq couleurs', legend: 'Les cinq notes ont de très vieux noms : gōng, shāng, jué, zhǐ, yǔ (宫商角徵羽). Dans l’Antiquité, des savants leur donnaient à chacune une couleur : jaune, blanc, bleu-vert, rouge et noir. Mo s’en est peut-être souvenue…',
      },
      challenge: {
        type: 'chineChiffres', skill: 'reading', goal: 5,
        start: 'Chaque chiffre est une corde. À toi de lire !',
        hint: 'Compte en montant : 1 Do, 2 Ré, 3 Mi, 4 Fa, 5 Sol, 6 La.',
        strings: [[60, 62, 64, 67, 69], [60, 62, 64, 67, 69, 72], [57, 60, 62, 64, 67, 69, 72]],
        lines: [
          ['1 2 3 5 3 -', '3 5 6 5 -', '5 3 2 1 -', '1 3 5 6 5 -', '6 5 3 2 1 -', '2 3 5 3 -', '3 2 1 2 3 -'],
          ['3 5 6 1\' 6 5 -', '1\' 6 5 3 5 6 -', '5 6 5 3 2 3 1 -', '1 2 3 5 6 5 3 -', '6 1\' 6 5 3 2 -', '2 3 5 6 1\' -', '5 3 5 6 3 2 1 -'],
          ['3 5_ 6_ 1\' 6 5 -', '6, 1 2_ 3_ 2 1 -', '5_ 6_ 5_ 3_ 2 3 1 -', '1\' 6_ 5_ 3 5 6 -', '3 4 5 6_ 5_ 3 -', '5 4 3 2_ 1_ 2 -', '1 2_ 3_ 4 3 2 1 -', '6_ 5_ 4 3 5 1 -', '1\' 7 6 5_ 6_ 5 -'],
        ],
      },
      win: 'Vert ! Mon mûrier est tout vert ! … Et il manque déjà une feuille. Ce n’est pas moi.',
      souvenir: { id: 'chiffres', name: 'La page de chiffres', listen: 4, icon: ICON.chiffres, text: 'Sisi te donne la page de Mo. Il a écrit derrière, tout petit : « 1 204 feuilles. Merci de ne pas toucher. »' },
    },
    {
      id: 'etang', name: 'L’étang aux cloches', learn: 'les cloches à deux notes et la tierce', pos: [72, 73], ambience: 'chineEtang', color: COLORS.etang,
      scene: scene(2, (P) => `${peak(90, 150, 240, 118, P)}${peak(600, 150, 250, 124, P)}${mist(130, 128, 130)}${mist(580, 126, 130)}<path d="M0 142Q170 130 340 140T680 138V240H0Z" fill="${P.water}"/>${ripples([[60, 170], [250, 162], [460, 168], [610, 178], [330, 224], [120, 222], [560, 226]], P)}<path d="M176 156Q352 138 520 156Q500 168 350 168Q200 168 176 156Z" fill="${P.low}" stroke="${P.line}" stroke-width="1.6"/>${bamboo(34, 150, 100, P)}${bamboo(646, 150, 108, P)}`,
        `<path d="M196 160V40M508 160V40" stroke="#a33b32" stroke-width="10" stroke-linecap="round"/><path d="M178 42H526" stroke="#a33b32" stroke-width="13" stroke-linecap="round"/><path d="M180 42H524" stroke="#ffcf4a" stroke-width="2.6" stroke-dasharray="5 9"/>${[[232, 1.5], [288, 1.36], [342, 1.22], [392, 1.08], [437, 0.94], [476, 0.8]].map(([x, s]) => bell(x, 45 + s * 16, s * 0.94)).join('')}<g transform="translate(350 220)"><path d="M-24 4Q0 -5 24 4Q0 13 -24 4Z" fill="#6cae6a" stroke="#3f7f4a" stroke-width="1.6"/></g>${flower('lotus', 350, 212, 14)}<g class="chine-teinte chine-t2">${duck(340, 172, 0.86, false, -1)}</g>`),
      who: { creature: yaya, role: 'le canard mandarin qui ne veut pas rester seul' },
      story: [
        'Chut… Tu entends ? Rien ! C’est bien ça, le problème. Je suis Yaya. Les canards mandarins vont toujours par deux. Et moi, Mo m’a peint tout seul !',
        'Je crois qu’elle s’est laissé distraire par ces vieilles cloches. Elles sont bizarres : pas de battant, et presque plates. J’ai donné un coup de bec au milieu : « dong ! » Et sur le côté : « ding ! » C’était la même cloche !',
        'Deux notes dans une seule cloche… Elles aussi, elles vont par deux ! Joue avec moi, {ami}. Si quelqu’un nous écoute, de l’autre côté du papier, elle viendra peut-être.',
      ],
      discover: {
        title: 'Une cloche, deux notes',
        text: 'Ces cloches s’appellent des bianzhong. On ne les secoue pas : on les frappe avec un maillet. Au milieu, elles chantent une note. Sur le côté, elles en chantent une autre, un peu plus haute. De l’une à l’autre, il y a une tierce : Do–Mi, ou bien La–Do.',
        demos: [
          { label: 'La même cloche : au milieu, puis sur le côté', score: only('bianzhong', 'C4:4 E4:5', 0.3, 0.85) },
          { label: 'Do–Mi : une grande tierce', score: only('bianzhong', 'C4:2 E4:2 C4:2 E4:4', 0.3, 0.8) },
          { label: 'La–Do : une petite tierce, plus serrée', score: only('bianzhong', 'A4:2 C5:2 A4:2 C5:4', 0.3, 0.8) },
          { label: 'Trois cloches, six notes', score: only('bianzhong', 'A3:2 C4:2 E4:2 G4:2 | A4:2 C5:2 A4:4 | G4:2 E4:2 C4 E4 C4:2 | A3:6', 0.27, 0.8) },
        ],
        pads: { instrument: 'bianzhong', midis: [57, 60, 64, 67, 69, 72], text: 'Trois cloches, six notes. Frappe la même au milieu, puis sur le côté.' },
        truth: 'En 1978, dans la tombe du marquis Yi de Zeng, on a retrouvé 65 cloches de bronze, et même leurs maillets de bois. Elles ont plus de 2 400 ans ! Chacune donne deux notes, selon l’endroit où on la frappe. Le secret, c’est leur forme : pas ronde, mais aplatie, comme une amande.',
        legendTitle: '🦆 Toujours par deux', legend: 'En Chine, un couple de canards mandarins, c’est l’image de deux personnes qui s’aiment pour la vie : on en voit souvent aux mariages. Au Japon aussi, on dit d’un couple heureux que ce sont des « oshidori ».',
      },
      challenge: {
        type: 'echo', skill: 'intervals', instrument: 'bianzhong',
        start: 'Les cloches chantent, et tu leur réponds !',
        hint: 'Écoute si la note reste dans la même cloche, ou si elle saute vers une autre.',
        pads: [[60, 64, 69, 72], [57, 60, 64, 67, 69, 72], [57, 60, 64, 67, 69, 72]],
        lengths: [[2, 3, 3, 4, 4], [3, 4, 4, 5, 5], [4, 5, 5, 6, 6]],
      },
      win: 'Ding, dong… Regarde, sur l’eau ! Elle arrive ! Elle m’a dit : « Eh bien, tu en as mis, du temps. » Quel bonheur !',
      souvenir: { id: 'cloche', name: 'La cloche à deux notes', listen: 3, icon: ICON.cloche, text: 'Une petite cloche de bronze. Frappe au milieu, puis sur le côté : elle ne s’ennuie jamais, elle a de la compagnie.' },
    },
    {
      id: 'theatre', name: 'Le théâtre du village', learn: 'les gongs de l’opéra de Pékin et les rythmes récités', pos: [58, 80], ambience: 'chineTheatre', color: COLORS.theatre,
      scene: scene(3, (P) => `${peak(80, 176, 220, 110, P)}${peak(610, 176, 220, 118, P)}<path d="M0 186Q170 170 340 182T680 178V240H0Z" fill="${P.grass}"/><path d="M118 204V56H562V204Z" fill="${P.shade}" stroke="${P.edge}" stroke-width="2"/><path d="M118 56H236Q226 120 160 152Q130 166 118 204ZM562 56H444Q454 120 520 152Q550 166 562 204Z" fill="${P.red}"/><path d="M150 56Q152 110 132 160M184 56Q184 104 156 138M530 56Q528 110 548 160M496 56Q496 104 524 138" fill="none" stroke="${P.edge}" stroke-width="2" opacity=".4"/><path d="M118 204V56M562 204V56" stroke="${P.red}" stroke-width="13"/><path d="M84 204H596V240H84Z" fill="${P.wood}" stroke="${P.edge}" stroke-width="2"/><g transform="translate(340 54)">${roof(300, 34, P)}</g>`,
        `<path d="M306 210V92H398V210" fill="none" stroke="#7a3424" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M294 92Q306 82 318 92M386 92Q398 82 410 92" fill="none" stroke="#7a3424" stroke-width="5" stroke-linecap="round"/><path d="M296 212H318M386 212H408" stroke="#7a3424" stroke-width="8" stroke-linecap="round"/>${gong('cang', 352, 132, 0.62)}<path d="M352 164V178" stroke="#c8423a" stroke-width="3"/>${gong('tai', 352, 190, 0.52)}`),
      who: { creature: jinjin, role: 'le singe doré qui rêve d’être une vedette' },
      story: [
        'Ah, te voilà ! Non, attends, je refais mon entrée… Voilà : JE SUIS JINJIN, le plus grand acteur de toute la montagne !',
        'Enfin, je le serai. Pour l’instant, j’attends derrière le rideau. À l’opéra, un héros n’entre jamais sans ses gongs. Sans les gongs, je suis juste un singe qui marche.',
        'Avant de les frapper, on récite leur rythme avec la bouche : « cāng » pour le grand gong, « tái » pour le petit. (Ça se dit « tsang » et « taï ».) Toi, tu récites et tu joues. Et moi… j’entre !',
      ],
      discover: {
        title: 'Des gongs qui parlent',
        text: 'À l’opéra de Pékin, les gongs suivent chaque geste de l’acteur. Écoute bien : le son du grand gong tombe, « cāââng ». Celui du petit remonte, « tái ! » Pour apprendre un rythme, on le récite d’abord, comme une comptine. Quand la bouche le sait, les mains le savent aussi.',
        demos: [
          { label: 'Le grand gong : « cāng », le son tombe', score: { pulse: 0.3, parts: [part('chineGong', hits('X-----X-----'), 0.8)] } },
          { label: 'Le petit gong : « tái », le son remonte', score: { pulse: 0.3, parts: [part('chineGong', hits('x---x---x-x-x---'), 0.8)] } },
          { label: 'Jinjin entre, sans les gongs…', score: { pulse: 0.24, parts: [part('erhu', tune('A4 C5 A4 G4 E4:2 G4:2 | A4 G4 E4 D4 E4:4 | A4 C5 D5 C5 A4:2 G4:2 | E4 G4 E4 D4 C4:4'), 0.7)] } },
          { label: '… et avec les gongs !', score: { pulse: 0.24, parts: [part('erhu', tune('A4 C5 A4 G4 E4:2 G4:2 | A4 G4 E4 D4 E4:4 | A4 C5 D5 C5 A4:2 G4:2 | E4 G4 E4 D4 C4:4'), 0.6), part('chineBan', hits('X-x-X-x-'.repeat(4)), 0.5), part('chineGong', join(hits('X---x-x-'), hits('X-x-X---'), hits('X---x-x-'), hits('xxx-X---')), 0.62)] } },
        ],
        truth: 'Ces rythmes récités s’appellent luógǔ jīng (锣鼓经). Chaque syllabe est un son : « cāng » pour le grand gong, « tái » pour le petit, « cái » pour les cymbales, « dà » pour le tambour. L’opéra de Pékin est au patrimoine de l’UNESCO : on y chante, on y récite, on y joue, et on y fait même des acrobaties.',
        legendTitle: '🖌️ Un caractère qui voyage', legend: 'Pékin s’écrit 北京, « la capitale du Nord ». Et Tōkyō ? 東京, « la capitale de l’Est » ! C’est le même 京. En chinois, on le lit jīng ; en japonais, kyō.',
      },
      challenge: {
        type: 'chineLuogu', skill: 'reading', draw: 4, pulse: [0.34, 0.29, 0.25], actor: jinjin,
        start: 'Récite d’abord : « cāng » pour le grand gong, « tái » pour le petit. Et puis joue !',
        hint: 'Récite tout haut : « cāng », « tái »… et laisse tes mains suivre ta bouche.',
        poses: ['CĀNG ! Le rideau bouge…', 'Il avance ! Quelle allure !', 'La pose du héros ! ✨', 'Le grand salut ! 🌸'],
        patterns: [
          [{ name: 'Le pas du roi', hits: 'C---T---' }, { name: 'Deux grands pas', hits: 'C-C-T---' }, { name: 'Sur la pointe', hits: 'T-T-C---' }, { name: 'La reine passe', hits: 'C---T-T-' }, { name: 'Le balancier', hits: 'C-T-C-T-' }],
          [{ name: 'La petite course', hits: 'TTT-C---' }, { name: 'Le héros se retourne', hits: 'C-TTC---' }, { name: 'La révérence', hits: 'C---TTT-' }, { name: 'La longue manche', hits: 'C-C-TTC-' }, { name: 'Le singe curieux', hits: 'T-TTC-T-' }],
          [{ name: 'Le faux pas', hits: 'C--TC-T-' }, { name: 'La cachette', hits: 'TT-TC---' }, { name: 'La cabriole', hits: 'C-TT-TC-' }, { name: 'Le vent dans les plumes', hits: 'T-TTC-TT' }, { name: 'La grande pose', hits: 'CTT-CTC-' }],
        ],
      },
      win: 'CĀNG ! Merci, merci ! Le public est debout. (Oui, bon : une sauterelle et deux canards. Mais debout !)',
      souvenir: { id: 'gong', name: 'Le grand gong', listen: 3, icon: ICON.gong, text: 'Le gong des entrées de héros. Jinjin te conseille de l’utiliser avant d’entrer dans la cuisine. Tes parents, un peu moins.' },
    },
    {
      id: 'cascade', name: 'La montagne qui écoute', learn: 'le guqin et la musique qui peint', pos: [44.5, 66], ambience: 'chineCascade', color: COLORS.cascade,
      scene: scene(4, (P) => `<path d="M0 150Q120 70 250 110T460 100T680 80V240H0Z" fill="${P.far}"/>${peak(150, 206, 250, 178, P)}${peak(560, 206, 270, 188, P)}${peak(336, 214, 230, 206, P)}${cascade(372, 64, 204, 17, P)}${mist(210, 128, 110)}${mist(520, 122, 110)}<path d="M0 206Q170 188 340 204T680 198V240H0Z" fill="${P.grass}"/><path d="M322 206Q372 196 424 206Q440 226 380 240H330Q300 224 322 206Z" fill="${P.water}"/>${pine(70, 210, 1.3, P)}${pine(628, 206, 1.2, P)}`,
        `<path d="M304 234L310 214H398L404 234Z" fill="#b7b3b4" stroke="#7d7a86" stroke-width="2.4" stroke-linejoin="round"/><path d="M292 215Q354 206 416 215L412 221Q354 213 296 221Z" fill="#cfcbca" stroke="#7d7a86" stroke-width="2.2" stroke-linejoin="round"/><g transform="translate(290 209) rotate(90) scale(.84)">${GUQIN}</g>`),
      who: { creature: niuniu, role: 'le buffle qui écoute les yeux fermés' },
      story: [
        'Oh… bonjour. Toi aussi, tu vas me dire que je n’écoute rien ? Il y a un proverbe, chez nous : « jouer du qin devant un buffle ». Ça veut dire : perdre son temps. Pfff.',
        'Moi, je mâche, d’accord. Mais j’écoute ! Je suis Niuniu. Quand ce guqin joue, je ferme les yeux, et je vois la montagne, la rivière, la pluie…',
        'Mo peignait comme ça : elle écoutait d’abord. Mais ici, elle a posé son pinceau trop tôt, et la montagne attend toujours. Écoute avec moi, {ami}, et dis-moi ce qu’il faut peindre.',
      ],
      discover: {
        title: 'La musique qui peint',
        text: 'Le guqin a sept cordes, et une voix très douce. Des notes graves, lentes, avec de grands pas : voilà une montagne. Des notes qui se suivent sans s’arrêter : c’est de l’eau. De petites notes répétées, toc, toc-toc : il pleut ! Et si le doigt effleure la corde sans appuyer, on entend une clochette : la lune. Chacun voit ses propres images, mais ces indices aident tout le monde.',
        demos: [
          { label: '山 La montagne', score: seen('montagne', IMAGES.montagne[0]) },
          { label: '水 La rivière', score: seen('riviere', IMAGES.riviere[0]) },
          { label: '雨 La pluie', score: seen('pluie', IMAGES.pluie[0]) },
          { label: '月 La lune', score: seen('lune', IMAGES.lune[0]) },
          { label: 'Trois façons de toucher : libre, glissée, effleurée', score: { pulse: 0.32, parts: [part('guqin', tune('G3:4 | D3~G3:5 | -:4'), 0.85), part('chinePerle', tune('-:9 G4:4'), 0.75)] } },
        ],
        pads: { instrument: 'guqin', midis: [48, 50, 52, 55, 57, 60, 62], text: 'Peins à ton tour : une montagne lente, puis une petite rivière.' },
        truth: 'On joue du guqin en Chine depuis environ 3 000 ans. Il a sept cordes et treize points de nacre, qui montrent où poser le doigt. En 1977, un morceau de guqin, « L’eau qui coule », est parti dans l’espace sur le disque d’or des sondes Voyager : il voyage encore, plus loin que les planètes.',
        legendTitle: '⛰️ L’ami qui entendait tout', legend: 'On raconte que Bo Ya jouait du qin. Quand il pensait à une montagne, son ami Zhong Ziqi disait : « Comme elle est haute ! » Quand il pensait à l’eau, Ziqi disait : « Quel grand fleuve ! » Depuis, un ami qui te comprend sans que tu parles s’appelle un zhīyīn (知音) : « celui qui connaît le son ».',
      },
      challenge: {
        type: 'quiz', skill: 'listening', goal: 5, emoji: '🖌️',
        start: 'Écoute bien : chaque musique est une petite peinture.',
        ask: 'Ferme les yeux. Que peint le guqin ?',
        hint: 'Grave ou aigu ? Lent ou rapide ? Lié ou piqué ?',
        choices: (level) => (level === 2
          ? PAIRS.map(([a, b]) => ({ id: `${a}-${b}`, label: `${SIGNS[a][0]} puis ${SIGNS[b][0]}`, sub: `${SIGNS[a][1]}, puis ${SIGNS[b][1]}`, color: SIGNS[a][2] }))
          : Object.entries(SIGNS).slice(0, 3 + level).map(([id, [sign, name, color]]) => ({ id, label: sign, sub: name, color }))),
        question(level) {
          if (level === 2) {
            const [a, b] = oneOf(PAIRS);
            return { answer: `${a}-${b}`, score: thenSee([a, oneOf(IMAGES[a])], [b, oneOf(IMAGES[b])]), hint: 'Écoute d’abord le début tout seul. Puis, après le silence, la deuxième image.' };
          }
          const id = oneOf(Object.keys(SIGNS).slice(0, 3 + level));
          return { answer: id, score: seen(id, oneOf(IMAGES[id])), hint: CLUES[id] };
        },
      },
      win: 'Tu vois ce que voyait Mo ! Tu es mon zhīyīn. Bon, je retourne mâcher. Mais j’écoute, hein !',
      souvenir: { id: 'guqin', name: 'Le petit guqin', listen: 1, icon: ICON.guqin, text: 'Sept cordes, treize points brillants. Niuniu te le prête : lui, il préfère écouter.' },
    },
    {
      id: 'the', name: 'La maison de thé', learn: 'l’art d’ajouter des fleurs à une mélodie', pos: [28.5, 81], ambience: 'chineMaison', color: COLORS.the,
      scene: scene(5, (P) => `<rect width="680" height="240" fill="${P.wall}"/><path d="M0 26H680" stroke="${P.red}" stroke-width="12"/><path d="M60 26V240M620 26V240" stroke="${P.red}" stroke-width="13"/><g stroke="${P.red}" stroke-width="3.4" fill="${P.sky}"><path d="M84 52H180V150H84ZM500 52H596V150H500Z"/><path d="M116 52V150M148 52V150M84 84H180M84 118H180M532 52V150M564 52V150M500 84H596M500 118H596" fill="none"/></g><circle cx="340" cy="106" r="84" fill="${P.water}" stroke="${P.edge}" stroke-width="8"/><path d="M262 134Q340 118 418 134Q398 188 340 190Q282 188 262 134Z" fill="${P.grass}"/>${peak(306, 140, 90, 66, P)}${peak(376, 140, 80, 52, P)}<path d="M0 196H680V240H0Z" fill="${P.wood}"/><path d="M0 196H680M0 218H680" stroke="${P.edge}" stroke-width="2" opacity=".6"/>`,
        `<path d="M262 88Q312 86 344 62T420 54" fill="none" stroke="#8f654b" stroke-width="6" stroke-linecap="round"/>${flower('jasmin', 290, 86, 13)}${flower('prunier', 326, 72, 14)}${flower('lotus', 366, 58, 16)}${flower('jasmin', 402, 54, 12)}<path d="M296 240L302 206H402L408 240Z" fill="#8a4a2a" stroke="#5a2c18" stroke-width="2.4"/><path d="M286 200H418V210H286Z" fill="#a85c36" stroke="#5a2c18" stroke-width="2.4" stroke-linejoin="round"/>${at(342, 198, 0.9, TEAPOT)}${cup(392, 199, 0.86)}`),
      who: { creature: huahua, role: 'la pie bleue qui met des fleurs partout' },
      story: [
        'Attention à la théière ! Et à la tasse ! Et à mon ruban ! Je m’appelle Huahua. En chinois, huā, c’est « fleur ». Moi, c’est deux fois « fleur ». Je ne sais pas faire simple.',
        'Ici, tout le monde joue la même mélodie, en même temps. Mais chacun y met ses fleurs à lui ! Moi, j’en mets partout. La théière trouve que j’en mets trop.',
        'Mo a peint une branche toute nue, avec des boutons fermés. Ils attendent, ils attendent… Écoute où je pose mes fleurs, {ami}, et fais fleurir la branche pareil !',
      ],
      discover: {
        title: 'Ajouter des fleurs',
        text: 'Une mélodie toute simple, c’est une branche avec des boutons. Pour la faire fleurir, on dit une note deux fois, on va voir la voisine et on revient, on court jusqu’à la suivante… La mélodie simple est toujours là, cachée sous les fleurs. Et quand chacun joue la même mélodie avec ses propres fleurs, tous ensemble, cela s’appelle l’hétérophonie.',
        demos: [
          { label: 'La branche nue', score: { pulse: 0.2, parts: [part('erhu', bare(BRANCH), 0.7)] } },
          { label: 'La même, en fleurs', score: { pulse: 0.2, parts: [part('dizi', singBranch(BRANCH, ['lotus', 'jasmin', 'prunier', 'lotus', 'jasmin', 'prunier', 'bouton']), 0.75)] } },
          { label: 'Tous ensemble, chacun ses fleurs', score: { pulse: 0.24, parts: [part('erhu', join(TEA, TEA), 0.55), part('dizi', join(rest(32), up(bloom(TEA, 2))), 0.45), part('pipa', join(bloom(TEA, 1), bloom(TEA, 1)), 0.5), part('sheng', join(rest(32), breath([52, 55, 57, 55, 52, 50, 48, 48], 4)), 0.26)] } },
          { label: '« Mo Li Hua », La fleur de jasmin (air traditionnel)', score: { pulse: 0.22, parts: [part('erhu', down(JASMINE, -7), 0.66), part('guzheng', down(tune(`C5:4 A4:4 | G4:4 C4:4 | C5:4 A4:4 | G4:4 C4:4 | G4:4 E4:4 | A4:4 G4:4 | E4:4 G4:4 | C4:8 | C4:4 D4:4 | G4:4 E4:4 | D4:4 C4:4 | G4:4 A4:4 | D4:4 C4:4 | G4:8`), 5), 0.5)] } },
        ],
        pads: { instrument: 'dizi', midis: [60, 62, 64, 67, 69, 72], text: 'Joue Sol. Puis Sol, La, Sol, très vite : c’est un lotus !' },
        truth: 'En chinois, on dit vraiment « ajouter des fleurs » : jiāhuā (加花). C’est tout l’art du jiāngnán sīzhú, la musique « de soie et de bambou » de la région de Shanghai : la soie des cordes, le bambou des flûtes. On la joue souvent entre amis, dans des maisons de thé. Et 花, « fleur », tu l’as peut-être reconnu : au Japon, il se lit hana.',
        legendTitle: '🌌 Le pont des pies', legend: 'On raconte que la Tisserande et le Bouvier, deux étoiles amoureuses, vivent chacun d’un côté de la Voie lactée. Une seule nuit par an, toutes les pies se serrent dans le ciel et leur font un pont. Cette histoire a voyagé jusqu’au Japon : c’est la fête de Tanabata.',
      },
      challenge: {
        type: 'chineFleurs', skill: 'listening',
        start: 'Écoute Huahua, et fais fleurir la branche comme elle !',
        levels: [
          { unit: 0.21, kinds: ['bouton', 'jasmin', 'lotus'], flowers: [1, 1, 2, 2] },
          { unit: 0.19, kinds: ['bouton', 'jasmin', 'lotus', 'prunier'], flowers: [1, 2, 2, 3] },
          { unit: 0.17, kinds: ['bouton', 'jasmin', 'lotus', 'prunier'], flowers: [2, 3, 3, 4] },
        ],
        branches: [
          [[64, 67, 64, 60], [60, 64, 67, 60], [67, 64, 62, 60], [64, 69, 67, 60], [67, 69, 64, 60], [62, 67, 64, 60]],
          [[64, 67, 69, 64, 60], [67, 64, 62, 64, 60], [60, 64, 69, 67, 60], [69, 67, 64, 62, 60], [64, 62, 67, 64, 60], [67, 72, 69, 64, 60]],
          [[64, 67, 69, 72, 67, 60], [67, 69, 64, 62, 64, 60], [72, 69, 67, 64, 62, 60], [60, 64, 67, 64, 62, 60], [69, 67, 72, 69, 64, 60], [62, 64, 69, 67, 62, 60]],
        ],
      },
      win: 'Des fleurs partout ! C’est parfait, ne touche plus à rien. … Bon, j’en ajoute juste une. Ou six.',
      souvenir: { id: 'branche', name: 'La branche fleurie', listen: 2, icon: ICON.branche, text: 'Un jasmin, un lotus, une fleur de prunier. Huahua a tenu à y ajouter un nœud, un grelot et une étiquette. Tu as réussi à en enlever deux.' },
    },
    {
      id: 'pavillon', name: 'Le pavillon du vent', learn: 'l’erhu et l’art de faire tourner une mélodie', pos: [13.5, 63], ambience: 'chinePavillon', color: COLORS.pavillon,
      scene: scene(6, (P) => `<circle cx="352" cy="66" r="30" fill="${P.gold}" opacity=".8"/>${peak(90, 206, 220, 92, P)}${peak(610, 206, 230, 100, P)}<path d="M150 178Q340 150 530 178Q500 190 340 190Q180 190 150 178Z" fill="#fbf6ea"/><path d="M0 196Q170 180 340 190T680 186V240H0Z" fill="${P.hill}"/><path d="M92 208V74M190 200V74M500 200V74M590 208V74" stroke="${P.red}" stroke-width="13"/><path d="M92 168H190M500 168H590" stroke="${P.red}" stroke-width="6"/><path d="M108 168V206M126 168V206M144 168V206M162 168V206M516 168V206M534 168V206M552 168V206M570 168V206" stroke="${P.red}" stroke-width="3.4"/><path d="M60 214H622V240H60Z" fill="${P.stone}" stroke="${P.edge}" stroke-width="2"/><path d="M20 78Q100 60 160 12H520Q580 60 660 78Q640 92 612 86H68Q40 92 20 78Z" fill="${P.roof}" stroke="${P.edge}" stroke-width="2.6" stroke-linejoin="round"/><path d="M200 14Q176 52 140 82M280 14Q270 52 252 84M400 14Q410 52 428 84M480 14Q504 52 540 82" fill="none" stroke="${P.edge}" stroke-width="2" opacity=".5"/>`,
        `<g transform="translate(352 222) scale(.8)">${ERHU}</g><g class="chine-teinte chine-t6">${[[214, 100, 13, 'prunier'], [470, 104, 13, 'prunier'], [250, 92, 10, 'jasmin'], [438, 92, 10, 'jasmin'], [284, 98, 12, 'prunier'], [404, 98, 12, 'prunier']].map(([x, y, r, k]) => flower(k, x, y, r)).join('')}</g>`),
      who: { creature: guoguo, role: 'la sauterelle qui chante du bout des ailes' },
      story: [
        'Cri-cri… Pardon, je m’accorde. Je suis Guoguo, la sauterelle, et voici mon erhu. Deux cordes, un archet, et c’est tout ! Avec si peu, il chante presque comme une voix.',
        'Alors ça y est, {ami}, on est au bout du rouleau. Non, non, je ne suis pas fatiguée : c’est vraiment le bout du rouleau !',
        'Il reste un coin tout blanc. Mo l’a gardé pour une mélodie qui n’existe pas encore : la tienne. Commence, continue, tourne, et conclus. Nous la ferons fleurir un peu plus à chaque tour !',
      ],
      discover: {
        title: 'Commencer, continuer, tourner, conclure',
        text: 'Quatre petites phrases suffisent pour faire une vraie mélodie. La première commence. La deuxième continue. La troisième tourne : elle part ailleurs, plus haut, là où on ne l’attendait pas ! Et la quatrième conclut : elle rentre à la maison, sur Do.',
        demos: [
          { label: 'L’erhu, tout seul', score: only('erhu', 'A4:2 C5:2 D5:2 E5~G5:6 | E5:2 D5:2 C5~D5:4 A4:4 | C5:2 E5:2 D5 C5 A4:6', 0.3, 0.8) },
          { label: 'Une mélodie qui ne tourne pas', score: { pulse: 0.28, parts: [part('erhu', join(...STRAIGHT), 0.75)] } },
          { label: 'La même, mais la troisième phrase tourne', score: { pulse: 0.28, parts: [part('erhu', join(...TURNING), 0.75)] } },
          { label: 'Et elle fleurit !', score: { pulse: 0.28, parts: [part('erhu', join(...TURNING), 0.5), part('dizi', up(bloom(join(...TURNING), 2)), 0.45), part('guzheng', down(join(...TURNING)), 0.45)] } },
        ],
        pads: { instrument: 'erhu', midis: [62, 64, 67, 69, 72, 74, 76], text: 'Cherche une petite phrase qui finit sur Do.' },
        truth: 'En Chine, cela s’appelle qǐ, chéng, zhuǎn, hé (起承转合). C’est d’abord une façon d’écrire des poèmes de quatre vers. Au Japon, c’est le kishōtenketsu (起承転結) : beaucoup de mangas en quatre cases sont construits comme ça ! Et l’erhu a un secret : son archet reste toujours pris entre ses deux cordes.',
        legendTitle: '🦗 Une musicienne dans une calebasse', legend: 'Guōguo (蝈蝈), en chinois, c’est le nom d’une grande sauterelle verte. Depuis plus de mille ans, en Chine, des gens gardent des insectes chez eux, rien que pour les écouter. L’hiver, on les loge bien au chaud dans une petite calebasse.',
      },
      challenge: {
        type: 'compose', skill: 'listening', slots: 4, pulse: 0.29, tonic: 60, preview: 'erhu',
        start: 'Ce coin tout blanc est pour toi : invente ta mélodie !',
        slotNames: [['起 qǐ', 'commence'], ['承 chéng', 'continue'], ['转 zhuǎn', 'tourne !'], ['合 hé', 'conclut']],
        ask: 'Choisis quatre phrases : commence, continue, tourne, et conclus à la maison.',
        hint: 'Oh ! Ta mélodie reste en l’air… Pour conclure, choisis une phrase qui rentre à la maison, sur Do.',
        praise: 'Quelle mélodie ! Elle a commencé toute simple, et la voilà couverte de fleurs !',
        cookLabel: '🌸 Faire fleurir', doneLabel: 'Offrir ma mélodie au rouleau',
        layers: [
          { id: 'guzheng', name: 'Cascades', color: '#4f9d4a' }, { id: 'dizi', name: 'Flûte en fleurs', color: '#c2558a' }, { id: 'pipa', name: 'Pipa', color: '#b98016' },
          { id: 'sheng', name: 'Souffle du sheng', color: '#5a74b8' }, { id: 'gongs', name: 'Gongs et ban', color: '#cf4a40' },
        ],
        cards: [
          { id: 'matin', name: 'Le matin', color: '#ff9f43', home: false, notes: tune('E4:2 G4 A4 G4:4') },
          { id: 'pont', name: 'Le petit pont', color: '#f7c531', home: false, notes: tune('C4 D4 E4 G4 E4:4') },
          { id: 'oies', name: 'Les oies sauvages', color: '#4dabf7', home: false, notes: tune('A4:2 C5 A4 G4:2 A4:2') },
          { id: 'vent', name: 'Le vent tourne', color: '#9775fa', home: false, notes: tune('D5:2 C5 A4 D5:4') },
          { id: 'pluie', name: 'Une averse', color: '#7d84b8', home: false, notes: tune('A4 G4 F4 D4 F4:2 G4:2') },
          { id: 'lampe', name: 'La lampe', color: '#ff6b6b', home: true, notes: tune('A4 G4 E4 D4 C4:4') },
          { id: 'retour', name: 'Le retour', color: '#51cf66', home: true, notes: tune('D4:2 E4 D4 C4:4') },
          { id: 'amis', name: 'Deux amis', color: '#f783ac', home: true, notes: tune('G4:2 E4 D4 E4 D4 C4:2') },
        ],
        arrange: flourish,
      },
      win: 'Regarde le papier, {ami} ! Il y a des fleurs jusque dans les marges. Mo serait drôlement fière de vous.',
      souvenir: { id: 'erhu', name: 'L’erhu du vent', listen: 0, icon: ICON.erhu, text: 'Deux cordes, et toute une voix. Guoguo te le confie : elle a déjà ses ailes pour chanter.' },
    },
  ],
});
