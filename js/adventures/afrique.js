// Aventure « La fête des petits riens » : un oiseau tisserin prépare la plus grande des fêtes, et chaque ami lui donne un
// petit motif de musique. Tout seul, il a l'air de rien ; tous ensemble, c'est immense.
// L'Afrique est un continent : chaque étape se passe quelque part de précis, et nomme le peuple et le pays.
// Personnages, dessins et mélodies sont inventés pour l'appli ; la cloche des Éwé est un vrai rythme traditionnel.
// Les faits et leurs sources sont dans docs/aventures/afrique.md.
import { CLOCHE, DJEMBE, bellArt, djembeNotes, djembeSteps } from './kits/afrique.js';
import { tune, hits, join, loop } from './score.js';

const INK = '#3b3355';
const COLORS = { fleuve: '#e07f2c', cour: '#c0483a', lagune: '#1f98a3', studio: '#8a5cc4', rochers: '#4a6fb5', clairiere: '#3f9455' };
const THREADS = Object.values(COLORS);

// ---------- Petits dessins ----------
const put = (art, x, y, s = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${art}</g>`;
const flip = (inner) => `<g transform="translate(120 0) scale(-1 1)">${inner}</g>`;
const both = (inner) => inner + flip(inner);
const dots = (pts, c, r) => `<g fill="${c}">${pts.map(([x, y, k = 1]) => `<circle cx="${x}" cy="${y}" r="${(r * k).toFixed(1)}"/>`).join('')}</g>`;
const ripples = (pts, o = 0.6) => `<path d="${pts.map(([x, y]) => `M${x} ${y}q6 -5 12 0t12 0`).join('')}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity="${o}"/>`;
const sun = (x, y, r, c = '#ffd45e') => `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="${c}" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const cloud = (x, y, s = 1, c = '#fff') => `<path d="M-30 8Q-38 -4 -24 -8Q-18 -20 -3 -14Q10 -22 17 -9Q34 -9 30 8Z" fill="${c}" opacity=".85" transform="translate(${x} ${y}) scale(${s})"/>`;
const grass = (pts, c) => `<path d="${pts.map(([x, y, s = 1]) => `M${x} ${y}q${-4 * s} ${-8 * s} ${-7 * s} ${-12 * s}M${x} ${y}q0 ${-10 * s} ${s} ${-17 * s}M${x} ${y}q${4 * s} ${-8 * s} ${8 * s} ${-12 * s}`).join('')}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;

/** Un acacia du Sahel : un tronc fourchu et un parasol de feuilles. */
const acacia = (x, y, s = 1, leaf = '#7fae5a', dark = '#5f8e45') => put(`<path d="M-3 0Q-2 -18 -6 -28L-24 -44M-1 -18Q2 -30 0 -48M2 0Q2 -20 8 -30L26 -45" fill="none" stroke="#7a5236" stroke-width="5" stroke-linecap="round"/><path d="M-46 -44Q-40 -62 -18 -60Q-4 -72 14 -63Q40 -66 48 -46Q24 -38 0 -43Q-24 -37 -46 -44Z" fill="${leaf}"/><path d="M-46 -44Q-24 -52 0 -47Q24 -53 48 -46Q24 -38 0 -43Q-24 -37 -46 -44Z" fill="${dark}"/>`, x, y, s);
/** Un fromager, le grand arbre des places de village : des contreforts au pied, une large couronne. */
const kapok = (x, y, s = 1, leaf = '#6fa85c', dark = '#558c49') => put(`<path d="M-34 2Q-16 -4 -12 -28L-13 -78H13L12 -28Q16 -4 34 2Q14 -4 8 4Q0 -4 -8 4Q-14 -4 -34 2Z" fill="#b39278" stroke="#7d5f49" stroke-width="2" stroke-linejoin="round"/><path d="M-9 -66L-30 -88M9 -66L30 -90" stroke="#b39278" stroke-width="7" stroke-linecap="round"/><g fill="${dark}"><circle cx="-46" cy="-92" r="22"/><circle cx="46" cy="-94" r="23"/><circle cx="0" cy="-92" r="26"/></g><g fill="${leaf}"><circle cx="-28" cy="-106" r="25"/><circle cx="26" cy="-108" r="26"/><circle cx="-2" cy="-120" r="25"/><circle cx="-56" cy="-102" r="15"/><circle cx="57" cy="-105" r="15"/></g>`, x, y, s);
const palm = (x, y, s = 1, lean = 8) => put(`<path d="M0 0Q${lean * 0.2} -40 ${lean} -76" fill="none" stroke="#8d6748" stroke-width="7" stroke-linecap="round"/><path d="M1 -14h5M2 -30h5M4 -46h5M6 -60h5" stroke="#6d4d34" stroke-width="1.8" stroke-linecap="round" transform="translate(-4 0)"/><g fill="#4f9d62" stroke="#38784a" stroke-width="1.4" stroke-linejoin="round" transform="translate(${lean} -76)"><path d="M0 0Q-20 -20 -40 -4Q-20 -10 0 0ZM0 0Q20 -22 42 -6Q22 -10 0 0ZM0 0Q-28 -4 -34 20Q-20 4 0 0ZM0 0Q28 -6 36 18Q20 4 0 0ZM0 0Q-8 -26 -22 -32Q-6 -30 0 0ZM0 0Q8 -28 24 -32Q8 -28 0 0Z"/></g><circle cx="${lean - 5}" cy="-72" r="4" fill="#a5693a"/><circle cx="${lean + 4}" cy="-71" r="4" fill="#a5693a"/>`, x, y, s);
/** Une pirogue peinte, avec sa bande de motifs. */
const pirogue = (x, y, s = 1, c = '#e0574a', trim = '#ffd45e') => put(`<path d="M-62 -13Q-48 6 -28 8H28Q50 6 64 -17Q38 -4 0 -4T-62 -13Z" fill="${c}" stroke="#6b3323" stroke-width="2.4" stroke-linejoin="round"/><path d="M-50 -4Q-30 2 0 2T52 -6" fill="none" stroke="${trim}" stroke-width="4" stroke-dasharray="7 5"/>`, x, y, s);
/** Une maison basse d'aujourd'hui : murs peints, toit de tôle, porte de couleur. */
const house = (x, y, w, wall, door, s = 1) => put(`<path d="M0 0V-34H${w}V0Z" fill="${wall}"/><path d="M-6 -34L4 -49H${w - 4}L${w + 6} -34Z" fill="#b9c3cc" stroke="#8b97a3" stroke-width="1.6" stroke-linejoin="round"/><path d="${Array.from({ length: Math.floor(w / 11) }, (_, i) => `M${8 + i * 11} -47L${5 + i * 11.4} -35`).join('')}" stroke="#8b97a3" stroke-width="1.4"/><path d="M${w * 0.18} 0V-22H${w * 0.18 + 13}V0Z" fill="${door}"/><path d="M${w * 0.6} -11V-23H${w * 0.6 + 14}V-11Z" fill="#fff4d6" stroke="${door}" stroke-width="2.6"/>`, x, y, s);
/** Le taxi-brousse, avec ses bagages sur le toit. */
const taxi = (x, y, s = 1) => put('<g stroke-linejoin="round"><path d="M-26 -30H8V-36H-26Z" fill="#8a5cc4" stroke="#5a3a86" stroke-width="1.6"/><path d="M-14 -36V-43H2V-36Z" fill="#e0574a" stroke="#8a2f26" stroke-width="1.6"/><path d="M10 -31L20 -40L26 -31Z" fill="#ffd45e" stroke="#a8761a" stroke-width="1.6"/><path d="M-38 -4V-24Q-38 -30 -31 -30H20Q29 -30 33 -20L40 -14V-4Z" fill="#fff" stroke="#5d6b7a" stroke-width="2"/><path d="M-38 -13H40V-4H-38Z" fill="#2f9aa8"/><path d="M-32 -26H-18V-16H-32ZM-14 -26H0V-16H-14ZM4 -26H18Q23 -26 27 -16H4Z" fill="#bfe6f2" stroke="#5d6b7a" stroke-width="1.4"/><circle cx="-22" cy="-4" r="7" fill="#3b3a46"/><circle cx="22" cy="-4" r="7" fill="#3b3a46"/><circle cx="-22" cy="-4" r="2.6" fill="#cfd6de"/><circle cx="22" cy="-4" r="2.6" fill="#cfd6de"/></g>', x, y, s);
/** Un danfo, le minibus jaune à bandes noires de Lagos. */
const danfo = (x, y, s = 1) => put('<g stroke-linejoin="round"><path d="M-38 -4V-26Q-38 -33 -30 -33H18Q27 -33 32 -21L38 -15V-4Z" fill="#ffc928" stroke="#8a6410" stroke-width="2"/><path d="M-38 -15H38V-10H-38Z" fill="#2f2a3a"/><path d="M-32 -29H-19V-18H-32ZM-15 -29H-2V-18H-15ZM2 -29H16Q21 -29 25 -18H2Z" fill="#cdeef6" stroke="#8a6410" stroke-width="1.4"/><circle cx="-22" cy="-4" r="7" fill="#2f2a3a"/><circle cx="21" cy="-4" r="7" fill="#2f2a3a"/><circle cx="-22" cy="-4" r="2.6" fill="#cfd6de"/><circle cx="21" cy="-4" r="2.6" fill="#cfd6de"/></g>', x, y, s);
/** Des rochers de granit posés les uns sur les autres, comme sur les hauts plateaux du Zimbabwe. */
const rocks = (x, y, s = 1, c = '#c9a68c', dark = '#a5806a') => put(`<g stroke="${dark}" stroke-width="2.2" stroke-linejoin="round"><path d="M-46 2Q-52 -26 -28 -32Q-2 -38 16 -30Q44 -30 46 2Z" fill="${c}"/><path d="M-26 -33Q-34 -60 -10 -64Q20 -68 26 -50Q30 -36 14 -31Q-8 -28 -26 -33Z" fill="${c}"/><path d="M-20 -66Q-26 -88 0 -92Q30 -94 30 -78Q28 -64 8 -62Q-10 -60 -20 -66Z" fill="${c}"/></g><path d="M-34 -22Q-24 -28 -10 -28M-18 -54Q-10 -60 4 -60M-10 -82Q0 -88 14 -86" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/><path d="M18 -14Q30 -12 38 -6M8 -40Q18 -40 24 -46" fill="none" stroke="${dark}" stroke-width="2" stroke-linecap="round" opacity=".6"/>`, x, y, s);
/** Un nid de tisserin : une boule tressée, suspendue, avec son entrée en bas. */
const nest = (x, y, s = 1, c = '#e3bd62', line = '#a87f2c') => put(`<path d="M0 -26V-14" stroke="${line}" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -16Q20 -14 19 5Q18 20 6 22Q-2 24 -9 20Q-20 15 -19 2Q-18 -14 0 -16Z" fill="${c}" stroke="${line}" stroke-width="1.8"/><path d="M-15 -5Q0 -14 15 -3M-18 4Q0 -5 18 7M-14 13Q0 5 15 15M-8 -13Q-14 4 -6 18M7 -13Q15 2 9 18" fill="none" stroke="${line}" stroke-width="1.3" opacity=".75"/><ellipse cx="-3" cy="17" rx="7" ry="4" fill="#6b4a1c"/>`, x, y, s);
/** Le grand nid : `colors` : les fils déjà tissés ; done : il est fini. */
const bigNest = (x, y, s, colors, done = true) => {
  const thread = (i, c) => { const yy = -40 + i * 15; const w = Math.sqrt(Math.max(0, 1 - ((yy + 2) / 50) ** 2)) * 53; return `<path d="M${(-w).toFixed(1)} ${yy}Q0 ${yy + 17} ${w.toFixed(1)} ${yy}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`; };
  return put(`<path d="M0 -76V-48" stroke="#8a6322" stroke-width="5" stroke-linecap="round"/>${done
    ? '<ellipse cx="0" cy="-2" rx="58" ry="52" fill="#ebc76e" stroke="#a87f2c" stroke-width="3"/>'
    : '<path d="M-58 -2Q-56 -34 -34 -44L-22 -30L-8 -50L4 -32L20 -52L30 -32L46 -36Q58 -20 58 -2A58 52 0 0 1 -58 -2Z" fill="#e9d6a6" stroke="#b59a5e" stroke-width="3" stroke-linejoin="round"/>'}
    ${colors.map((c, i) => thread(i, c)).join('')}<path d="M-48 -18Q0 10 48 -20M-54 4Q0 30 54 2M-40 26Q0 42 40 26M-30 -38Q-48 6 -22 40M0 -46Q-10 0 2 48M30 -40Q48 4 22 42" fill="none" stroke="#8a6322" stroke-width="1.6" opacity=".4"/><ellipse cx="2" cy="20" rx="17" ry="14" fill="#6b4a1c"/><path d="M-14 24Q2 36 18 24" fill="none" stroke="#c79a3a" stroke-width="4" stroke-linecap="round"/>`, x, y, s);
};
const lantern = (x, y, c, s = 1) => put(`<circle r="17" cy="9" fill="${c}" opacity=".25"/><path d="M0 -8V-2" stroke="#5a4a3a" stroke-width="2"/><path d="M-6 -2H6L9 9L6 19H-6L-9 9Z" fill="${c}" stroke="#5a4a3a" stroke-width="1.6" stroke-linejoin="round"/><path d="M-3 3V14M3 3V14" stroke="#fff" stroke-width="2" opacity=".6"/>`, x, y, s);
const note = (x, y, c, s = 1) => put(`<ellipse cx="0" cy="0" rx="6" ry="4.6" transform="rotate(-18)" fill="${c}"/><path d="M5.4 -1.5V-22Q13 -19 13 -11" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round"/>`, x, y, s);

// ---------- Instruments (posés debout, base en 0,0) ----------
// Kora : 21 cordes, 11 à gauche et 10 à droite, sur une demi-calebasse couverte de peau.
const koraStrings = (n, side) => Array.from({ length: n }, (_, i) => `M${(side * (4.2 + i * 0.95)).toFixed(1)} ${(-33 + i * 1.5).toFixed(1)}L${(side * 2.6).toFixed(1)} ${-68 - i * 5}`).join('');
const KORA = `<path d="M-3.6 -44L-3 -134H3L3.6 -44Z" fill="#a5642f" stroke="#6b3a18" stroke-width="1.8"/><path d="${Array.from({ length: 11 }, (_, i) => `M-4 ${-68 - i * 5}H4`).join('')}" stroke="#5a2f14" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="0" cy="-32" r="33" fill="#c9833c" stroke="#7a4519" stroke-width="2.6"/><circle cx="0" cy="-32" r="28.5" fill="#f7e6c4"/>${dots(Array.from({ length: 20 }, (_, i) => [+(30.7 * Math.cos((i * Math.PI) / 10)).toFixed(1), +(-32 + 30.7 * Math.sin((i * Math.PI) / 10)).toFixed(1)]), '#f3cf62', 1.7)}
<circle cx="-17" cy="-42" r="4.6" fill="#6b3a18"/><path d="M-19 -12V-78M19 -12V-78" stroke="#8a4f22" stroke-width="4.4" stroke-linecap="round"/><path d="M-20 -21H20" stroke="#8a4f22" stroke-width="3.4" stroke-linecap="round"/>
<path d="M-15 -14L-4 -35H4L15 -14Z" fill="#8a4f22" stroke="#5a2f14" stroke-width="1.6" stroke-linejoin="round"/><g fill="none" stroke="#fffdf2" stroke-width=".62"><path d="${koraStrings(11, -1)}"/><path d="${koraStrings(10, 1)}"/></g><path d="M0 -14V-3" stroke="#8a7a55" stroke-width="2"/>`;
const DJEMBE_ART = '<path d="M-25 -66Q-25 -40 -10 -31Q-8 -26 -10 -20L-17 0H17L10 -20Q8 -26 10 -31Q25 -40 25 -66Z" fill="#b5672f" stroke="#6b3a18" stroke-width="2.4" stroke-linejoin="round"/><path d="M-24 -62L-14 -38L-7 -60L0 -34L7 -60L14 -38L24 -62" fill="none" stroke="#fff3da" stroke-width="2" stroke-linejoin="round"/><path d="M-13 -9H13M-11 -15H11" stroke="#7e431c" stroke-width="2.4"/><path d="M-25 -56Q0 -47 25 -56" fill="none" stroke="#3f7f6a" stroke-width="3.6"/><ellipse cx="0" cy="-67" rx="26.5" ry="9.5" fill="#fbe9c6" stroke="#6b3a18" stroke-width="2.4"/><ellipse cx="0" cy="-67" rx="12" ry="4.2" fill="#e8c892"/>';
/** Un dunun couché, joué à la baguette. */
const DUNUN = '<path d="M-26 -17H26V17H-26Z" fill="#c0483a" stroke="#6d231a" stroke-width="2"/><path d="M-25 -16L-14 16L-3 -16L8 16L19 -16L26 6" fill="none" stroke="#fff3da" stroke-width="1.8"/><ellipse cx="-26" cy="0" rx="7" ry="18" fill="#fbe9c6" stroke="#6d231a" stroke-width="2.2"/><path d="M26 -17A7 17 0 0 1 26 17" fill="#c0483a" stroke="#6d231a" stroke-width="2.2"/>';
/** Balafon : vingt lames de plus en plus courtes sur un cadre, et leurs calebasses dessous. */
const BALAFON = `<path d="M-84 -8L84 -14V-4L-84 10Z" fill="#8a4f22" stroke="#5a2f14" stroke-width="1.8" stroke-linejoin="round"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${-74 + i * 16.4}" cy="${(13 - i * 1).toFixed(1)}" r="${(10.4 - i * 0.55).toFixed(1)}" fill="#e0a850" stroke="#8a5a1c" stroke-width="1.6"/><circle cx="${-74 + i * 16.4}" cy="${(14 - i).toFixed(1)}" r="2.2" fill="#fff6dc"/>`).join('')}${Array.from({ length: 20 }, (_, i) => { const x = -84 + i * 8.5; const l = 23 - i * 0.6; return `<path d="M${x.toFixed(1)} ${(-10 - l - i * 0.15).toFixed(1)}h6.6v${(l * 1.7).toFixed(1)}h-6.6Z" fill="${i % 2 ? '#b5672f' : '#c97a3c'}" stroke="#6b3a18" stroke-width="1.1"/>`; }).join('')}<path d="M-86 -24L86 -23M-86 -7L86 -12" stroke="#fff3da" stroke-width="1.3" opacity=".8"/>`;
/** Dùndún : un sablier de bois, une peau à chaque bout, et des cordes tout autour ; sa baguette est courbe. */
const DUNDUN = `<path d="M-27 -58Q-24 -44 -10 -33Q-24 -22 -27 -8H27Q24 -22 10 -33Q24 -44 27 -58Z" fill="#a5642f" stroke="#5a2f14" stroke-width="2"/><path d="${Array.from({ length: 11 }, (_, i) => { const x = -27 + i * 5.4; return `M${x.toFixed(1)} -58Q${(x * 0.72).toFixed(1)} -33 ${x.toFixed(1)} -8`; }).join('')}" fill="none" stroke="#fff3da" stroke-width="1.7"/><path d="M-18.4 -33H18.4" stroke="#8a5cc4" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="-8" rx="29" ry="8.5" fill="#e8c892" stroke="#5a2f14" stroke-width="2.4"/><ellipse cx="0" cy="-59" rx="29" ry="9.5" fill="#fbe9c6" stroke="#5a2f14" stroke-width="2.4"/>`;
const STICK = '<path d="M-24 14Q0 8 11 -5Q17 -14 27 -11" fill="none" stroke="#5a2f14" stroke-width="7" stroke-linecap="round"/><path d="M-24 14Q0 8 11 -5Q17 -14 27 -11" fill="none" stroke="#c97a3c" stroke-width="3.8" stroke-linecap="round"/>';
/** Mbira : 22 languettes (7 et 6 à gauche, 9 à droite), dans une grande calebasse bordée de coquillages. */
const tines = (list) => list.map(([x, y, l]) => `<path d="M${x} ${y}V${y + l}" stroke="#565d6c" stroke-width="4.1" stroke-linecap="round"/><path d="M${x} ${y}V${y + l - 0.6}" stroke="#dfe5ee" stroke-width="2.3" stroke-linecap="round"/>`).join('');
const MBIRA = `<circle cx="0" cy="-44" r="44" fill="#d99a48" stroke="#8a5519" stroke-width="2.6"/><circle cx="0" cy="-44" r="36" fill="#6b3f1a"/>${Array.from({ length: 14 }, (_, i) => `<ellipse cx="${(40 * Math.cos((i * Math.PI) / 7)).toFixed(1)}" cy="${(-44 + 40 * Math.sin((i * Math.PI) / 7)).toFixed(1)}" rx="4" ry="2.8" fill="#fff6e6" stroke="#b58a56" stroke-width="1"/>`).join('')}
<path d="M-28 -72H28V-14Q28 -10 24 -10H-24Q-28 -10 -28 -14Z" fill="#b87a3e" stroke="#6b3f1a" stroke-width="2.4" stroke-linejoin="round"/><circle cx="19" cy="-18" r="4.6" fill="#4a2a10"/>
${tines([...Array.from({ length: 7 }, (_, i) => [-25 + i * 4.2, -67, 33 + Math.abs(i - 5) * 1.6]), ...Array.from({ length: 6 }, (_, i) => [-22.8 + i * 4.2, -65, 21 - i * 0.6]), ...Array.from({ length: 9 }, (_, i) => [5.4 + i * 2.55, -67, 33 - i * 2.3])])}<path d="M-27 -60H27" stroke="#3e424d" stroke-width="4.4" stroke-linecap="round"/><path d="M-20 -17H8" stroke="#8d95a5" stroke-width="4" stroke-linecap="round"/>${dots([[-16, -17], [-8, -17], [0, -17]], '#fff6e6', 2.8)}`;
const BELL = `<g transform="translate(0 -14) scale(1.05)">${bellArt}</g><path d="M22 -58L-26 -22" stroke="#8a5a2f" stroke-width="5" stroke-linecap="round"/>`;
const guitarArt = '<path d="M0 -38Q-15 -38 -14 -25Q-13 -19 -18 -13Q-22 2 0 3Q22 2 18 -13Q13 -19 14 -25Q15 -38 0 -38Z" fill="#e0574a" stroke="#7a2a22" stroke-width="2.2"/><path d="M-3 -34V-88H3V-34Z" fill="#8a5a3a" stroke="#4d2f1c" stroke-width="1.6"/><path d="M-5 -88L-4 -103H5L4 -88Z" fill="#4d2f1c"/><path d="M-9 -22H9M-9 -10H9" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M-1.5 -12V-86M1.5 -12V-86" stroke="#fff3da" stroke-width=".8"/>';
const MIC = '<path d="M0 0V-62" stroke="#59606e" stroke-width="4"/><path d="M-20 2Q0 -8 20 2Z" fill="#59606e"/><path d="M-9 -92Q-9 -104 0 -104T9 -92V-78Q9 -68 0 -68T-9 -78Z" fill="#c9d0da" stroke="#59606e" stroke-width="2.2"/><path d="M-9 -88H9M-9 -80H9M-4 -103V-69M4 -103V-69" stroke="#59606e" stroke-width="1.2"/><path d="M-15 -86V-78Q-14 -62 0 -62T15 -78V-86" fill="none" stroke="#59606e" stroke-width="3" stroke-linecap="round"/>';
/** L'étoffe kete : des bandes étroites aux briques larges ou étroites, comme le deux et le trois. */
const keteBand = (x, y, n, w, hh, colors) => Array.from({ length: n }, (_, i) => `<path d="M${(x + i * w).toFixed(1)} ${y}h${w}v${hh}h-${w}Z" fill="${colors[i % colors.length]}"/>`).join('');

// ---------- Décors ----------
const frame = (inner) => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
const SCENES = {
  // Le matin, au bord du fleuve Gambie.
  fleuve: frame(`<rect width="680" height="240" fill="#ffe2ba"/>${sun(452, 62, 24, '#ffb84d')}${cloud(270, 40, 1.1, '#fff4e2')}${cloud(560, 32, 0.9, '#fff4e2')}
    <path d="M0 110Q90 92 170 104T360 98T540 106T680 96V150H0Z" fill="#8fb878"/>${acacia(246, 112, 0.6)}${acacia(404, 108, 0.5)}${acacia(520, 112, 0.7)}
    <path d="M0 122Q180 108 350 118T680 112V204H0Z" fill="#6cb9cf"/>${ripples([[120, 142], [250, 136], [420, 140], [560, 134], [470, 160], [210, 164]])}
    ${pirogue(470, 154, 0.86, '#2f9aa8', '#fff3c4')}${pirogue(220, 150, 0.66)}
    <path d="M0 188Q180 166 340 176T680 170V240H0Z" fill="#e6bd82"/><path d="M0 206Q200 190 380 196T680 192V240H0Z" fill="#d8a868"/>
    <path d="M250 214Q340 200 432 214Q340 228 250 214Z" fill="#c0483a"/><path d="M262 214Q340 204 420 214" fill="none" stroke="#ffd45e" stroke-width="3" stroke-dasharray="9 7"/>${put(KORA, 340, 214, 1.32)}${grass([[196, 214], [486, 208], [500, 212, 0.8]], '#8ea04c')}`),
  // Midi, dans une cour de Haute-Guinée.
  cour: frame(`<rect width="680" height="240" fill="#a9dcef"/>${cloud(330, 34, 1.3)}${cloud(480, 52, 0.9)}<path d="M0 116Q160 96 340 110T680 100V170H0Z" fill="#8dbd78"/>
    ${kapok(520, 172, 1.05)}${house(150, 160, 84, '#f0c48a', '#2f7f9a', 1.12)}${house(284, 156, 74, '#f7ead0', '#3f8a5a')}${house(394, 158, 70, '#e8987a', '#2f6f8a')}
    <path d="M0 158Q200 146 380 152T680 148V240H0Z" fill="#dba06a"/><path d="M0 190Q220 176 400 182T680 176V240H0Z" fill="#cc8a54"/>
    ${put(DUNUN, 236, 192, 0.95)}${put(DJEMBE_ART, 286, 192, 0.92)}${put(DJEMBE_ART, 342, 186, 1.02)}${put(DJEMBE_ART, 398, 192, 0.92)}<ellipse cx="342" cy="222" rx="96" ry="8" fill="#a86c3c" opacity=".45"/>${put(BALAFON, 342, 206, 1.06)}`),
  // L'après-midi, sur la lagune de Keta.
  lagune: frame(`<rect width="680" height="240" fill="#bfeaf0"/>${sun(262, 48, 19, '#ffe08a')}${cloud(430, 42, 1.2)}<path d="M0 104Q170 96 340 102T680 98V128H0Z" fill="#7fc08d"/>${palm(210, 116, 0.62)}${palm(500, 116, 0.74, -10)}${palm(530, 118, 0.56, 10)}
    <path d="M0 116Q200 108 400 114T680 110V190H0Z" fill="#4fb8c4"/>${ripples([[230, 132], [380, 128], [500, 140], [300, 150], [440, 156], [160, 156]])}${pirogue(306, 140, 0.8, '#f0a92e', '#fff')}${pirogue(438, 134, 0.6, '#8a5cc4', '#ffd45e')}
    <path d="M0 180Q180 164 360 172T680 168V240H0Z" fill="#f3dca8"/><path d="M0 206Q200 194 400 200T680 196V240H0Z" fill="#e8c98a"/>
    <g transform="rotate(-2 340 190)"><path d="M184 176V216M496 176V216" stroke="#8a5a2f" stroke-width="6" stroke-linecap="round"/>${keteBand(188, 183, 6, 50.7, 13, ['#e8833a', '#ffd45e', '#c0483a', '#f7ead0'])}${keteBand(188, 198, 9, 33.8, 13, ['#1f98a3', '#fff3c4', '#2f5f86'])}<path d="M188 183H492V211H188Z" fill="none" stroke="#7a4a22" stroke-width="2"/></g>
    ${put(BELL, 344, 190, 1.45)}`),
  // Le soir, dans un studio de Lagos.
  studio: frame(`<rect width="680" height="240" fill="#5a4a86"/><path d="M0 0H680V26H0Z" fill="#4a3c72"/>
    <path d="M196 26H484V136H196Z" fill="#f59a6a"/><path d="M196 26H484V72H196Z" fill="#8a5c9e"/><path d="M196 60H484V96H196Z" fill="#d9778a" opacity=".6"/><circle cx="414" cy="86" r="15" fill="#ffdf8a"/>
    <path d="M196 136V96H214V80H234V104H248V66H258V56H264V66H274V100H292V86H314V108H330V72H352V98H368V110H386V90H404V104H420V78H440V100H456V88H484V136Z" fill="#4b3f77"/>
    ${dots([[204, 104], [224, 90], [224, 100], [254, 76], [266, 88], [302, 96], [340, 82], [340, 94], [346, 106], [394, 98], [430, 88], [430, 98], [470, 98]], '#ffe08a', 2.1)}${danfo(356, 134, 0.66)}
    <path d="M190 20H490V142H190Z" fill="none" stroke="#2f2650" stroke-width="7"/><path d="M340 24V138" stroke="#2f2650" stroke-width="4"/>
    <path d="M0 160H680V240H0Z" fill="#7a5a94"/><path d="M0 160H680" stroke="#4a3c72" stroke-width="4"/>
    ${put(guitarArt, 228, 206, 0.98, -10)}<path d="M396 176H500L512 222H384Z" fill="#3c3357" stroke="#241d3c" stroke-width="2.4" stroke-linejoin="round"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${404 + i * 14} 188V210" stroke="#7a6fa8" stroke-width="2.6" stroke-linecap="round"/><path d="M${400 + i * 14} ${194 + ((i * 5) % 12)}h8" stroke="${THREADS[i % 6]}" stroke-width="5" stroke-linecap="round"/>`).join('')}
    <ellipse cx="334" cy="224" rx="60" ry="8" fill="#5f4478"/>${put(MIC, 384, 222, 1.12)}${put(DUNDUN, 324, 226, 1.3)}${put(STICK, 286, 160, 0.9, -30)}`),
  // L'aube, sur les hauts plateaux du Zimbabwe.
  rochers: frame(`<rect width="680" height="240" fill="#cfe0f5"/><path d="M0 60Q200 44 400 58T680 48V160H0Z" fill="#ffd9b0"/>${sun(330, 88, 22, '#ff9f5a')}<path d="M0 118Q120 92 230 108T470 100T680 108V180H0Z" fill="#b7a5c4"/>
    ${rocks(192, 168, 1.5)}${rocks(500, 164, 1.42, '#c4a18a', '#9c7863')}${rocks(590, 168, 0.8)}${rocks(110, 166, 0.7, '#c4a18a', '#9c7863')}
    <path d="M0 154Q170 138 340 148T680 142V240H0Z" fill="#e7c56a"/><path d="M0 184Q200 168 400 176T680 170V240H0Z" fill="#d9ae4c"/>
    ${grass([[180, 184], [262, 178, 1.1], [424, 176, 1.1], [500, 180], [240, 206, 1.2], [446, 208, 1.2], [560, 190]], '#b98a2f')}<ellipse cx="340" cy="222" rx="74" ry="9" fill="#a87c2c" opacity=".5"/>${put(MBIRA, 340, 222, 1.42)}`),
  // La nuit, dans la clairière au bord de la Sangha.
  clairiere: frame(`<rect width="680" height="240" fill="#2e4a78"/><path d="M0 0H680V70Q340 96 0 66Z" fill="#26406b"/>${dots([[180, 20], [232, 44, 0.7], [286, 18], [402, 26, 0.7], [452, 50], [508, 18, 0.7], [560, 40]], '#fff6cf', 1.9)}
    <g fill="#2f6b56"><circle cx="150" cy="116" r="44"/><circle cx="212" cy="104" r="34"/><circle cx="474" cy="104" r="36"/><circle cx="536" cy="112" r="46"/><circle cx="620" cy="104" r="50"/><circle cx="50" cy="104" r="52"/></g><path d="M0 128Q340 108 680 128V190H0Z" fill="#2a5f4d"/>
    <path d="M0 168Q200 150 360 160T680 152V240H0Z" fill="#4f9a62"/><path d="M430 240Q470 206 560 196T680 176V240Z" fill="#3f86ac"/>${ripples([[520, 214], [580, 204], [486, 228]], 0.5)}<path d="M0 204Q200 188 360 194T480 210V240H0Z" fill="#3f8653"/>
    <path d="M176 12Q260 36 340 24T510 16" fill="none" stroke="#7a5236" stroke-width="13" stroke-linecap="round"/><path d="M176 12Q260 36 340 24T510 16" fill="none" stroke="#9a6b48" stroke-width="7" stroke-linecap="round"/><g fill="#3f8653"><ellipse cx="190" cy="6" rx="36" ry="13"/><ellipse cx="262" cy="12" rx="26" ry="10"/><ellipse cx="430" cy="6" rx="34" ry="12"/><ellipse cx="506" cy="4" rx="40" ry="14"/></g>
    ${bigNest(340, 112, 1.16, THREADS)}${nest(236, 70, 0.8)}${nest(448, 62, 0.8)}${lantern(204, 60, '#ffd45e')}${lantern(272, 62, '#ff9f6a', 0.8)}${lantern(414, 60, '#8fe0c0', 0.8)}${lantern(484, 54, '#ffb3cf')}
    ${put(KORA, 252, 222, 0.62, -8)}${put(DJEMBE_ART, 298, 230, 0.6)}${put(BELL, 338, 222, 0.6)}${put(DUNDUN, 378, 230, 0.58)}${put(MBIRA, 424, 228, 0.54)}`),
};

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
/** Pintade : ardoise à pois blancs, tête nue bleu pâle, petit casque et deux barbillons rouges. */
const pastille = {
  name: 'Pastille', body: '#5d6484', belly: '#747ca0',
  back: '<path d="M22 70Q-2 74 -2 92Q12 98 28 92Z" fill="#4d5474" stroke="#383e5a" stroke-width="2.2" stroke-linejoin="round"/><path d="M98 70Q122 74 122 92Q108 98 92 92Z" fill="#4d5474" stroke="#383e5a" stroke-width="2.2" stroke-linejoin="round"/><path d="M50 34Q47 16 58 6Q68 4 70 14Q70 24 72 34Z" fill="#c98a4a" stroke="#7d5020" stroke-width="2.2" stroke-linejoin="round"/>',
  extra: `${dots([[24, 62], [32, 48], [88, 48], [96, 62], [20, 76], [100, 76], [22, 90], [98, 90], [34, 98], [86, 98], [46, 100], [74, 100], [60, 97], [50, 37], [70, 37], [41, 41], [79, 41], [30, 84, 0.8], [90, 84, 0.8]], '#fff', 2.7)}${dots([[4, 84], [12, 90], [14, 80], [116, 84], [108, 90], [106, 80]], '#fff', 2.1)}<path d="M60 42Q88 42 90 66Q90 90 60 91Q30 90 30 66Q32 42 60 42Z" fill="#cfe4f3" stroke="#8fb3cc" stroke-width="2"/>`,
  front: `<path d="M50 80Q41 82 41.5 91Q46 97 51.5 91Q54 86 54 82Z" fill="#e8503f" stroke="#9c2b20" stroke-width="1.7" stroke-linejoin="round"/><path d="M70 80Q79 82 78.5 91Q74 97 68.5 91Q66 86 66 82Z" fill="#e8503f" stroke="#9c2b20" stroke-width="1.7" stroke-linejoin="round"/><path d="M50 76Q60 68 70 76Q69 86 60 91Q51 86 50 76Z" fill="#f2a03d" stroke="#a5661a" stroke-width="2" stroke-linejoin="round"/><path d="M51.5 80Q60 85 68.5 80" fill="none" stroke="#a5661a" stroke-width="1.7" stroke-linecap="round"/><path d="M36 56Q42 51 49 55M84 56Q78 51 71 55" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
};
/** Phacochère : grand groin plat, défenses recourbées, crinière rousse et petites bosses sur les joues. */
const mirliton = {
  name: 'Mirliton', body: '#b5907a', belly: '#c9a893',
  back: `${both('<path d="M30 52Q8 40 8 22Q26 20 42 38Z" fill="#a07a64" stroke="#694a38" stroke-width="2.2" stroke-linejoin="round"/><path d="M29 45Q17 37 15 28Q26 29 35 38Z" fill="#e3b9a4"/>')}<path d="M40 38Q36 14 46 22Q46 4 55 15Q60 -2 66 14Q76 4 75 21Q86 14 80 38Z" fill="#a5492a" stroke="#6e2c17" stroke-width="2.2" stroke-linejoin="round"/>`,
  extra: '<path d="M48 31Q60 40 72 31Q66 50 60 54Q54 50 48 31Z" fill="#a5492a"/><g fill="#a07a64" stroke="#7d5c49" stroke-width="1.6"><ellipse cx="25" cy="70" rx="5" ry="6"/><ellipse cx="95" cy="70" rx="5" ry="6"/></g>',
  front: `<path d="M39 88Q26 87 25 73Q25 68 30 68Q31 78 43 80Z" fill="#fffaf0" stroke="#a8967c" stroke-width="1.9" stroke-linejoin="round"/><path d="M81 88Q94 87 95 73Q95 68 90 68Q89 78 77 80Z" fill="#fffaf0" stroke="#a8967c" stroke-width="1.9" stroke-linejoin="round"/><ellipse cx="60" cy="84" rx="23" ry="14.5" fill="#d9ab95" stroke="#7d5c49" stroke-width="2.2"/><ellipse cx="51" cy="82" rx="4.4" ry="5.6" fill="#7a4a3a"/><ellipse cx="69" cy="82" rx="4.4" ry="5.6" fill="#7a4a3a"/><path d="M48 97Q60 105 72 97" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
};
/** Caméléon : deux yeux en tourelle qui regardent chacun de leur côté, une crête, et la queue en spirale. */
const turret = (x, y, look) => `<circle cx="${x}" cy="${y}" r="17" fill="#cfe06a" stroke="#6f8424" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="12.6" fill="#e8833a" stroke="#a8541c" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="8.6" fill="#fff"/><circle cx="${x + look[0]}" cy="${y + look[1]}" r="4.8" fill="${INK}"/><circle cx="${x + look[0] - 1.5}" cy="${y + look[1] - 1.8}" r="1.6" fill="#fff"/>`;
const zigzieux = {
  name: 'Zigzieux', body: '#a9c63f', belly: '#e6ee9a',
  back: '<g fill="none" stroke-linecap="round"><path d="M88 102Q121 100 121 62Q121 25 104 25Q90 26 92 39Q95 50 106 46Q112 42 108 36" stroke="#6f8424" stroke-width="9.4"/><path d="M88 102Q121 100 121 62Q121 25 104 25Q90 26 92 39Q95 50 106 46Q112 42 108 36" stroke="#a9c63f" stroke-width="5.6"/><path d="M121 62Q121 25 104 25Q90 26 92 39Q95 50 106 46" stroke="#1f98a3" stroke-width="5.6" stroke-dasharray="4 9" stroke-linecap="butt"/></g><path d="M36 42Q42 10 62 2Q80 12 84 42Z" fill="#8fae30" stroke="#6f8424" stroke-width="2.4" stroke-linejoin="round"/><path d="M50 35Q54 17 62 9M63 35Q65 20 62 9M75 37Q74 20 62 9" fill="none" stroke="#1f98a3" stroke-width="3.2" stroke-linecap="round"/>',
  extra: '<g fill="none" stroke-linecap="round"><path d="M18 82Q28 86 33 97M102 82Q92 86 87 97" stroke="#1f98a3" stroke-width="6"/><path d="M22 72Q26 76 27 80M98 72Q94 76 93 80" stroke="#e8833a" stroke-width="5"/><path d="M46 96Q50 101 50 106M74 96Q70 101 70 106" stroke="#1f98a3" stroke-width="5"/></g>',
  front: `<path d="M32 82Q60 72 88 82Q84 101 60 102Q36 101 32 82Z" fill="#dbe88a"/>${turret(39, 62, [-3.6, -2.4])}${turret(81, 62, [3.4, 3])}<path d="M33 83Q60 101 87 83" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><circle cx="56" cy="79" r="1.5" fill="#6f8424"/><circle cx="64" cy="79" r="1.5" fill="#6f8424"/>`,
};
/** Pangolin : un manteau d'écailles, un long museau pâle, et un casque de studio. */
const scale = (x, y, r, c) => `<path d="M${x - r} ${y - r * 0.55}Q${x - r} ${y + r * 0.75} ${x} ${y + r}Q${x + r} ${y + r * 0.75} ${x + r} ${y - r * 0.55}Z" fill="${c}" stroke="#74492a" stroke-width="1.5" stroke-linejoin="round"/>`;
const scales = (rows) => rows.map(([y, xs, r], k) => xs.map((x, i) => scale(x, y, r, ['#b97c48', '#c88d57'][(i + k) % 2])).join('')).reverse().join('');
const rouloulou = {
  name: 'Rouloulou', body: '#c08650',
  back: `<path d="M86 94Q116 104 121 78Q124 56 108 48Q112 64 104 74Q96 82 84 80Z" fill="#b97c48" stroke="#74492a" stroke-width="2.2" stroke-linejoin="round"/>${[[112, 58, 5], [116, 68, 5.6], [115, 79, 6], [108, 88, 6.4], [98, 91, 6.4]].map(([x, y, r]) => scale(x, y, r, '#c88d57')).join('')}`,
  extra: `${scales([[37, [48, 60, 72], 8.5], [45, [35, 47, 60, 73, 85], 8.5], [55, [25, 33, 87, 95], 8.5], [67, [21, 99], 8], [79, [20, 100], 8], [91, [23, 97], 8]])}<path d="M60 50Q90 50 92 74Q92 100 60 105Q28 100 28 74Q30 50 60 50Z" fill="#f3dcc0" stroke="#b98f68" stroke-width="2"/>`,
  front: `<path d="M50 78Q52 92 56 97Q60 101 64 97Q68 92 70 78Q60 72 50 78Z" fill="#e8c6a2" stroke="#a87c56" stroke-width="2" stroke-linejoin="round"/><ellipse cx="60" cy="97" rx="4.6" ry="3.4" fill="#6b4330"/><path d="M42 91Q46 97 53 96" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/><path d="M20 66Q18 21 60 20Q102 21 100 66" fill="none" stroke="#3c3357" stroke-width="6.4" stroke-linecap="round"/><g stroke="#3c3357" stroke-width="2.2"><rect x="11" y="56" width="15" height="25" rx="7.5" fill="#8a5cc4"/><rect x="94" y="56" width="15" height="25" rx="7.5" fill="#8a5cc4"/></g>`,
};
/** Zébreau : rayures, crinière en brosse, bout du nez noir. */
const rayou = {
  name: 'Rayou', body: '#fdfaf5',
  back: `${both('<path d="M34 46Q16 36 18 12Q21 6 28 10Q44 22 48 38Z" fill="#fdfaf5" stroke="#4a4458" stroke-width="2.4" stroke-linejoin="round"/><path d="M34 40Q24 32 24 18Q34 24 40 36Z" fill="#f3c3cb"/><path d="M19 16Q20 7 27 10Q32 14 36 19Q26 18 19 22Z" fill="#3a3448"/>')}<path d="M46 36Q43 8 60 -1Q77 8 74 36Z" fill="#3a3448" stroke="#2a2536" stroke-width="2"/><path d="M52 34Q49 16 54 7M60 34V2M68 34Q71 16 66 7" stroke="#fdfaf5" stroke-width="4" stroke-linecap="round"/>`,
  extra: '<g fill="#3a3448"><path d="M56 31H64L61 56H59Z"/><path d="M43 33Q49 32 51 32L53 51Q46 46 43 33ZM77 33Q71 32 69 32L67 51Q74 46 77 33Z"/><path d="M30 41Q36 36 38 36Q38 47 44 54Q33 53 30 41ZM90 41Q84 36 82 36Q82 47 76 54Q87 53 90 41Z"/><path d="M18 62Q24 58 34 65Q26 69 16.4 71ZM102 62Q96 58 86 65Q94 69 103.6 71Z"/><path d="M16.2 79Q26 77 31 82Q25 88 17.4 88ZM103.8 79Q94 77 89 82Q95 88 102.6 88Z"/><path d="M21 95Q30 90 36 93Q34 101 29 103ZM99 95Q90 90 84 93Q86 101 91 103Z"/></g>',
  front: `<path d="M60 74Q82 73 82 88Q81 103 60 104Q39 103 38 88Q38 73 60 74Z" fill="#4c4559" stroke="#2f2a3a" stroke-width="2"/><ellipse cx="50" cy="84" rx="3.6" ry="4.4" fill="#1f1b28"/><ellipse cx="70" cy="84" rx="3.6" ry="4.4" fill="#1f1b28"/><path d="M49 94Q60 101 71 94" fill="none" stroke="#fdfaf5" stroke-width="2.6" stroke-linecap="round"/>`,
};
/** Tisserin : jaune vif, masque noir, gros bec conique, et un brin d'herbe pour son nid. */
const brindille = {
  name: 'Brindille', body: '#ffd23f', belly: '#ffe58a', wears: 'afriqueTengaade',
  back: `${both('<path d="M24 66Q-2 62 -3 88Q12 96 30 90Z" fill="#c9a01e" stroke="#7d6110" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 82Q14 76 25 78M8 89Q17 84 27 85" fill="none" stroke="#3a3448" stroke-width="3.4" stroke-linecap="round"/>')}<path d="M52 103L46 119L60 113L74 119L68 103Z" fill="#c9a01e" stroke="#7d6110" stroke-width="2" stroke-linejoin="round"/>`,
  extra: '<path d="M60 57Q72 50 86 57Q98 66 92 80Q82 95 60 98Q38 95 28 80Q22 66 34 57Q48 50 60 57Z" fill="#3a3448"/><circle cx="44" cy="70" r="11.6" fill="#fff4d0"/><circle cx="76" cy="70" r="11.6" fill="#fff4d0"/>',
  front: '<path d="M14 101Q50 78 70 87Q92 95 112 78" fill="none" stroke="#4f8a34" stroke-width="5.4" stroke-linecap="round"/><path d="M14 101Q50 78 70 87Q92 95 112 78" fill="none" stroke="#8fd05c" stroke-width="2.8" stroke-linecap="round"/><path d="M47 77Q60 67 73 77Q71 90 60 96Q49 90 47 77Z" fill="#6b6478" stroke="#2a2536" stroke-width="2" stroke-linejoin="round"/><path d="M49 82Q60 88 71 82" fill="none" stroke="#2a2536" stroke-width="2" stroke-linecap="round"/><path d="M52 78Q59 73 64 75" fill="none" stroke="#a59eb5" stroke-width="2.4" stroke-linecap="round"/>',
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const ICON = {
  kora: icon(put(KORA, 19, 60, 0.45, 24)),
  djembe: icon(put(DJEMBE_ART, 32, 60, 0.74)),
  cloche: icon(put(BELL, 33, 48, 0.8)),
  dundun: icon(`${put(DUNDUN, 28, 60, 0.8)}${put(STICK, 47, 16, 0.6, -20)}`),
  mbira: icon(put(MBIRA, 32, 62, 0.68)),
  nid: icon(bigNest(32, 38, 0.5, THREADS)),
};

// ---------- Musique (composée pour l'appli) ----------
const rest = (beats) => Object.assign([], { beats });
const shift = (notes, d) => Object.assign(notes.map((n) => ({ ...n, midi: n.midi + d })), { beats: notes.beats });
const at = (places, beats, midi) => Object.assign(places.map((p) => ({ midi: typeof midi === 'function' ? midi(p) : midi, at: p, len: 1 })), { beats });
const oneOf = (a) => a[Math.floor(Math.random() * a.length)];

// 1. Kora : un motif qui tourne (les pouces dans le grave, les index dans l'aigu), et des envolées par-dessus.
const POUCES = tune('F3:4 C4:4 G3:4 C4:4');
const INDEX = tune('- A4 C5 F5 | - E5 C5 G4 | - B4 D5 G5 | - E5 D5 B4');
const FIN = tune('F4:4');
const kumbengo = (turns, vel = 1) => [
  { instrument: 'kora', notes: join(loop(POUCES, 16 * turns), tune('F3:4')), vel: 0.85 * vel },
  { instrument: 'kora', notes: join(loop(INDEX, 16 * turns), tune('- A4 C5:2')), vel: 0.62 * vel },
];
const ENVOL_1 = tune('C6:2 B5 A5:.5 G5:.5 | A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 C5:.5 B4:.5 A4:.5 | B4:2 D5 B4 | C5:3 -');
const ENVOL_2 = tune('A4:.5 B4:.5 C5:.5 D5:.5 E5:.5 F5:.5 G5:.5 A5:.5 | B5:2 A5 G5 | A5:.5 G5:.5 E5:.5 D5:.5 B4 D5 | C5:.5 B4:.5 A4:.5 G4:.5 E4:2');
const CHANT = tune('C5:3 A4 | G4:3 - | B4:3 D5 | C5:3 - | A4:2 C5:2 | E5:2 D5 C5 | B4:2 A4 G4 | E4:3 -');

// 2. Djembé, dununs et balafon : chacun son motif de seize pas.
const DJ = 'b--tt-c-b-tt--c-';
const DOUM = hits('X-----x-X---x-x-');
const BALA = tune('G4:2 E4 G4 A4:2 G4 E4 | D4:2 E4 G4 E4 D4 C4:2');
const BALA_BAS = tune('C4:4 G3:4 A3:4 G3:4');
/** Une octave de balafon mandingue : sept marches presque égales, au lieu des tons et demi-tons du piano. */
const SEPT = Object.assign(Array.from({ length: 8 }, (_, i) => ({ midi: 60 + (i * 12) / 7, at: i, len: 1 })), { beats: 9 });
const cour = (...parts) => ({ pulse: 0.155, parts });
const BAND = { doum: { instrument: 'afriqueDoum', vel: 0.42 }, bala: { instrument: 'balafon', vel: 0.4 }, bas: { instrument: 'balafon', vel: 0.32 } };
const band = (doum, bala, bas) => [{ ...BAND.doum, notes: hits(doum) }, ...(bala ? [{ ...BAND.bala, notes: tune(bala) }] : []), ...(bas ? [{ ...BAND.bas, notes: tune(bas) }] : [])];

// 3. Trois contre deux, sur douze pas.
const tours = (n, places, midi) => join(...Array.from({ length: n }, () => at(places, 12, midi)));
const DEUX = [0, 3, 6, 9];
const TROIS = [0, 2, 4, 6, 8, 10];
const cloche = (n) => tours(n, CLOCHE, (p) => (p ? 60 : 45));
const finale12 = (midi) => Object.assign([{ midi, at: 0, len: 1 }], { beats: 3 });

// 4. Le tambour qui parle : trois hauteurs. Après un ton bas, un ton haut se fait en montant ; et l'inverse.
const TON = { b: 50, m: 55, h: 60 };
/** 'mh' → les coups d'un mot. */
function say(word) {
  const tones = [...word];
  return Object.assign(tones.map((t, i) => {
    const before = tones[i - 1];
    const slides = (before === 'b' && t === 'h') || (before === 'h' && t === 'b');
    return { at: i * 2, len: 2, midi: TON[slides ? before : t], ...(slides && { to: TON[t] }) };
  }), { beats: tones.length * 2 });
}
const MOTS = {
  calebasse: { word: 'mh', yoruba: 'igbá', label: 'la calebasse', sub: 'igbá : milieu, haut ↗', color: '#e8a33a' },
  corde: { word: 'mb', yoruba: 'igbà', label: 'la corde pour grimper', sub: 'igbà : milieu, bas ↘', color: '#6fbf73' },
  centaine: { word: 'mm', yoruba: 'igba', label: 'deux cents', sub: 'igba : milieu, milieu →', color: '#5cbdf0' },
  temps: { word: 'bb', yoruba: 'ìgbà', label: 'le temps', sub: 'ìgbà : bas, bas →', color: '#b197fc' },
};
const REPERE = Object.assign(['b', 'm', 'h'].map((t, i) => ({ at: i * 2, len: 2, midi: TON[t], vel: 0.5 })), { beats: 9 });
const speak = (...parts) => ({ pulse: 0.17, parts: [{ instrument: 'dundun', notes: join(...parts), vel: 0.95 }] });
const twice = (word) => [say(word), rest(3), say(word), rest(2)];
const PAIRES = {
  ca: ['calebasse', 'corde'], ac: ['corde', 'calebasse'], dc: ['centaine', 'corde'], tc: ['temps', 'calebasse'],
};
const pairSay = (id) => join(say(MOTS[PAIRES[id][0]].word), rest(2), say(MOTS[PAIRES[id][1]].word));

// 5. Mbira : deux parties pleines de trous, écrites ici déjà emboîtées. Une lettre par case dit à qui est la note.
const mesh = (notes, owner) => {
  const all = tune(notes).map((n) => n.midi);
  const part = (who) => all.map((m, i) => (owner[i] === who ? m : null));
  return { a: part('a'), b: part('b') };
};
export const HIGH = 67; // à partir de Sol4, on est dans la mélodie cachée
const EMBOITE = {
  colline: mesh('G3 G5 D5 C4 E5 C5 G3 D5 B4 D4 A4 D5', 'aabababaabab'),
  aube: mesh('A3 E5 C5 F3 A4 C5 C4 G4 E5 G3 D5 B4', 'abaababaabab'),
  galop: mesh('G3 D5 G5 E4 B4 E5 C4 E5 C5 D4 A4 D5', 'aabaabbabaab'),
  granit: mesh('C4 G5 E5 B3 D5 G5 A3 C5 E5 G3 B4 D5', 'aabbababbaab'),
  herbes: mesh('F3 C5 A4 G3 B4 D5 A3 C5 E5 E4 G4 B4', 'abbaabababba'),
  pluie: mesh('G3 B4 G5 C4 E5 G4 A3 E5 C5 D4 F5 A4', 'aababbabaabb'),
};
const lames = (cells, turns, keep = () => true) => Object.assign(Array.from({ length: turns }, (_, k) => cells.flatMap((midi, i) => (midi != null && keep(midi) ? [{ midi, at: k * 12 + i, len: 1 }] : []))).flat(), { beats: turns * 12 });
const { a: KUSHAURA, b: KUTSINHIRA } = EMBOITE.colline;
const HOSHO = (turns) => loop(hits('X-xx-xx-xx-x'), turns * 12);
const CHUTE = Object.assign([{ midi: 55, at: 0, len: 3 }, { midi: 67, at: 0, len: 3 }], { beats: 3 });

// 6. Quatre voix, quatre boucles de vingt-quatre pas ; puis la composition de l'enfant.
const VOIX = [
  tune('G4:3 E4:3 | G4 A4 G4 E4:3 | D4:3 E4:3 | G4:3 -:3'),
  tune('C4:5 - | A3:5 - | G3:5 - | A3:3 G3:3'),
  tune('- C5 E4 - C5 E4 | - C5 E4 - C5 E4 | - D5 G4 - D5 G4 | - C5 E4 C5:3'),
  tune('-:6 | E5:2 D5 C5:3 | -:6 | E5:2 D5 A4:3'),
];
/** `plan` : pour chaque tour, les voix qui chantent. */
const choeur = (plan, pulse = 0.165) => ({ pulse, parts: [
  ...VOIX.map((v, i) => ({ instrument: 'afriqueVoix', vel: [0.78, 0.7, 0.55, 0.58][i], notes: join(...plan.map((who) => (who.includes(i) ? v : rest(24))), ...(plan.at(-1).includes(i) ? [Object.assign([{ midi: [60, 60, 67, 72][i], at: 0, len: 5 }], { beats: 6 })] : [])) })).filter((p) => p.notes.length),
  ...(plan.some((who) => who.length > 1) ? [{ instrument: 'mains', vel: 0.3, notes: join(...plan.map((who) => (who.length > 1 ? loop(hits('X--x--'), 24) : rest(24)))) }] : []),
] });

const LIGNES = ['kora', 'balafon', 'afriqueVoix'];
const MBIRA_FOND = tune('C5 G4 E5 C5 G4 E5 | A4 E5 C5 A4 E5 C5 | G4 D5 G4 E5 C5 G4 | A4 C5 E5 G4 D5 E5');
const COMPOSE = {
  type: 'compose', slots: 3, shape: [0, 1, 2, 1, 0], pulse: 0.2, tonic: 60, preview: 'kora',
  start: 'Tisse ta musique : trois petits riens, et voilà une fête !',
  slotNames: [['Le premier fil', 'il commence et il finit'], ['Le deuxième fil', 'il rejoint le premier'], ['Le troisième fil', 'tout le monde ensemble']],
  ask: 'Choisis trois motifs. Chacun tourne en boucle : ils entrent l’un après l’autre, puis ils s’en vont.',
  hint: 'Le nid se balance… Le premier fil est aussi le dernier : il reste en l’air ! Touche-le pour l’enlever, et choisis une carte 🏠, qui finit sur Do.',
  praise: 'Il tient ! Le plus grand nid du monde, tissé avec trois petits riens !',
  cookLabel: '🧵 Tisser ma musique', doneLabel: 'C’est ma fête ! ✨',
  layers: [['kora', 'Kora', COLORS.fleuve], ['balafon', 'Balafon', '#a5642f'], ['afriqueVoix', 'Voix', COLORS.clairiere], ['mbira', 'Mbira', COLORS.rochers], ['djembe', 'Djembé', COLORS.cour], ['gankogui', 'Cloche', COLORS.lagune]].map(([id, name, color]) => ({ id, name, color })),
  cards: [
    { id: 'lanterne', name: 'Lanterne', color: '#f0a92e', home: true, notes: tune('G4:2 A4 G4:2 E4 | D4:2 E4 C4:3 | E4:2 G4 D4:2 E4 | D4:3 C4:3') },
    { id: 'pirogue', name: 'Pirogue', color: '#5cbdf0', home: true, notes: tune('C5:3 A4:3 | G4:2 A4 E4:3 | G4 E4 D4 E4:3 | D4 E4 D4 C4:3') },
    { id: 'brindilles', name: 'Brindilles', color: '#7fbf5f', home: true, notes: tune('C4:2 E4 G4:2 E4 | A4:2 G4 E4:3 | C5:2 A4 G4:2 E4 | D4:3 C4:3') },
    { id: 'grandroute', name: 'Grand-route', color: '#ff8f5c', notes: tune('E4 G4 A4 G4:3 | E4 G4 A4 C5:3 | A4:2 G4 A4:2 C5 | D5:3 A4:3') },
    { id: 'pluie', name: 'Pluie chaude', color: '#7d86d8', notes: tune('D5:2 C5 A4:2 G4 | A4:2 C5 G4:3 | D5:2 C5 A4:2 G4 | E4:3 G4:3') },
    { id: 'marche', name: 'Jour de marché', color: '#f08bb4', notes: tune('G4:3 - G4 A4 | G4:3 - E4 D4 | G4:3 - A4 C5 | A4:3 E4:3') },
  ],
  // Des couches : un fil, puis deux, puis trois ; ensuite on les retire, et tout le monde finit ensemble sur Do.
  arrange(phrases, layers) {
    const lines = phrases.slice(0, 3);
    const T = lines[0].beats;
    const own = LIGNES.filter((id) => layers.has(id));
    const who = (i) => (layers.has(LIGNES[i]) ? LIGNES[i] : own[0] || 'kora');
    // Qui joue à chaque tour : [premier, dernier] tour de chaque fil.
    const span = [[0, 5], [1, 4], [2, 3]];
    const parts = lines.map((notes, i) => {
      const [from, to] = span[i];
      const octave = who(i) === 'kora' && i === 0 ? -12 : 0;
      const last = Object.assign([[48, 60], [64, 67], [72]][i].map((midi) => ({ midi, at: 0, len: 6 })), { beats: 6 });
      return { instrument: who(i), vel: [0.85, 0.62, 0.62][i], notes: join(rest(from * T), ...Array.from({ length: to - from }, () => shift(notes, octave)), rest((5 - to) * T), last) };
    });
    if (layers.has('mbira')) parts.push({ instrument: 'mbira', vel: 0.3, notes: join(rest(T), MBIRA_FOND, MBIRA_FOND, MBIRA_FOND, rest(T), tune('C5:2 G4 C5:3')) });
    if (layers.has('djembe')) parts.push({ instrument: 'djembe', vel: 0.62, notes: join(rest(T), loop(djembeNotes('b-----t-----'), T), loop(djembeNotes('b-tt-cb-t-tt'), T), loop(djembeNotes('b-----t-----'), T), rest(T), djembeNotes('bt-c--')) });
    if (layers.has('gankogui')) parts.push({ instrument: 'gankogui', vel: 0.3, notes: join(rest(T), cloche(2), cloche(2), cloche(2), rest(T), at([0], 6, 45)) });
    return { pulse: 0.2, parts };
  },
};
const EXEMPLE = COMPOSE.shape.map((s) => COMPOSE.cards[[0, 3, 4][s]].notes);

export default {
  id: 'afrique',
  title: 'La fête des petits riens',
  subtitle: 'Une kora, des tambours, une mbira, des voix… Tout seul, chacun a l’air de rien. Ensemble, c’est immense !',
  color: '#c58b17',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 13Q9 26 19 30Q21 33 19.4 37L16 45H32L28.6 37Q27 33 29 30Q39 26 39 13Z" fill="currentColor" opacity=".55"/><ellipse cx="24" cy="12" rx="16" ry="6.6" fill="currentColor"/><path d="M10.5 19L17 27L20.5 19.5L24 28L27.5 19.5L31 27L37.5 19" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/></svg>',
  intro: 'Un petit oiseau jaune se pose devant toi, un brin d’herbe dans le bec. « Je tisse le plus grand nid du monde, pour la plus grande des fêtes ! Il me faut six fils de couleur : un pour chacun de mes amis, et le tien. Demande-leur un petit motif de musique… Ils vont tous te dire que ce n’est qu’un petit rien ! » Et hop, il file vers la forêt.',
  outro: 'Une kora au bord du fleuve, un djembé dans la cour, une cloche sur la lagune, un tambour qui parle, une mbira sur les rochers… et ta musique ! Aucun de ces petits riens ne faisait une fête tout seul. Tissés ensemble, ils tiennent bon, et ils chantent.',
  music: {
    level: 0.8, mode: 'afriquePenta', tonic: 60, bar: 12, pulse: 0.27, rest: [4, 9], leads: [['kora', 0.42], ['mbira', 0.34]], kinds: ['berce', 'seul', 'duo', 'calme'],
    ostinato: [{ instrument: 'kora', vel: 0.2, octave: -12, cell: '1:3 4:3 5:3 4:3' }],
    cells: ['3:2 4 3:2 2 1:6', '4:3 5:3 6:6', '6:2 5 4:2 3 4:6', '3 4 5 4:3 2:6', '5:2 4 3:2 2 3:6', '1:2 2 3:2 4 5:6', '4:2 3 2:2 3 1:6', '2:3 3:3 1:6'],
    steps: {
      fleuve: {
        mode: 'afriqueKora', tonic: 53, bar: 8, pulse: 0.25, leads: [['kora', 0.42, 12]], kinds: ['berce', 'seul', 'calme', 'berce'], ostinato: [{ instrument: 'kora', vel: 0.2, octave: 0, cell: '1:4 5:4 2:4 5:4' }],
        cells: ['5:3 3 2:4', '3:2 5:2 7:4', '8 7 5 4 3:4', '4:3 6 5:4', '3 4 5 7 8:4', '5:2 4 3 1:4', '7:2 6 5 4:2 5:2', '2:2 3 4 5:4'],
      },
      cour: { bar: 8, pulse: 0.25, leads: [['balafon', 0.34], ['kora', 0.34]], kinds: ['berce', 'seul', 'duo'], ostinato: [{ instrument: 'balafon', vel: 0.14, octave: -12, cell: '1:4 4:4 5:4 4:4' }, { instrument: 'djembe', vel: 0.09, hits: 'X-----x-X---x---' }], cells: ['4:2 3 4 5:2 4:2', '2:2 3 4 3 2 1:2', '6:2 5 4 3:4', '3 4 3 2 3:4', '4 5 6 5 4:4', '3:2 2:2 1:4', '5:2 4 5 3:4'] },
      lagune: { leads: [['kora', 0.36], ['afriqueVoix', 0.14]], ostinato: [{ instrument: 'kora', vel: 0.18, octave: -12, cell: '1:3 4:3 5:3 4:3' }, { instrument: 'gankogui', vel: 0.035, hits: 'X-x-xx-x-x-x' }] },
      studio: { bar: 8, pulse: 0.27, leads: [['afriqueGuitare', 0.36], ['kora', 0.3]], kinds: ['berce', 'seul', 'duo'], ostinato: [{ instrument: 'afriqueGuitare', vel: 0.15, octave: -12, cell: '1:3 3 4:2 3:2 1:3 4 5:2 4:2' }], cells: ['4:2 3 4 5:4', '6 5 4 3 4:4', '3:2 4 5 6:4', '5 4 3 2 1:4', '3:3 4 3:2 1:2', '2:2 3 4 3:4', '4 5 4 3 1:4'] },
      rochers: { mode: 'afriqueMbira', tonic: 55, pulse: 0.24, leads: [['mbira', 0.4, 12]], kinds: ['berce', 'berce', 'seul', 'calme'], ostinato: [{ instrument: 'mbira', vel: 0.17, octave: 0, cell: '1:2 5 4:2 6 1:2 5 5:2 7' }], cells: ['5:2 3 5:2 3 1:6', '8 7 5 6 5 4 3:6', '3:2 5 4:2 2 1:6', '5 4 3 4 3 2 5:6', '7:2 5 6:2 4 5:6', '8:3 6:3 5:6', '2:2 4 3:2 1 1:6'] },
      clairiere: { leads: [['afriqueVoix', 0.17], ['kora', 0.36], ['mbira', 0.3]], kinds: ['duo', 'berce', 'canon', 'seul', 'calme'] },
    },
  },
  bag: 'Dans la corbeille aux petits riens',
  replayLabel: '🎶 Écouter ma fête',
  reward: { accessory: 'afriqueTengaade', name: 'Chapeau de berger peul', text: 'Un chapeau comme celui des bergers peuls, au Sahel. En peul, il s’appelle tengaade. Des fibres tressées en rond, comme un nid, et du cuir sur les bords : parfait contre le soleil ! {ami} peut le porter aussi.' },

  // .map-before : le nid troué, et un chemin tout pâle ; .map-after : six fils de couleur, des lanternes et la fête.
  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="680" height="340" fill="#5fb6d6"/><path d="M0 0H680V340H500Q470 322 440 288Q412 262 372 262Q330 262 296 268Q240 272 206 256Q160 240 138 214Q112 188 84 178Q44 162 34 128Q26 104 0 96Z" fill="#fff" opacity=".35" transform="translate(-9 7)"/>
    <path d="M0 0H680V340H508Q476 322 446 286Q416 256 374 256Q330 256 298 262Q242 266 208 250Q164 234 142 208Q116 182 88 172Q50 158 40 124Q30 98 0 90Z" fill="#b8cf7c"/>
    <path d="M0 0H680V46Q560 74 430 62T190 78Q80 84 0 70Z" fill="#f0d49a"/><path d="M0 24Q110 6 220 26T440 20T680 28V0H0Z" fill="#f8e4b6"/>
    <path d="M404 92Q470 62 560 74Q650 84 680 130V196Q610 214 540 196Q450 190 416 158Q392 122 404 92Z" fill="#7db56a"/><path d="M498 212Q580 196 680 216V340H516Q486 300 490 262Q486 230 498 212Z" fill="#e6c76c"/>
    <path d="M36 108Q74 92 104 104T160 98T216 108" fill="none" stroke="#5fb6d6" stroke-width="11" stroke-linecap="round"/><path d="M640 40Q590 78 596 112T556 168Q520 190 512 214T470 262" fill="none" stroke="#5fb6d6" stroke-width="8" stroke-linecap="round"/>
    ${ripples([[36, 214], [90, 262], [170, 304], [300, 300], [396, 312], [18, 290], [250, 322], [60, 318]])}${pirogue(52, 250, 0.5, '#2f9aa8', '#fff3c4')}${pirogue(150, 284, 0.6)}${pirogue(330, 288, 0.56, '#f0a92e', '#fff')}
    ${acacia(150, 58, 0.62)}${acacia(302, 54, 0.54)}${acacia(258, 96, 0.44)}${acacia(384, 52, 0.4)}${kapok(116, 212, 0.44)}${kapok(238, 160, 0.4)}
    ${house(206, 204, 52, '#f0c48a', '#2f7f9a', 0.6)}${house(246, 210, 48, '#f7ead0', '#c0483a', 0.56)}
    ${palm(228, 254, 0.4)}${palm(330, 252, 0.44, -8)}${palm(350, 250, 0.34, 9)}
    <g><path d="M408 240V206H420V240ZM424 240V188H438V240ZM442 240V212H456V240ZM460 240V198H472V240Z" fill="#8a7fb0"/><path d="M431 188V176" stroke="#8a7fb0" stroke-width="3"/>${dots([[414, 214], [414, 224], [431, 198], [431, 210], [431, 222], [449, 220], [466, 208], [466, 220]], '#ffe08a', 1.9)}</g>
    ${rocks(660, 244, 0.5)}${rocks(556, 304, 0.6)}${rocks(642, 320, 0.44)}${grass([[600, 306, 0.8], [520, 264, 0.8], [624, 272, 0.8], [586, 324, 0.8]], '#b98a2f')}
    <g fill="#5f9a55">${[[430, 118, 15], [452, 100, 13], [444, 146, 14], [540, 92, 13], [640, 118, 17], [662, 146, 18], [628, 160, 14], [590, 182, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
    <path d="M586 176Q592 150 584 128H606Q600 150 608 176Z" fill="#9a6b48" stroke="#6b4527" stroke-width="2"/><path d="M588 134Q566 118 548 116M602 134Q622 116 640 114" fill="none" stroke="#9a6b48" stroke-width="6" stroke-linecap="round"/><g fill="#4f8f4d"><circle cx="566" cy="84" r="23"/><circle cx="596" cy="72" r="28"/><circle cx="628" cy="86" r="22"/><circle cx="546" cy="102" r="14"/><circle cx="646" cy="102" r="13"/></g>
    <g class="map-before">${bigNest(596, 122, 0.52, [], false)}</g>
    <path d="M68 136Q104 152 122 176T163 197Q224 216 279 228T374 184Q440 224 500 246T605 252Q590 206 548 178T496 126" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"/>
    ${taxi(130, 152, 0.44)}${danfo(464, 252, 0.36)}
    <g class="map-after">${THREADS.slice(0, 5).map((c, i) => `<path d="M${[[68, 136, 200, 10], [163, 197, 260, 60], [279, 228, 360, 90], [374, 184, 450, 80], [605, 252, 640, 180]][i].slice(0, 2).join(' ')}Q${[[200, 10], [300, 60], [380, 96], [450, 84], [668, 190]][i].join(' ')} ${572 + i * 11} ${112 + (i % 2) * 14}" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/>`).join('')}${bigNest(596, 122, 0.56, THREADS)}${nest(552, 124, 0.5)}${nest(638, 122, 0.5)}${lantern(528, 118, '#ffd45e', 0.62)}${lantern(660, 116, '#ffb3cf', 0.62)}${lantern(574, 158, '#8fe0c0', 0.5)}${put(KORA, 104, 128, 0.32)}${put(DJEMBE_ART, 196, 226, 0.4)}${put(BELL, 312, 238, 0.42)}${put(DUNDUN, 404, 170, 0.38)}${put(MBIRA, 638, 288, 0.34)}${note(236, 38, COLORS.fleuve, 0.9)}${note(330, 82, COLORS.cour, 0.8)}${note(410, 118, COLORS.lagune, 0.8)}${note(470, 74, COLORS.studio, 0.9)}${note(520, 44, COLORS.clairiere, 0.9)}${note(656, 40, COLORS.rochers, 0.9)}</g>
  </svg>`,

  steps: [
    {
      id: 'fleuve', name: 'Le fleuve Gambie', learn: 'la kora et son petit motif qui tourne', pos: [10, 40], ambience: 'afriqueFleuve', color: COLORS.fleuve, scene: SCENES.fleuve,
      who: { creature: pastille, role: 'la pintade du fleuve' },
      story: [
        'Bonjour, bonjour ! Tu voyages avec {ami} ? Je le savais déjà, je sais tout ! Moi, c’est Pastille. Ici, en Gambie, je connais la grand-mère de la grand-mère de tout le monde.',
        'C’est mon métier : je suis griotte. Pas comme la cerise ! Chez les Mandinka, les griots gardent l’histoire des familles dans leur mémoire, et ils la chantent avec la kora.',
        'Brindille veut un motif pour son nid ? Oh… je n’ai que mon accompagnement, celui qui tourne toute la journée. Un petit rien ! Écoute-le, et rejoue-le sans rien écrire. Ici, on apprend avec les oreilles.',
      ],
      discover: {
        title: 'Deux musiques, une seule personne',
        text: 'La kora a 21 cordes : 11 pour la main gauche, 10 pour la main droite. Un petit motif tourne sans s’arrêter : c’est le kumbengo. Par-dessus, des notes rapides s’envolent, puis reviennent se poser : c’est le birimintingo. On dirait deux musiciens… et il n’y en a qu’un !',
        demos: [
          { label: 'Le petit motif (kumbengo)', score: { pulse: 0.19, parts: kumbengo(3) } },
          { label: 'Les envolées (birimintingo)', score: { pulse: 0.19, parts: [{ instrument: 'kora', notes: join(ENVOL_1, ENVOL_2, FIN), vel: 0.85 }] } },
          { label: 'Les deux ensemble', score: { pulse: 0.19, parts: [...kumbengo(4, 0.75), { instrument: 'kora', notes: join(rest(16), ENVOL_1, ENVOL_2, tune('F4:2 A4 C5 F5:4 A4:4 C5:3 -'), FIN), vel: 0.8 }] } },
          { label: 'Avec une chanson', score: { pulse: 0.2, parts: [...kumbengo(5, 0.7), { instrument: 'afriqueVoix', notes: join(rest(16), CHANT, rest(16), tune('C5:3 A4 | G4:3 - | B4:2 A4 G4 | A4:2 G4:2'), FIN), vel: 0.62 }, { instrument: 'kora', notes: join(rest(48), ENVOL_2), vel: 0.7 }] } },
        ],
        pads: { instrument: 'kora', midis: [65, 67, 69, 71, 72, 74, 76, 77], text: 'De Fa à Fa, rien que des touches blanches… et pourtant, ça ne sonne pas comme la gamme de Do ! Une seule corde change tout : c’est Si. Pince-la après La !' },
        truth: 'On devient griot dans sa famille, en Gambie, au Sénégal, au Mali, en Guinée… Pendant longtemps, la kora passait de père en fils. Sona Jobarteh, une musicienne de Gambie, la joue maintenant dans le monde entier. Elle a même ouvert une école, où l’on apprend la kora avec les autres leçons.',
        legend: 'On raconte que la première kora appartenait à un djinn, un esprit des légendes. Le griot Jali Mady Wouling l’entendit jouer, et ne pensa plus qu’à cette musique. L’a-t-il achetée ? L’a-t-il eue par ruse ? Demande à deux familles : tu auras deux réponses !',
      },
      challenge: {
        type: 'echo', skill: 'listening', instrument: 'kora',
        start: 'Écoute le motif de Pastille, et rejoue-le d’oreille !',
        hint: 'Presque ! Chante-le dans ta tête : est-ce qu’il monte, ou est-ce qu’il redescend vers Fa ?',
        pads: [[65, 67, 69, 72], [65, 67, 69, 71, 72], [65, 67, 69, 71, 72, 74, 76]],
        lengths: [[2, 3, 3], [3, 3, 4, 4], [4, 4, 5, 5]],
      },
      win: 'Tu l’as retenu, sans rien écrire ! Je raconterai cela à tes petits-enfants. Tiens, voici mon fil orange.',
      souvenir: { id: 'kora', listen: 2, name: 'La kora', icon: ICON.kora, text: 'Vingt et une cordes, une grosse calebasse, et des siècles d’histoires.' },
    },
    {
      id: 'cour', name: 'La cour qui se remplit', learn: 'le djembé et ses trois voix', pos: [24, 58], ambience: 'afriqueCour', color: COLORS.cour, scene: SCENES.cour,
      who: { creature: mirliton, role: 'le phacochère du djembé' },
      story: [
        'Bzzzonjour ! Pardon, je grésille un peu quand je suis content. Je m’appelle Mirliton. Tu es en Guinée, chez les Malinkés. Installe-toi, la cour est grande !',
        'Un seul tambour, et trois voix : la basse, toute ronde, le ton, qui chante, et le claqué, qui pétille. C’est le djembé ! Il se joue à mains nues. Enfin… moi, à sabots nus.',
        'Mon rythme tout seul ? Bzzz, un petit rien. Mais chaque fois que tu l’attrapes, un ami vient s’asseoir à côté de nous, avec son motif à lui. Tu vas voir, la cour va se remplir !',
      ],
      discover: {
        title: 'Un tambour, trois voix',
        text: 'La basse : toute la main, au milieu de la peau. Le ton : les doigts serrés, au bord. Le claqué : au bord aussi, mais les doigts écartés, et ça pétille ! À côté du djembé jouent les dununs, de gros tambours frappés avec une baguette, et parfois un balafon. Chacun répète son petit motif, et l’un joue dans les trous de l’autre.',
        demos: [
          { label: 'Basse, ton, claqué', score: { pulse: 0.24, parts: [{ instrument: 'djembe', notes: djembeNotes('b-b-t-t-c-c-b-t-c---'), vel: 0.95 }] } },
          { label: 'Le djembé tout seul', score: cour({ instrument: 'djembe', notes: djembeNotes(`${DJ.repeat(3)}b---`), vel: 0.9 }) },
          { label: 'Les dununs arrivent', score: cour({ instrument: 'afriqueDoum', notes: join(loop(DOUM, 64), hits('X---')), vel: 0.62 }, { instrument: 'djembe', notes: join(rest(16), djembeNotes(`${DJ.repeat(3)}b---`)), vel: 0.8 }) },
          { label: 'Et le balafon !', score: cour({ instrument: 'balafon', notes: join(loop(BALA, 80), tune('C5:4')), vel: 0.72 }, { instrument: 'balafon', notes: join(loop(BALA_BAS, 80), tune('C4:4')), vel: 0.55 }, { instrument: 'afriqueDoum', notes: join(rest(16), loop(DOUM, 64), hits('X---')), vel: 0.52 }, { instrument: 'djembe', notes: join(rest(32), djembeNotes(`${DJ.repeat(3)}b---`)), vel: 0.66 }) },
          { label: 'Comme un piano… puis comme là-bas', score: { pulse: 0.3, parts: [{ instrument: 'balafon', notes: join(tune('C4 D4 E4 F4 G4 A4 B4 C5 -'), SEPT), vel: 0.85 }] } },
        ],
        pads: { instrument: 'djembe', midis: [DJEMBE.basse, DJEMBE.ton, DJEMBE.claque], text: 'Rond plein, anneau, étoile : ce sont les trois voix. Essaie basse, ton, ton… puis glisse un claqué, juste pour rire !' },
        truth: 'Un vrai balafon mandingue n’est pas accordé comme un piano : il monte l’octave en sept marches presque égales. Le dernier exemple te le fait entendre. Le plus célèbre s’appelle le Sosso-Bala. Il a vingt lames, il est gardé à Nyagassola, en Guinée, et l’UNESCO l’a inscrit au patrimoine de l’humanité.',
        legend: 'On raconte que le Sosso-Bala appartenait au roi Soumaoro Kanté, il y a huit cents ans. L’avait-il fabriqué lui-même ? Ou bien un djinn le lui avait-il offert ? Personne n’est d’accord. Depuis, une famille de griots veille sur lui, de génération en génération.',
      },
      challenge: {
        type: 'afriqueDjembe', skill: 'reading',
        start: 'Rond plein : au centre. Anneau : à gauche. Étoile : à droite !',
        hint: 'Chante-le d’abord avec trois bruits de ta bouche, puis laisse tes mains suivre.',
        rounds: [
          [
            { name: 'Le gros pas', hits: 'b---t-t-', pulse: 0.3, group: 2 },
            { name: 'La danse du sabot', hits: 'b-b-t-tt', pulse: 0.29, group: 2, band: band('X-----x-') },
            { name: 'Le claqué s’invite', hits: 'b-t-c-tt', pulse: 0.28, group: 2, band: band('X-----x-', 'G4:2 E4 G4 A4 G4 E4 D4', 'C4:4 A3:4') },
          ],
          [
            { name: 'Le trot', hits: 'b-ttb-t-', pulse: 0.25, group: 2, band: band('X--x--x-') },
            { name: 'La poussière', hits: 'c--bt-tt', pulse: 0.24, group: 2, band: band('X--x--x-', 'G4:2 E4 G4 A4 G4 E4 D4') },
            { name: 'La grande cour', hits: 'b-tt-tc-', pulse: 0.23, group: 2, band: band('X--x--x-', 'C5:2 A4 G4 E4:2 D4 C4', 'C4:3 G3:3 A3:2') },
          ],
          [
            { name: 'L’étincelle', hits: 'b-ttcbt-', pulse: 0.21, group: 2, band: band('X--x--x-') },
            { name: 'Le tourbillon', hits: 'b-tt-cb-t-c-', pulse: 0.2, group: 3, band: band('X-x-x-X-x-x-', 'C5:2 A4 G4:2 E4 G4:2 E4 D4:2 C4') },
            { name: 'La fête au complet', hits: 'b-ttcbb-tt-c', pulse: 0.19, group: 3, band: band('X-x-x-X-x-x-', 'C5:2 A4 G4:2 E4 G4:2 E4 D4:2 C4', 'C4:3 A3:3 G3:3 A3:3') },
          ],
        ],
      },
      win: 'Bzzz ! Bzzzravo ! Regarde, toute la cour danse. Et dire que cela a commencé par un petit rien… Prends mon fil rouge !',
      souvenir: { id: 'djembe', listen: 3, name: 'Le djembé', icon: ICON.djembe, text: 'Un tronc creusé, une peau, et trois voix cachées dedans.' },
    },
    {
      id: 'lagune', name: 'La lagune de Keta', learn: 'la cloche, et trois contre deux', pos: [41, 67], ambience: 'afriqueLagune', color: COLORS.lagune, scene: SCENES.lagune,
      who: { creature: zigzieux, role: 'le caméléon de la lagune' },
      story: [
        'Un œil sur toi, un œil sur {ami} ! Je m’appelle Zigzieux. Mes yeux regardent chacun de leur côté, c’est très pratique. Bienvenue à Keta, au Ghana, chez les Éwé.',
        'Le Togo est tout près, et la musique traverse la frontière sans ralentir. Ici, une cloche de fer guide tout le monde. Elle ne change jamais. Tu te perds ? Écoute la cloche !',
        'Mon œil gauche compte deux. Mon œil droit compte trois. En même temps ! On me dit que c’est un petit rien… Alors essaie : tiens ta ligne, et moi, je tiens l’autre.',
      ],
      discover: {
        title: 'Trois contre deux',
        text: 'Imagine deux rangées de briques de la même longueur. Dans l’une, deux grandes briques. Dans l’autre, trois petites. Elles commencent ensemble, elles finissent ensemble, et au milieu, elles se croisent ! En musique, c’est pareil : un tambour joue deux coups pendant que l’autre en joue trois. Aucun ne va plus vite : ils partagent le même temps autrement.',
        demos: [
          { label: 'Le deux', score: { pulse: 0.23, parts: [{ instrument: 'afriqueTambours', notes: join(tours(3, DEUX, 45), finale12(45)), vel: 0.9 }] } },
          { label: 'Le trois', score: { pulse: 0.23, parts: [{ instrument: 'afriqueTambours', notes: join(tours(3, TROIS, 60), finale12(60)), vel: 0.9 }] } },
          { label: 'Trois contre deux', score: { pulse: 0.23, parts: [{ instrument: 'afriqueTambours', notes: join(tours(4, DEUX, 45), finale12(45)), vel: 0.85 }, { instrument: 'afriqueTambours', notes: join(rest(12), tours(3, TROIS, 60), finale12(60)), vel: 0.7 }] } },
          { label: 'La cloche des Éwé', score: { pulse: 0.2, parts: [{ instrument: 'gankogui', notes: join(cloche(4), finale12(45)), vel: 0.85 }] } },
          { label: 'Tout le monde sous la cloche', score: { pulse: 0.17, parts: [{ instrument: 'gankogui', notes: join(cloche(6), finale12(45)), vel: 0.62 }, { instrument: 'hosho', notes: join(rest(12), tours(5, [0, 2, 3, 4, 5, 6, 7, 9, 10, 11], (p) => (CLOCHE.includes(p) ? 45 : 60)), finale12(45)), vel: 0.42 }, { instrument: 'afriqueTambours', notes: join(rest(24), tours(4, DEUX, 45), finale12(45)), vel: 0.7 }, { instrument: 'afriqueTambours', notes: join(rest(36), tours(3, TROIS, 60), finale12(60)), vel: 0.52 }] } },
        ],
        truth: 'Cette cloche de fer à deux voix s’appelle le gankogui. Chez les Éwé, au Ghana et au Togo, elle répète souvent ce motif de sept coups, du début à la fin de la danse. Autour de la lagune, on tisse aussi le kete : de longues bandes étroites, cousues côte à côte pour faire une grande étoffe.',
        legendTitle: '👣 Chez les Éwé, on raconte…',
        legend: 'Il y a longtemps, les Éwé voulaient quitter Notsé, une ville entourée d’un mur de terre. Chaque jour, les femmes versèrent un peu d’eau au même endroit, et le mur devint tout mou. La nuit, tout le monde partit… à reculons ! Les traces de pas semblaient entrer dans la ville. Une grande fête le rappelle chaque année, en novembre.',
      },
      challenge: {
        type: 'afriqueTrois', skill: 'reading',
        start: 'Tiens ta ligne, et laisse-moi tenir l’autre !',
        hint: 'Regarde tes briques, et tape au début de chacune. L’autre tambour te retrouve toujours au premier coup du tour !',
        rounds: [
          [
            { name: 'le deux', mine: 'deux', pulse: 0.28, listen: 'Écoute : tu seras le deux, le gros tambour.' },
            { name: 'le trois', mine: 'trois', pulse: 0.28, listen: 'Écoute : maintenant, tu seras le trois, le petit tambour.' },
            { name: 'le deux sous la cloche', mine: 'deux', pulse: 0.26, cloche: true, listen: 'La cloche arrive ! Tu reprends le deux.' },
          ],
          [
            { name: 'le trois sous la cloche', mine: 'trois', pulse: 0.25, cloche: true, listen: 'Écoute : tu seras le trois, sous la cloche.' },
            { name: 'la cloche', mine: 'cloche', pulse: 0.27, listen: 'Cette fois, c’est toi, la cloche ! Une brique plus courte s’est glissée au milieu…' },
            { name: 'un œil, puis l’autre', mine: 'tour', pulse: 0.27, cloche: true, listen: 'Deux avec la main gauche, puis trois avec la main droite !' },
          ],
          [
            { name: 'la cloche au galop', mine: 'cloche', pulse: 0.21, graines: true, listen: 'Toi, la cloche ! Tout le monde te suit.' },
            { name: 'un œil, puis l’autre', mine: 'tour', pulse: 0.23, cloche: true, graines: true, listen: 'Deux à gauche, puis trois à droite, sous la cloche !' },
            { name: 'les deux yeux à la fois', mine: 'mains', pulse: 0.3, listen: 'Les deux à la fois ! Main gauche : le deux. Main droite : le trois.' },
          ],
        ],
      },
      win: 'Tu as tenu bon ! J’en ai les yeux qui se croisent… et chez moi, ce n’est pas rien. Voici mon fil turquoise.',
      souvenir: { id: 'cloche', listen: 4, name: 'La double cloche', icon: ICON.cloche, text: 'Sept coups, toujours les mêmes, et plus personne ne se perd.' },
    },
    {
      id: 'studio', name: 'Le studio de Lagos', learn: 'le tambour qui parle', pos: [55, 54], ambience: 'afriqueVille', color: COLORS.studio, scene: SCENES.studio,
      who: { creature: rouloulou, role: 'le pangolin du studio' },
      story: [
        'Chuuut, ça enregistre !… Voilà, c’est dans la boîte. Moi, c’est Rouloulou. Quand il y a trop de bruit, je me roule en boule. Et à Lagos, au Nigeria, je me roule très souvent.',
        'Voici mon ami le dùndún. Je serre ses cordes sous mon bras, et sa voix monte. Je relâche, elle redescend. Ce n’est pas seulement un tambour : il parle !',
        'En yoruba, la mélodie d’un mot change son sens. Calebasse, corde, deux cents : presque les mêmes lettres, mais pas le même air ! Mon tambour ne dit que de petits mots de rien du tout. Devine lesquels ?',
      ],
      discover: {
        title: 'Une langue qui chante',
        text: 'Le yoruba est une langue à tons. Chaque syllabe se dit en bas, au milieu ou en haut, un peu comme do, ré, mi. Change la hauteur, et tu changes le mot ! Le tambour, lui, n’a ni bouche ni voyelles. Il joue seulement la mélodie des mots… et ceux qui parlent yoruba peuvent la reconnaître.',
        demos: [
          { label: 'Bas, milieu, haut', score: speak(join(say('bmh'), rest(2), say('hmb'), rest(2))) },
          { label: 'igbá, la calebasse', score: speak(...twice('mh')) },
          { label: 'igbà, la corde pour grimper', score: speak(...twice('mb')) },
          { label: 'igba, deux cents', score: speak(...twice('mm')) },
          { label: 'Au studio, avec les guitares', score: { pulse: 0.15, parts: [
            { instrument: 'afriqueGuitare', vel: 0.62, notes: join(loop(tune('C5 E5 G5 E5 - G5 E5 C5 | C5 F5 A5 F5 - A5 F5 C5 | B4 D5 G5 D5 - G5 D5 B4 | C5 E5 G5 E5 - C5 D5 E5'), 64), tune('C5:4')) },
            { instrument: 'afriqueGuitare', vel: 0.7, notes: join(loop(tune('C3:3 C3 G3:2 C3:2 | F3:3 F3 C4:2 A3:2 | G3:3 G3 D3:2 G3:2 | C3:3 E3 G3:2 E3:2'), 64), tune('C3:4')) },
            { instrument: 'hosho', vel: 0.36, notes: join(loop(hits('X-xxX-xx'), 64), hits('X---')) },
            { instrument: 'dundun', vel: 0.8, notes: join(rest(16), say('mhm'), rest(2), say('bbh'), rest(2), say('hmhm'), say('mbmh'), rest(2), say('hhm'), rest(2), say('mh'), Object.assign([{ midi: 60, at: 0, len: 2 }], { beats: 2 })) },
          ] } },
        ],
        pads: { instrument: 'dundun', midis: [TON.b, TON.m, TON.h], text: 'Bas, milieu, haut : fais parler le tambour ! Milieu puis haut, c’est une calebasse. Et milieu puis bas ?' },
        truth: 'Le premier indicatif de la radio nationale du Nigeria était joué par un tambour parlant : tout le pays le connaissait ! Aujourd’hui, on l’entend toujours, à côté des guitares électriques et des claviers, dans des musiques comme le jùjú et le fuji.',
        legendTitle: '🥁 Dans la tradition yoruba…',
        legend: 'On raconte que le tout premier joueur de tambour s’appelait Àyàn. Il est devenu le protecteur de tous les autres. Dans les familles qui jouent du tambour, beaucoup de noms commencent par le sien. Ayanwumi, par exemple, veut dire : « Ayan me plaît ».',
      },
      challenge: {
        type: 'quiz', skill: 'listening', icon: ICON.dundun, goal: 5,
        start: 'Le tambour parle… à toi de comprendre !',
        ask: 'Que dit le tambour ?',
        hint: 'Écoute seulement la fin du mot : est-ce que la voix monte, descend, ou reste au même endroit ?',
        choices: (level) => (level < 2 ? ['calebasse', 'corde', 'centaine', ...(level ? ['temps'] : [])].map((id) => ({ id, label: MOTS[id].label, sub: MOTS[id].sub, color: MOTS[id].color }))
          : Object.entries(PAIRES).map(([id, [x, y]], i) => ({ id, label: `${MOTS[x].yoruba}, ${MOTS[y].yoruba}`, sub: `${MOTS[x].label}, ${MOTS[y].label}`, color: ['#e8a33a', '#6fbf73', '#5cbdf0', '#b197fc'][i] }))),
        compare: (level) => ['calebasse', 'corde', 'centaine', ...(level ? ['temps'] : [])].map((id) => ({ label: MOTS[id].yoruba, score: speak(REPERE, say(MOTS[id].word), rest(2)) })),
        question(level) {
          if (level > 1) { const answer = oneOf(Object.keys(PAIRES)); return { answer, score: speak(pairSay(answer), rest(5), pairSay(answer), rest(2)) }; }
          const answer = oneOf(['calebasse', 'corde', 'centaine', ...(level ? ['temps'] : [])]);
          // D'abord les trois hauteurs, tout doucement, pour savoir où est le milieu.
          return { answer, score: speak(REPERE, ...twice(MOTS[answer].word)) };
        },
      },
      win: 'Tu l’as compris ! Mon tambour dit merci. Enfin, je crois : il a dit « deux cents calebasses »… Voici mon fil violet !',
      souvenir: { id: 'dundun', listen: 4, name: 'Le tambour parlant', icon: ICON.dundun, text: 'On serre, il monte. On relâche, il descend. Et il raconte !' },
    },
    {
      id: 'rochers', name: 'Les rochers en équilibre', learn: 'la mbira et la mélodie que personne ne joue', pos: [88, 73], ambience: 'afriquePlateau', color: COLORS.rochers, scene: SCENES.rochers,
      who: { creature: rayou, role: 'le zébreau de la mbira' },
      story: [
        'Une question : je suis blanc à rayures noires, ou noir à rayures blanches ? J’y pense tous les matins. Moi, c’est Rayou, et tu es sur les hauts plateaux du Zimbabwe.',
        'Avec ma mbira, c’est la même histoire. Je joue ma partie, pleine de trous. Un ami joue la sienne, pleine de trous aussi. Et ses notes tombent pile dans mes trous !',
        'Alors, tout en haut, une mélodie se met à chanter. Ni lui ni moi ne la jouons… Ma partie toute seule, tu sais, c’est un petit rien à rayures. Aide-moi à emboîter les deux !',
      ],
      discover: {
        title: 'La mélodie que personne ne joue',
        text: 'Chez les Shona, on joue souvent la mbira à deux. La première partie s’appelle kushaura, la deuxième kutsinhira. Une note chez l’un, une note chez l’autre, très vite ! Alors ton oreille relie les notes aiguës entre elles, et elle entend une nouvelle mélodie, comme on voit une image en reliant des points.',
        demos: [
          { label: 'La première partie', score: { pulse: 0.19, parts: [{ instrument: 'mbira', notes: join(lames(KUSHAURA, 4), CHUTE), vel: 0.85 }] } },
          { label: 'La deuxième partie', score: { pulse: 0.19, parts: [{ instrument: 'mbira', notes: join(lames(KUTSINHIRA, 4), CHUTE), vel: 0.85 }] } },
          { label: 'Les deux s’emboîtent', score: { pulse: 0.19, parts: [{ instrument: 'mbira', notes: join(lames(KUSHAURA, 6), CHUTE), vel: 0.75 }, { instrument: 'mbira', notes: join(rest(12), lames(KUTSINHIRA, 5), CHUTE), vel: 0.75 }, { instrument: 'hosho', notes: join(rest(24), HOSHO(4), hits('X--')), vel: 0.4 }] } },
          { label: 'La mélodie cachée ✨', score: { pulse: 0.19, parts: [...[KUSHAURA, KUTSINHIRA].map((p) => ({ instrument: 'mbira', notes: join(lames(p, 5), CHUTE), vel: 0.42 })), ...[KUSHAURA, KUTSINHIRA].flatMap((p) => [{ instrument: 'mbira', notes: join(rest(12), lames(p, 4, (m) => m >= HIGH)), vel: 0.6 }, { instrument: 'afriqueVoix', notes: join(rest(12), lames(p, 4, (m) => m >= HIGH)), vel: 0.42 }])] } },
        ],
        pads: { instrument: 'mbira', midis: [67, 69, 71, 72, 74, 76, 77, 79], text: 'On pince les lames avec les pouces. Essaie avec tes deux pouces, un coup chacun : gauche, droite, gauche, droite…' },
        truth: 'Cette grande mbira s’appelle mbira dzavadzimu : elle a au moins 22 lames de métal, et on la glisse dans une calebasse pour qu’elle sonne plus fort. Pour beaucoup de Shona, elle parle aux ancêtres : on la joue pendant la bira, une nuit de cérémonie, et c’est un moment sacré. On l’entend aussi en concert, comme avec la chanteuse Hope Masike.',
        legendTitle: '🌧️ Chez les Shona, on raconte…',
        legend: 'C’est le Grand Faiseur de pluie qui a donné la mbira aux Shona. Voilà pourquoi sa musique ressemble à la pluie qui tombe et à l’eau qui court entre les pierres. Ferme les yeux, et réécoute : tu entends les gouttes ?',
      },
      challenge: {
        type: 'afriqueEmboite', skill: 'listening', high: HIGH,
        start: 'Fais glisser la bande du bas, jusqu’à ce que tout s’emboîte !',
        hint: 'Pas encore ! Cherche une place où il n’y a plus de trou, et où deux notes ne se cognent jamais.',
        rounds: [
          [{ ...EMBOITE.colline, from: 2, pulse: 0.24 }, { ...EMBOITE.aube, from: 10, pulse: 0.23 }, { ...EMBOITE.galop, from: 3, pulse: 0.22 }],
          [{ ...EMBOITE.aube, from: 4, pulse: 0.21 }, { ...EMBOITE.granit, from: 9, pulse: 0.21 }, { ...EMBOITE.pluie, from: 6, pulse: 0.2, hide: true }],
          [{ ...EMBOITE.granit, from: 3, pulse: 0.21, hide: true }, { ...EMBOITE.herbes, from: 10, pulse: 0.2, hide: true }, { ...EMBOITE.pluie, from: 5, pulse: 0.19, hide: true }],
        ],
      },
      win: 'Tu l’entends chanter, tout en haut ? C’est elle ! Et j’ai trouvé ma réponse : je suis noir ET blanc, tout emboîté. Voici mon fil bleu !',
      souvenir: { id: 'mbira', listen: 3, name: 'La mbira', icon: ICON.mbira, text: 'Deux pouces, un doigt, et une pluie de petites notes.' },
    },
    {
      id: 'clairiere', name: 'La clairière de la fête', learn: 'des boucles qui s’empilent, puis s’en vont', pos: [73, 37], ambience: 'afriqueForet', color: COLORS.clairiere, scene: SCENES.clairiere,
      who: { creature: brindille, role: 'le tisserin' },
      story: [
        'Te voilà, te voilà ! Et avec cinq fils de couleur ! Moi, c’est Brindille. Sais-tu qu’un nid de tisserin, c’est environ trois cents brins d’herbe, posés un par un ? Trois cents petits riens !',
        'Nous sommes au bord de la Sangha, là où la République centrafricaine touche le Congo. Mes voisins, les Aka, sont des maîtres du chant à plusieurs. Pas de public : tout le monde chante, et chacun a sa boucle.',
        'Il me manque un seul fil : le tien ! Choisis trois motifs. Ils entreront l’un après l’autre, ils tourneront tous ensemble, puis ils repartiront sur la pointe des pieds.',
      ],
      discover: {
        title: 'Une musique en couches',
        text: 'Une voix commence. Une deuxième arrive avec un autre air, puis une troisième, puis une quatrième. Personne ne chante la même chose, et pourtant tout va ensemble, parce que toutes les boucles ont la même longueur. Chanter plusieurs airs à la fois s’appelle la polyphonie. Et quand les voix s’en vont, une par une, la musique redevient toute petite.',
        demos: [
          { label: 'Une seule voix', score: choeur([[0], [0]]) },
          { label: 'Deux voix, deux airs', score: choeur([[0], [0, 1], [0, 1]]) },
          { label: 'Quatre boucles ensemble', score: choeur([[0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 3]]) },
          { label: 'Elles entrent, elles s’en vont', score: choeur([[1], [0, 1], [0, 1, 2], [0, 1, 2, 3], [1, 2, 3], [1]], 0.15) },
          { label: 'Un nid tissé en musique', score: COMPOSE.arrange(EXEMPLE, new Set(COMPOSE.layers.map((l) => l.id))) },
        ],
        truth: 'Les chants des Aka ont quatre voix différentes, et chacun peut faire varier la sienne en route. Personne ne les écrit : les enfants les apprennent en chantant avec les grands, dès tout petits. L’UNESCO les a inscrits au patrimoine de l’humanité. Nos exemples sont inventés et tout simples ; les vrais sont bien plus riches !',
        legendTitle: '🕸️ En Éthiopie, un proverbe dit…',
        legend: '« Quand les fils de l’araignée s’unissent, ils peuvent retenir un lion. » Un seul fil, c’est un petit rien. Mais beaucoup de fils ensemble… même le lion doit demander poliment la permission de passer !',
      },
      challenge: COMPOSE,
      win: 'Il est fini ! Le plus grand nid du monde ! Et tu entends ? Il n’y a plus un seul petit rien ici. Il y a une fête !',
      souvenir: { id: 'nid', listen: 4, name: 'Le nid aux six fils', icon: ICON.nid, text: 'Orange, rouge, turquoise, violet, bleu, vert : aucun ne tient tout seul.' },
    },
  ],
};
