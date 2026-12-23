// Aventure « Les pirates du Tourneboule » : un équipage farfelu a caché son trésor, une chanson, sur une île… qui se promène.
// Chaque escale lui rend un secret de la chanson, jusqu'au grand refrain. Personnages, dessins, paroles et mélodies sont
// inventés pour l'appli. Les faits et leurs sources sont dans docs/aventures/pirates.md.
import { sail, SAILS, ship, sock, SHANTY, WORDS } from './kits/pirates.js';
import { tune, hits, join, loop, swell } from './score.js';

const INK = '#3b3355';
const GOLD = '#ffcf3f';

// ---------- Petits dessins ----------
const put = (art, x, y, s = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${art}</g>`;
/** Une bande de mer, au bord ondulé, de y jusqu'en bas. */
const sea = (y, c, { w = 680, bottom = 340, len = 34, amp = 8, from = 0 } = {}) => `<path d="M${from - len} ${y}q${len / 4} ${-amp} ${len / 2} 0${`t${len / 2} 0`.repeat(Math.ceil((w + len * 2) / (len / 2)))}V${bottom}H${from - len}Z" fill="${c}"/>`;
const ripples = (pts, o = 0.65) => `<path d="${pts.map(([x, y, s = 1]) => `M${x} ${y}q${6 * s} ${-5 * s} ${12 * s} 0t${12 * s} 0`).join('')}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="${o}"/>`;
const cloud = (x, y, s = 1, c = '#fff', o = 0.9) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><ellipse cx="0" cy="0" rx="34" ry="11"/><circle cx="-12" cy="-8" r="12"/><circle cx="8" cy="-11" r="15"/><circle cx="24" cy="-4" r="9"/></g>`;
const gulls = (pts) => `<path d="${pts.map(([x, y, s = 1]) => `M${x} ${y}q${6 * s} ${-7 * s} ${11 * s} 0q${5 * s} ${-7 * s} ${11 * s} 0`).join('')}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Un palmier, le pied en (0,0). */
const palm = (x, y, s = 1, lean = 1) => put(`<g transform="scale(${lean} 1)" stroke-linejoin="round"><path d="M-5 0Q2 -30 14 -56L20 -54Q10 -28 6 0Z" fill="#c98d4e" stroke="#82531f" stroke-width="2"/><path d="M-2 -10L7 -8M1 -22L10 -19M6 -34L14 -31M11 -45L18 -42" stroke="#82531f" stroke-width="1.8" stroke-linecap="round"/><g fill="#4fae5c" stroke="#2c7a3d" stroke-width="2"><path d="M17 -56Q-6 -72 -20 -50Q-4 -56 17 -55Z"/><path d="M17 -56Q2 -88 -14 -80Q4 -74 17 -56Z"/><path d="M17 -56Q22 -90 42 -84Q26 -76 18 -56Z"/><path d="M17 -56Q42 -72 54 -48Q38 -56 17 -55Z"/><path d="M17 -56Q34 -52 38 -34Q26 -44 16 -54Z"/><path d="M17 -56Q0 -50 -4 -32Q6 -44 18 -54Z"/></g><circle cx="13" cy="-52" r="4.2" fill="#9a6230" stroke="#6b3f1a" stroke-width="1.6"/><circle cx="21" cy="-51" r="4.2" fill="#9a6230" stroke="#6b3f1a" stroke-width="1.6"/></g>`, x, y, s);
const barrel = (x, y, s = 1) => put('<path d="M-16 -40Q-23 -20 -16 0H16Q23 -20 16 -40Z" fill="#c07f42" stroke="#6d3f1e" stroke-width="2.4" stroke-linejoin="round"/><path d="M-6 -39Q-9 -20 -6 -1M6 -39Q9 -20 6 -1" fill="none" stroke="#8d5628" stroke-width="1.8"/><path d="M-18.6 -30H18.6M-18.6 -10H18.6" stroke="#6b7a94" stroke-width="4"/><ellipse cx="0" cy="-40" rx="16" ry="4.6" fill="#dca565" stroke="#6d3f1e" stroke-width="2.2"/>', x, y, s);
/** Un bout de corde torsadée, le long d'un tracé. */
const rope = (d, w = 6) => `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="#7a4a1e" stroke-width="${w + 2.6}"/><path d="${d}" stroke="#efc27a" stroke-width="${w - 0.6}"/><path d="${d}" stroke="#b9843c" stroke-width="${w - 0.6}" stroke-dasharray="1.6 5" stroke-linecap="butt"/></g>`;
/** Une bouteille couchée avec son message roulé. */
const bottle = (x, y, s = 1, turn = 0, glass = '#a9dfc6') => put(`<g stroke-linejoin="round"><path d="M-30 -11H8Q17 -11 21 -5H30V5H21Q17 11 8 11H-30Q-36 11 -36 4V-4Q-36 -11 -30 -11Z" fill="${glass}" stroke="#3f8f73" stroke-width="2.6"/><rect x="-28" y="-6.5" width="33" height="13" rx="4" fill="#fff6de" stroke="#c9a76a" stroke-width="1.6"/><path d="M-20 3V-3.6L-13 -5V1.8M-6 3V-4" fill="none" stroke="#7a5a2a" stroke-width="1.5"/><ellipse cx="-21.6" cy="3" rx="2" ry="1.5" fill="#7a5a2a"/><ellipse cx="-14.6" cy="1.9" rx="2" ry="1.5" fill="#7a5a2a"/><ellipse cx="-7.6" cy="3" rx="2" ry="1.5" fill="#7a5a2a"/><rect x="29" y="-7" width="9" height="14" rx="3" fill="#cf9350" stroke="#7a4a1e" stroke-width="2.2"/><path d="M-29 -7.6H4" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/></g>`, x, y, s, turn);
/** Une note de musique, la tête en (0,0). */
const note = (x, y, c = INK, s = 1) => put(`<path d="M4.4 -1V-23Q12 -21 12 -13" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round"/><ellipse rx="5.6" ry="4.2" transform="rotate(-20)" fill="${c}"/>`, x, y, s);
/** La cloche du bord, pendue en (0,0). */
const BELL = '<path d="M0 -4V4" stroke="#8a5c10" stroke-width="4" stroke-linecap="round"/><path d="M-6 6Q-6 2 0 2Q6 2 6 6Q9 24 17 31Q18 35 14 35H-14Q-18 35 -17 31Q-9 24 -6 6Z" fill="#f2bf3c" stroke="#8a5c10" stroke-width="2.4" stroke-linejoin="round"/><path d="M-4 9Q-6 21 -11 28" fill="none" stroke="#fff0b8" stroke-width="2.6" stroke-linecap="round"/><circle cx="0" cy="38" r="4.6" fill="#8a5c10"/><path d="M0 42Q5 48 0 54" fill="none" stroke="#e5533d" stroke-width="3.4" stroke-linecap="round"/>';
/** Rose des vents, de rayon 40, centrée en (0,0). */
const ROSE = `<g stroke-linejoin="round"><circle r="40" fill="#fff8e4" stroke="#1d3a63" stroke-width="3"/><circle r="33" fill="none" stroke="#9db8cf" stroke-width="1.6" stroke-dasharray="2 4.48"/>${[45, 135, 225, 315].map((a) => `<path transform="rotate(${a})" d="M0 -28L5 -6H-5Z" fill="#8fb8dd" stroke="#1d3a63" stroke-width="1.3"/>`).join('')}${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})"><path d="M0 -38L7 -7L0 0Z" fill="${a ? '#2a6fb5' : '#e5533d'}"/><path d="M0 -38L-7 -7L0 0Z" fill="${a ? '#cfe3f5' : '#ffb7a3'}"/><path d="M0 -38L7 -7L0 0L-7 -7Z" fill="none" stroke="#1d3a63" stroke-width="1.5"/></g>`).join('')}<circle r="5" fill="${GOLD}" stroke="#1d3a63" stroke-width="1.8"/></g>`;
/** Le coffre ouvert : posé en y = 0. */
const CHEST = `<g stroke-linejoin="round"><path d="M-40 -34Q-42 -66 -30 -70H34Q46 -66 44 -34Z" fill="#a9642e" stroke="#5f3517" stroke-width="2.8"/><path d="M-34 -36Q-35 -58 -26 -62H30Q39 -58 38 -36Z" fill="#6d3f1e"/><path d="M-38 -34H42V-2Q42 2 38 2H-34Q-38 2 -38 -2Z" fill="#c07f42" stroke="#5f3517" stroke-width="2.8"/><path d="M-24 -34V2M28 -34V2" stroke="${GOLD}" stroke-width="6"/><path d="M-38 -20H42" stroke="#8d5628" stroke-width="1.8"/><rect x="-6" y="-30" width="16" height="17" rx="4" fill="${GOLD}" stroke="#a87400" stroke-width="2"/><path d="M2 -24V-18" stroke="#5f3517" stroke-width="3.4" stroke-linecap="round"/></g>`;

/** Le décor de base : un ciel, l'horizon, la mer. */
const scene = (sky, water, deep, props, back = '') => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="${sky}"/>${back}${sea(128, water, { bottom: 240, len: 46, amp: 5 })}${sea(166, deep, { bottom: 240, len: 58, amp: 8, from: -20 })}${props}</svg>`;

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
const flip = (inner) => `<g transform="translate(120 0) scale(-1 1)">${inner}</g>`;
const both = (inner) => inner + flip(inner);
const shoe = (c, edge) => `<path d="M27 104Q27 96 36 96H47Q56 97 58 106Q58 112 50 112H32Q26 112 27 104Z" fill="${c}" stroke="${edge}" stroke-width="2.2" stroke-linejoin="round"/>`;

const moustachon = {
  name: 'Moustachon', body: '#b98468', belly: '#e0b99f', wears: 'pirateTricorne',
  extra: '<path d="M66 107Q66 97 78 97T92 107Q92 114 79 114T66 107Z" fill="#e5533d" stroke="#8f2a1c" stroke-width="2.2"/><g fill="#fff"><circle cx="84" cy="109" r="1.7"/><circle cx="87" cy="104" r="1.5"/><circle cx="78" cy="110.5" r="1.6"/></g>',
  back: both('<path d="M24 78Q0 78 -1 99Q10 109 32 98Z" fill="#a06f55" stroke="#6b4636" stroke-width="2.4" stroke-linejoin="round"/><path d="M7 97L10 90M15 100L17 93" stroke="#6b4636" stroke-width="1.8" stroke-linecap="round"/>'),
  front: `${both('<path d="M43 90Q40 106 45 118Q53 113 53 92Z" fill="#fffaf0" stroke="#a8946e" stroke-width="2" stroke-linejoin="round"/>')}<path d="M53 98Q60 105 67 98" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>${both('<ellipse cx="46" cy="86" rx="16.5" ry="11.5" fill="#eccbb4" stroke="#6b4636" stroke-width="2.2"/><g stroke="#5a3a2c" stroke-width="3" stroke-linecap="round" fill="none"><path d="M37 82Q24 75 9 80M35 87Q21 84 7 91M37 92Q26 93 15 101"/></g><g fill="#8a5c46"><circle cx="43" cy="83" r="1.5"/><circle cx="49" cy="87" r="1.5"/><circle cx="43" cy="90" r="1.5"/></g>')}<ellipse cx="60" cy="77.5" rx="8" ry="5.4" fill="#5a3a30"/><ellipse cx="57.4" cy="75.8" rx="2.4" ry="1.4" fill="#fff" opacity=".7"/>`,
};
const gobelettre = {
  name: 'Gobelettre', body: '#ffffff',
  back: both('<path d="M22 66Q-2 70 0 100Q12 105 30 95Z" fill="#f1effa" stroke="#a7a0c0" stroke-width="2.2" stroke-linejoin="round"/><path d="M0 100Q-1 92 1 86L13 92L30 95Q12 105 0 100Z" fill="#6c6584"/>'),
  extra: '<g fill="#ffa63d" stroke="#b8661a" stroke-width="2"><ellipse cx="42" cy="108" rx="11" ry="5.4"/><ellipse cx="78" cy="108" rx="11" ry="5.4"/></g><path d="M33 60Q41 53 52 58M68 58Q79 53 87 60" fill="none" stroke="#ffd98a" stroke-width="3" stroke-linecap="round"/>',
  front: `<g transform="rotate(-14 10 84)"><rect x="-5" y="70" width="30" height="21" rx="2.6" fill="#fff6de" stroke="#b18d4c" stroke-width="2"/><path d="M-4 72L10 83L24 72" fill="none" stroke="#b18d4c" stroke-width="1.8"/><circle cx="10" cy="83.6" r="3.4" fill="#e5533d"/></g><ellipse cx="60" cy="80" rx="13" ry="6" fill="#fff"/>
<path d="M86 86Q93 108 66 116Q30 122 1 103Q40 100 86 86Z" fill="#ffb84a" stroke="#b8661a" stroke-width="2.4" stroke-linejoin="round"/><g transform="rotate(-9 58 105)" opacity=".5"><rect x="36" y="97" width="24" height="14" rx="2" fill="#fff6de" stroke="#a8743a" stroke-width="1.8"/><path d="M37 98.6L48 106L59 98.6" fill="none" stroke="#a8743a" stroke-width="1.6"/><rect x="64" y="95" width="15" height="9" rx="4" fill="#a9dfc6" stroke="#5f8f63" stroke-width="1.8"/></g><path d="M30 111Q56 116 76 106" fill="none" stroke="#e8963a" stroke-width="2.2" stroke-linecap="round"/>
<path d="M87 82Q71 76 55 82Q28 92 2 93Q-5 94 -4 99.6Q-3 105 3 104.4Q46 102 87 91Q91 86 87 82Z" fill="#ffe09a" stroke="#b8661a" stroke-width="2.3" stroke-linejoin="round"/><path d="M8 92.8L2 93Q-6 94 -4 101Q-4 107 -1 110Q3 106 9 104Q10 98 8 92.8Z" fill="#e5533d" stroke="#b8661a" stroke-width="1.8" stroke-linejoin="round"/><path d="M80 86Q46 95 14 98" fill="none" stroke="#e8b45c" stroke-width="2" stroke-linecap="round"/>
<path d="M27 43Q26 20 60 19Q94 20 93 43Q60 30 27 43Z" fill="#2a6fb5" stroke="#1d3a63" stroke-width="2.3" stroke-linejoin="round"/><path d="M28 44Q60 28 92 44Q97 49 91 52Q60 38 29 52Q23 49 28 44Z" fill="#1d3a63"/><circle cx="60" cy="29" r="7" fill="${GOLD}" stroke="#a87400" stroke-width="1.6"/><path d="M58.4 32V25.6L63 24.4V30.6" fill="none" stroke="#1d3a63" stroke-width="1.5"/><ellipse cx="57" cy="32" rx="1.8" ry="1.4" fill="#1d3a63"/><ellipse cx="61.6" cy="30.6" rx="1.8" ry="1.4" fill="#1d3a63"/>`,
};
const minute = {
  name: 'Minute', body: '#454b66',
  back: both('<path d="M22 68Q2 62 -2 78Q4 92 26 90Z" fill="#353a52" stroke="#23273a" stroke-width="2.3" stroke-linejoin="round"/>'),
  extra: `<path d="M28 96Q34 84 60 84Q86 84 92 96Q84 107 60 107Q36 107 28 96Z" fill="#fff"/><path d="M31 92Q60 87 89 92M29.5 99Q60 94 90.5 99" fill="none" stroke="#2a6fb5" stroke-width="3.6"/><circle cx="42" cy="69" r="17.5" fill="#fff"/><circle cx="78" cy="69" r="17.5" fill="#fff"/><path d="M33 52L37 60M87 52L83 60" stroke="#454b66" stroke-width="4" stroke-linecap="round"/><g fill="#ff8a3a" stroke="#b34d10" stroke-width="2"><ellipse cx="42" cy="108" rx="11" ry="5.4"/><ellipse cx="78" cy="108" rx="11" ry="5.4"/></g>`,
  front: `<path d="M46 75Q60 62 74 75Q75 90 60 100Q45 90 46 75Z" fill="#ff7b2e" stroke="#a8400c" stroke-width="2.3" stroke-linejoin="round"/><path d="M46.6 74.6Q60 62.6 73.4 74.6Q60 71 46.6 74.6Z" fill="#6f7fa3"/><path d="M46.2 77.4Q60 72 73.8 77.4" fill="none" stroke="${GOLD}" stroke-width="3"/><path d="M49.4 86Q60 90 70.6 86" fill="none" stroke="#a8400c" stroke-width="2" stroke-linecap="round"/><path d="M53 82Q60 79 67 82" fill="none" stroke="#ffb27a" stroke-width="2.2" stroke-linecap="round"/>
<path d="M29 42Q28 22 60 21Q92 22 91 42Q60 31 29 42Z" fill="#fff" stroke="#1d3a63" stroke-width="2.3" stroke-linejoin="round"/><path d="M28 43Q60 29 92 43" fill="none" stroke="#1d3a63" stroke-width="8" stroke-linecap="round"/><path d="M28 43Q60 29 92 43" fill="none" stroke="#2a6fb5" stroke-width="4.6" stroke-linecap="round"/><circle cx="60" cy="19" r="7.4" fill="#e5533d" stroke="#8f2a1c" stroke-width="2"/>`,
};
const cabriole = {
  name: 'Cabriole', body: '#f6ead3',
  back: `${both('<path d="M30 47Q8 40 -2 56Q8 72 32 62Z" fill="#e3cfab" stroke="#94784c" stroke-width="2.3" stroke-linejoin="round"/><path d="M26 51Q11 48 5 56Q12 63 27 58Z" fill="#f5b9b4"/>')}${both('<path d="M45 38Q42 10 18 7Q12 8 14 13Q28 18 31 42Z" fill="#b99b72" stroke="#6f5432" stroke-width="2.3" stroke-linejoin="round"/><path d="M39 21L31 25M43 29L33 32M31 13L26 18" stroke="#6f5432" stroke-width="1.9" stroke-linecap="round"/>')}`,
  extra: '<path d="M76 34Q92 40 98 56Q88 60 80 54Q72 46 76 34Z" fill="#c69462"/><ellipse cx="60" cy="84" rx="19" ry="12.5" fill="#fffaf0"/>',
  front: `<path d="M53 74Q60 71 67 74Q65 79 60 80Q55 79 53 74Z" fill="#e88f8f" stroke="#a35252" stroke-width="1.6" stroke-linejoin="round"/><path d="M48 33Q52 22 60 25Q68 19 73 32Q68 44 63 37Q60 47 55 38Q50 42 48 33Z" fill="#fffaf0" stroke="#c3a878" stroke-width="1.9" stroke-linejoin="round"/>${both(`${shoe('#3b3f55', '#1f2233')}<path d="M34 97.6L46 98.4M33 102L47 102.6" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><path d="M40 97Q33 89 31 96Q34 100 40 97Q47 90 50 96Q46 101 40 97Z" fill="#e5533d" stroke="#8f2a1c" stroke-width="1.5" stroke-linejoin="round"/>`)}<path d="M50 93Q52 112 60 117Q68 112 70 93Q60 99 50 93Z" fill="#fffaf0" stroke="#c3a878" stroke-width="1.9" stroke-linejoin="round"/><path d="M57 99Q57 106 60 110M64 99Q64 104 63 107" fill="none" stroke="#d8c39a" stroke-width="1.7" stroke-linecap="round"/>`,
};
const nordine = {
  name: 'Nordine', body: '#a9c4da', belly: '#f1f7fb',
  back: '<path d="M84 100Q104 108 110 92Q100 82 96 74Q110 76 115 84Q118 74 127 72Q125 88 117 95Q112 116 82 109Z" fill="#8fb0ca" stroke="#5b7c97" stroke-width="2.3" stroke-linejoin="round"/>',
  extra: '<g fill="#7f9fba"><ellipse cx="30" cy="62" rx="3.6" ry="2.6"/><ellipse cx="25" cy="72" rx="2.4" ry="1.8"/><ellipse cx="92" cy="60" rx="3.4" ry="2.4"/><ellipse cx="97" cy="71" rx="2.6" ry="2"/><ellipse cx="50" cy="42" rx="3.4" ry="2.3"/><ellipse cx="40" cy="38" rx="2.2" ry="1.6"/><ellipse cx="84" cy="48" rx="2.6" ry="1.9"/><ellipse cx="33" cy="51" rx="2" ry="1.5"/></g>',
  front: `<path d="M57 39L103 -5L69 48Q62 48 57 39Z" fill="#fff6dd" stroke="#a8946e" stroke-width="2.2" stroke-linejoin="round"/><path d="M63 34L73 42M70 27.4L79 34M77 20.6L85 26M84.4 13.6L91 18M91 7L96 10.4" stroke="#c7b184" stroke-width="2.4" stroke-linecap="round"/><path d="M50 45Q60 38 74 47Q66 56 58 53Q52 51 50 45Z" fill="#a9c4da"/><path d="M52 47Q61 55 71 49" fill="none" stroke="#5b7c97" stroke-width="2" stroke-linecap="round"/>${both('<path d="M22 84Q4 86 2 101Q16 106 31 95Z" fill="#8fb0ca" stroke="#5b7c97" stroke-width="2.2" stroke-linejoin="round"/>')}<path d="M34 90Q60 106 86 90" fill="none" stroke="#1d3a63" stroke-width="2.2"/>${put(ROSE, 60, 103, 0.32)}`,
};
const ilette = {
  name: 'Îlette', body: '#4585c4', belly: '#e6f1fb',
  back: '<path d="M88 100Q106 106 110 90Q100 84 95 76Q108 74 114 82Q117 72 127 70Q126 86 117 93Q112 112 84 109Z" fill="#366fa9" stroke="#234b75" stroke-width="2.3" stroke-linejoin="round"/>',
  extra: '<path d="M22 88Q60 116 98 88Q94 104 60 107.6Q26 104 22 88Z" fill="#e6f1fb"/><path d="M38 97V104M49 100.4V107M60 101.4V107.6M71 100.4V107M82 97V104" stroke="#a9c8e4" stroke-width="2.4" stroke-linecap="round"/><g fill="#6ba3d8"><circle cx="24" cy="66" r="2.6"/><circle cx="29" cy="59" r="1.8"/><circle cx="96" cy="64" r="2.4"/></g>',
  front: `${both('<path d="M20 82Q-2 84 -2 102Q14 108 31 96Z" fill="#366fa9" stroke="#234b75" stroke-width="2.2" stroke-linejoin="round"/>')}${palm(56, 29, 0.4)}<path d="M26 42Q34 25 60 24Q86 25 94 42Q90 46 84 42T72 42T60 42T48 42T36 42Q30 46 26 42Z" fill="#ffe2a3" stroke="#c49a4a" stroke-width="2.1" stroke-linejoin="round"/><g fill="#d9b566"><circle cx="46" cy="34" r="1.4"/><circle cx="70" cy="37" r="1.4"/><circle cx="54" cy="37" r="1.2"/></g><path d="M76 28L83 35M83 28L76 35" stroke="#e5533d" stroke-width="3.4" stroke-linecap="round"/>`,
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
/** La chaussette retrouvée : la chanson est tricotée dessus. */
const SOCK_SONG = `<g stroke-linejoin="round"><path d="M18 4H40V32Q40 36 44 38L55 44Q62 49 58 56Q54 62 45 59L25 50Q18 46 18 38Z" fill="#e5533d" stroke="#8f2a1c" stroke-width="2.6"/><path d="M16 3H42V13H16Z" fill="#fff3dc" stroke="#8f2a1c" stroke-width="2.4"/><path d="M22 4V12M28 4V12M34 4V12" stroke="#d9c49a" stroke-width="1.8"/><path d="M19.4 21H38.6M19.4 26H38.6M19.4 31H39" stroke="#ffd9cf" stroke-width="1.3"/></g>${note(24, 31, '#fff', 0.62)}${note(33, 26, '#fff', 0.62)}<g fill="#fff"><circle cx="30" cy="42" r="2.3"/><circle cx="41" cy="46" r="2.3"/><circle cx="51" cy="51" r="2.3"/></g>`;
const ICON = {
  corde: icon('<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6 46Q20 46 30 32T46 14Q56 12 56 22Q55 31 44 30Q26 28 20 18Q15 9 24 7Q34 6 36 20T58 48" stroke="#7a4a1e" stroke-width="10"/><path d="M6 46Q20 46 30 32T46 14Q56 12 56 22Q55 31 44 30Q26 28 20 18Q15 9 24 7Q34 6 36 20T58 48" stroke="#efc27a" stroke-width="6.4"/><path d="M6 46Q20 46 30 32T46 14Q56 12 56 22Q55 31 44 30Q26 28 20 18Q15 9 24 7Q34 6 36 20T58 48" stroke="#b9843c" stroke-width="6.4" stroke-dasharray="1.8 5"/></g>'),
  bouteille: icon(`<path d="M3 46q7 -7 14.5 0t14.5 0t14.5 0t14.5 0Q60 62 32 62T3 46Z" fill="#6cc0e4"/>${bottle(31, 33, 0.74, -24)}<path d="M4 52q7 -6 14 0t14 0t14 0t14 0Q57 62 32 62T4 52Z" fill="#2f86bf"/>`),
  cloche: icon(put(BELL, 32, 7, 0.96)),
  chaussures: icon('<g stroke-linejoin="round" stroke-linecap="round"><path d="M5 40V22Q5 18 10 18H20Q24 18 25 23Q27 31 37 32Q45 33 45 41V44H5Z" fill="#3b3f55" stroke="#1f2233" stroke-width="2.4"/><path d="M3 44H46V49H20V53H3Z" fill="#b4703a" stroke="#1f2233" stroke-width="2.2"/><path d="M18 27L26 23M21 31L29 28" stroke="#fff" stroke-width="2.2"/><path d="M27 20Q20 10 17 17Q18 23 27 20Q35 11 39 17Q37 24 27 20Z" fill="#e5533d" stroke="#8f2a1c" stroke-width="2"/><path d="M10 23Q9 30 10 36" fill="none" stroke="#7b82a3" stroke-width="2.6"/></g><g stroke="#ff9f1c" stroke-width="3" stroke-linecap="round"><path d="M51 40L58 36M52 47H60M50 54L57 58"/></g>'),
  rose: icon(put(ROSE, 32, 32, 0.74)),
  chaussette: icon(SOCK_SONG),
};

// ---------- Musique (mélodies composées pour l'appli) ----------
const rest = (beats) => Object.assign([], { beats });
const shift = (notes, d) => Object.assign(notes.map((n) => ({ ...n, midi: n.midi + d })), { beats: notes.beats });
const oneOf = (a) => a[Math.floor(Math.random() * a.length)];
/** Garde une phrase et allonge sa case jusqu'à `beats`. */
const fill = (notes, beats) => Object.assign([...notes], { beats });

// La chanson du Tourneboule. Une unité = une croche.
//   Le ca-pi-TAINE a per-DU sa chau-SSETTE !   — HISSE et HO, TOUR-ne-BOULE !
//   On l'a cher-CHÉE jus-que DANS la lu-NETTE !  — HISSE et HO, TOUR-ne-BOULE !
//   Tourne, tourne, Tourneboule, saute et roule avec la houle ! Tous ensemble et un, deux, trois, et la mer chante avec moi !
const CALL = [tune('- G4 A4 B4 C5:2 B4 A4 G4:2 A4 G4 E4:3 -'), tune('- G4 A4 B4 C5:2 D5 C5 A4:2 B4 C5 G4:3 -')];
const REPLY = [tune('E4:2 G4:2 A4:4 G4:2 E4:2 D4:4'), tune('E4:2 G4:2 A4:4 G4:2 D4:2 C4:4')];
const REFRAIN = tune('G4 E4 G4 E4 A4 B4 C5:2 | C5 A4 C5 A4 G4 E4 G4:2 | G4 E4 G4 E4 A4 B4 C5:2 | D5 C5 B4 A4 G4 B4 C5:2');
/** Le violon, une tierce plus haut. */
const ABOVE = tune('E5 C5 E5 C5 F5 D5 E5:2 | E5 C5 E5 C5 B4 G4 B4:2 | E5 C5 E5 C5 F5 D5 E5:2 | F5 E5 D5 C5 B4 D5 E5:2');
/** Des tirages réguliers : un « ho ! » tous les quatre temps. */
const pulls = (beats, every = 4) => Object.assign(Array.from({ length: Math.ceil(beats / every) }, (_, i) => ({ midi: 45, at: i * every, len: 1 })), { beats });
/** La guimbarde garde la note du bas. */
const twang = (beats, midi = 48) => loop(Object.assign([[0, 1], [2, 0.6], [3, 0.7], [4, 0.95], [6, 0.7]].map(([at, vel]) => ({ midi, at, len: 1.4, vel })), { beats: 8 }), beats);
const steps = (beats, pattern = 'X-x-X-x-') => loop(hits(pattern), beats);

/** Le couplet : le meneur, l'équipage qui répond et tire. */
const VERSE = (i) => [
  { instrument: 'concertina', notes: fill(CALL[i], 32), vel: 0.85 },
  { instrument: 'pirateChoeur', notes: join(rest(16), REPLY[i]), vel: 0.7 },
  { instrument: 'pirateHisse', notes: join(rest(16), pulls(16)), vel: 0.6 },
];
/** Met des morceaux bout à bout, chacun avec ses instruments. */
const suite = (pulse, ...blocks) => {
  let at = 0;
  const parts = blocks.flatMap(([beats, list]) => { const here = list.map((p) => ({ ...p, notes: join(rest(at), fill(p.notes, beats)) })); at += beats; return here; });
  return { pulse, parts: parts.map((p) => ({ ...p, notes: fill(p.notes, at) })) };
};
const CHORUS = [
  { instrument: 'pirateChoeur', notes: REFRAIN, vel: 0.62 }, { instrument: 'concertina', notes: REFRAIN, vel: 0.5 }, { instrument: 'violon', notes: ABOVE, vel: 0.42 },
  { instrument: 'pirateTambour', notes: steps(32), vel: 0.55 }, { instrument: 'guimbarde', notes: twang(32), vel: 0.4 },
];
/** Sans chanson, chacun tire quand ça lui chante. */
const MESS = {
  pulse: 0.23, parts: [
    { instrument: 'concertina', notes: tune('- G4 A4 B4 C5:2 -:2 B4 A4 -:3 F4:3 -:4 E4 F4 -:2 E4:3 -:4'), vel: 0.7 },
    { instrument: 'pirateHisse', notes: Object.assign([6.4, 9.1, 12.2, 13, 17.7, 19.2, 21.6, 25.3, 26.1].map((at, i) => ({ midi: 45, at, len: 1, vel: [0.9, 0.6, 1, 0.7, 0.8, 1, 0.6, 0.9, 0.7][i] })), { beats: 32 }), vel: 0.66 },
    { instrument: 'pirateChoeur', notes: Object.assign([[8.3, 57], [14.6, 62], [20.4, 55], [23.2, 60]].map(([at, midi]) => ({ midi, at, len: 1.6 })), { beats: 32 }), vel: 0.5 },
  ],
};

/** Un mot de la bouteille : seul, puis deux fois sur les pas de l'équipage. */
const wordSong = (id, times = 3) => {
  const { notes } = WORDS[id];
  const beats = notes.beats * times;
  return { pulse: 0.3, parts: [
    { instrument: 'concertina', notes: loop(notes, beats), vel: 0.8 },
    { instrument: 'pirateChoeur', notes: join(rest(notes.beats * (times - 1)), notes), vel: 0.5 },
    { instrument: 'pirateTambour', notes: join(rest(notes.beats), loop(hits('Xx'), beats - notes.beats)), vel: 0.45 },
  ] };
};

// La levée : les vagues tombent toutes les huit croches ; la mélodie se pose dessus, avec ou sans petites notes avant.
const SURF = [
  { air: 'C5:2 B4 A4 G4:2 A4 G4 | E4:7', before: ['', 'G4', 'A4 B4', 'G4 A4 B4'] },
  { air: 'G4:2 E4:2 F4 E4 D4:2 | C4:7', before: ['', 'C4', 'E4 F4', 'C4 D4 F4'] },
  { air: 'E4:3 F4 G4:2 C5:2 | B4 A4 G4:5', before: ['', 'G4', 'C4 D4', 'G4 F4 F4'] },
  { air: 'A4:2 A4 B4 C5:2 A4:2 | G4:7', before: ['', 'E4', 'E4 G4', 'E4 F4 G4'] },
  { air: 'C4:2 E4:2 G4:2 A4 G4 | E4:3 D4 C4:3', before: ['', 'G4', 'G4 F4', 'G4 F4 D4'] },
];
/** `count` petites notes avant la vague ; `lead` : vagues à écouter avant de partir. */
function surf({ air, before }, count, { instrument = 'sifflet', pulse = 0.26, lead = 2 } = {}) {
  const small = before[count] ? tune(before[count]) : rest(0);
  const main = tune(air);
  const beats = lead * 8 + 16;
  return { pulse, parts: [
    { instrument, notes: fill(join(rest(lead * 8 - small.beats), small, main), beats), vel: 0.85 },
    { instrument: 'pirateHoule', notes: Object.assign(Array.from({ length: beats / 8 }, (_, i) => ({ midi: 45, at: i * 8, len: 7 })), { beats }), vel: 0.62 },
  ] };
}

// La hornpipe : par paires de croches, égales (2 + 2) ou balancées (3 + 1). Une unité = une double croche.
const JIGGING = tune('C5 B4 C5 D5 E5 C5 G4 E4 | F4 A4 D5 C5 B4 G4 A4 B4 | C5 B4 C5 D5 E5 C5 A4 F4 | G4 B4 C5:2 C5:2 C5:2');
const JIGGING_B = tune('E5 D5 C5 E5 D5 B4 G4 B4 | C5 B4 A4 C5 G4 E4 C4 E4 | F4 A4 C5 F5 E5 C5 A4 F4 | G4 B4 C5:2 C5:2 C5:2');
const paired = (notes, first) => Object.assign(notes.map((n) => {
  const late = n.at % 2;
  return { ...n, at: Math.floor(n.at / 2) * 4 + (late ? first : 0), len: n.len > 1 ? 3 : late ? 4 - first : first };
}), { beats: notes.beats * 2 });
const even = (notes) => paired(notes, 2);
const swung = (notes) => paired(notes, 3);
const FEET = { even: 'X-x-X-x-X-x-X-x-', swung: 'X--xX--xX--xX--x', end: 'X--xX---X---X---' };
const dance = (notes, feet) => ({ pulse: 0.135, parts: [
  { instrument: 'violon', notes, vel: 0.8 },
  { instrument: 'pirateSabot', notes: hits(feet), vel: 0.62 },
  { instrument: 'guimbarde', notes: Object.assign(Array.from({ length: notes.beats / 8 }, (_, i) => ({ midi: 48, at: i * 8, len: 6 })), { beats: notes.beats }), vel: 0.4 },
] });

// Changer de cap : un air, son début changé de place, ou un autre air qui fait semblant.
const COURSES = [
  { air: 'G4 E4 G4 E4 A4 B4 C5:2', other: 'G4 E4 G4 E4 F4 D4 C4:2', near: 'G4 E4 G4 E4 A4 B4 G4:2' },
  { air: 'C4:2 E4 G4 A4:2 G4:2', other: 'C4:2 E4 G4 E4:2 C4:2', near: 'C4:2 E4 G4 A4:2 E4:2' },
  { air: 'C5 B4 A4 G4 E4:2 G4:2', other: 'C5 B4 A4 G4 A4:2 C5:2', near: 'C5 B4 A4 G4 E4:2 C4:2' },
  { air: 'E4 F4 G4:2 E4 D4 C4:2', other: 'E4 F4 G4:2 A4 B4 C5:2', near: 'E4 F4 G4:2 E4 D4 E4:2' },
  { air: 'G4:2 C5 B4 A4 F4 G4:2', other: 'G4:2 C5 B4 D5 E5 C5:2', near: 'G4:2 C5 B4 A4 F4 E4:2' },
];
function course(kind, level) {
  const c = oneOf(COURSES);
  const size = oneOf([[5, 7], [4, 5, 7], [2, 3, 5]][level]);
  const up = kind === 'haut' || (kind === 'autre' && Math.random() < 0.5);
  const second = kind === 'autre' ? (level > 1 ? c.near : c.other) : c.air;
  const from = up ? 0 : 5; // on laisse de la place en bas
  return { pulse: [0.3, 0.28, 0.25][level], parts: [
    { instrument: 'sifflet', notes: join(shift(tune(c.air), from), rest(14)), vel: 0.8 },
    { instrument: 'concertina', notes: join(rest(12), shift(tune(second), from + (up ? size : -size))), vel: 0.8 },
    { instrument: 'pirateTambour', notes: join(hits('X-x-X-x-'), rest(4), hits('X-x-X-x-')), vel: 0.35 },
  ] };
}
/** Le refrain, parti d'une autre note. */
const heading = (d, instrument, extra = []) => ({ pulse: 0.24, parts: [
  { instrument, notes: shift(REFRAIN, d), vel: 0.8 }, { instrument: 'pirateTambour', notes: steps(32), vel: 0.4 }, { instrument: 'guimbarde', notes: twang(32, 48 + (d > 5 ? d - 12 : d)), vel: 0.42 }, ...extra,
] });
const HALF = fill(REFRAIN.slice(0, 14), 16);

// ---------- La chanson de l'enfant ----------
const card = (text) => tune(text);
const COMPOSE = {
  type: 'compose', slots: 3, shape: [0, 1, 2, 1], pulse: 0.23, tonic: 60, preview: 'concertina',
  start: 'À toi d’écrire le nouveau trésor !',
  slotNames: [['Couplet 1', 'le meneur, puis tous'], ['Refrain', 'tout l’équipage'], ['Couplet 2', 'le meneur, puis tous']],
  ask: 'Choisis deux couplets, et un refrain. Le refrain revient à la fin : c’est lui qui doit rentrer à la maison.',
  hint: 'L’équipage attend la suite, la bouche ouverte ! Ton refrain reste en l’air. Touche sa case pour la vider, et choisis une carte 🏠 : elle finit sur Do.',
  praise: 'Tout le monde la chante déjà, même les crevettes ! 🎉',
  cookLabel: '⚓ Chanter à tue-tête', doneLabel: 'C’est notre chanson ! ✨',
  layers: [['choeur', 'L’équipage', '#c8553d'], ['violon', 'Violon', '#b4703a'], ['tambour', 'Tambour', '#5f6fce'], ['guimbarde', 'Guimbarde', '#3f9455'], ['cloche', 'Cloche', '#cf9a10']].map(([id, name, color]) => ({ id, name, color })),
  cards: [
    { id: 'chaussette', name: 'Chaussette', color: '#e8604f', home: true, notes: card('C5:2 B4 A4 G4:2 A4 G4 | E4:2 G4:2 D4:2 C4:2') },
    { id: 'tourneboule', name: 'Tourneboule', color: '#4a8fd6', home: true, notes: card('G4 E4 G4 E4 A4 B4 C5:2 | D5 C5 B4 A4 G4 B4 C5:2') },
    { id: 'large', name: 'Grand large', color: '#3fb596', home: true, notes: card('G4:3 A4 G4:2 E4:2 | F4 E4 D4 B3 C4:4') },
    { id: 'biscuit', name: 'Biscuit', color: '#e0a02e', notes: card('E4:2 E4 F4 G4:2 A4 G4 | F4:2 A4 F4 E4:2 D4:2') },
    { id: 'mouette', name: 'Mouette', color: '#9d87ff', notes: card('A4:3 B4 C5:2 A4:2 | D5:2 C5 B4 A4:4') },
    { id: 'houle', name: 'Houle', color: '#5cbdf0', notes: card('C4 E4 G4 E4 A4:2 G4:2 | C5 A4 G4 E4 G4:4') },
  ],
  // Couplet : une moitié pour le meneur, tout seul ; l'autre pour l'équipage, qui tire. Refrain : tous ensemble, et on danse.
  arrange(phrases, layers) {
    const beats = 16 * phrases.length;
    const on = (id) => layers.has(id);
    const chorus = (i) => i % 2 === 1;
    const half = (notes, late) => Object.assign(notes.filter((n) => (n.at >= 8) === late), { beats: 16 });
    const each = (fn) => join(...phrases.map((p, i) => fn(p, i) || rest(16)));
    const parts = [{ instrument: 'concertina', notes: each((p, i) => Object.assign(p.map((n) => ({ ...n, vel: chorus(i) ? 0.72 : n.at < 8 ? 1 : 0.6 })), { beats: 16 })), vel: 0.8 }];
    if (on('choeur')) parts.push({ instrument: 'pirateChoeur', notes: each((p, i) => (chorus(i) ? p : half(p, true))), vel: 0.62 });
    if (on('violon')) parts.push({ instrument: 'violon', notes: each((p, i) => (chorus(i) ? shift(p, p.some((n) => n.midi > 72) ? 0 : 12) : half(p, true))), vel: 0.36 });
    if (on('tambour')) {
      parts.push({ instrument: 'pirateTambour', notes: each((p, i) => hits(chorus(i) ? 'X-x-X-x-X-x-Xxx-' : 'X-------X---X---')), vel: 0.6 });
      parts.push({ instrument: 'pirateSabot', notes: each((p, i) => chorus(i) && hits('x-xxx-xxx-xxX-X-')), vel: 0.34 });
    }
    if (on('guimbarde')) parts.push({ instrument: 'guimbarde', notes: each((p, i) => (chorus(i) ? twang(16) : Object.assign(twang(16).filter((n) => n.at >= 8), { beats: 16 }))), vel: 0.4 });
    if (on('cloche')) parts.push({ instrument: 'pirateCloche', notes: Object.assign([16, 48, 62].map((at) => ({ midi: 72, at, len: 2 })), { beats }), vel: 0.5 });
    return { pulse: 0.23, parts: parts.map((p) => ({ ...p, notes: fill(p.notes, beats) })) };
  },
};

const COLORS = { pont: '#2a6fb5', plage: '#c98a1e', baie: '#2b9c94', ponton: '#c8553d', passe: '#6a6fce', ile: '#3f9455' };
/** Un rocher de mer, avec son écume. */
const rock = (x, y, s, c = '#8d93a8', edge = '#5f6580') => put(`<path d="M-34 4Q-32 -26 -14 -34Q-6 -52 8 -42Q24 -36 24 -18Q36 -8 34 4Z" fill="${c}" stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-20 -14Q-14 -26 -6 -28M8 -30Q16 -26 16 -14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/><path d="M-42 5Q-32 -3 -20 4T4 4T26 4T44 5" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`, x, y, s);
/** Une vague ronde qui s'enroule vers la droite. */
const curl = (x, y, s, c = '#3f9fcf', edge = '#2777a5') => put(`<path d="M-84 40Q-64 -8 -26 -30Q8 -48 36 -28Q54 -12 44 8Q36 20 24 12Q30 -2 18 -8Q2 -10 -2 10Q0 30 34 40Z" fill="${c}" stroke="${edge}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-46 28Q-30 -4 0 -16M-26 32Q-20 10 -8 0" fill="none" stroke="#bfe6f7" stroke-width="4" stroke-linecap="round"/><g fill="#fff"><circle cx="38" cy="-28" r="8"/><circle cx="48" cy="-16" r="8.4"/><circle cx="50" cy="-2" r="7.4"/><circle cx="43" cy="9" r="6.4"/><circle cx="24" cy="-35" r="7"/><circle cx="31" cy="15" r="5"/><circle cx="62" cy="-26" r="3"/><circle cx="64" cy="-9" r="2.4"/></g>`, x, y, s);
/** La queue d'une baleine qui plonge. */
const FLUKE = '<path d="M-10 4Q-7 -20 -9 -30Q-24 -34 -42 -52Q-18 -58 0 -44Q18 -58 42 -52Q24 -34 9 -30Q7 -20 10 4Z" fill="#4585c4" stroke="#234b75" stroke-width="2.6" stroke-linejoin="round"/><path d="M-26 5Q-12 -5 0 3T26 5" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round"/>';

const FOG = [[60, 60, 1.5], [214, 48, 1.2], [330, 110, 1.5], [430, 60, 1.3], [560, 58, 1.5], [648, 170, 1.4], [196, 214, 1.3], [402, 208, 1.5], [560, 300, 1.5], [230, 312, 1.5], [420, 318, 1.2]];

export default {
  id: 'pirates',
  title: 'Les pirates du Tourneboule',
  subtitle: 'Un drapeau-chaussette, une chanson perdue et une île au trésor qui se promène',
  color: '#2a6fb5',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M23 5V31" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><path d="M20 8Q9 15 7 28H20ZM26 9Q38 14 39 28H26Z" fill="currentColor"/><path d="M4 32H44Q42 43 33 43H15Q6 43 4 32Z" fill="currentColor"/><path d="M3 47q5 -4 10.5 0t10.5 0t10.5 0t10.5 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".55"/></svg>',
  intro: 'Le Tourneboule est le bateau pirate le plus farfelu des sept mers : son drapeau est une chaussette, et son trésor, une chanson. Le capitaine l’a si bien cachée que personne ne la retrouve ! Depuis, plus personne ne tire en même temps sur les cordes, et le bateau tourne en rond. {ami} et toi, vous montez à bord ?',
  outro: 'Le Tourneboule file tout droit, et sa chanson s’entend jusqu’à l’horizon. Tu peux revenir hisser les voiles, ouvrir d’autres bouteilles, et inventer une nouvelle chanson quand tu veux.',
  // De petits airs de matelots, qui passent d'un instrument à l'autre sur un roulis tranquille.
  music: {
    level: 1.05, mode: 'do', tonic: 60, pulse: 0.3, bar: 8, rest: [5, 11], leads: [['concertina', 0.2], ['violon', 0.17], ['sifflet', 0.24]], kinds: ['seul', 'duo', 'berce', 'calme'],
    ostinato: [{ instrument: 'guimbarde', vel: 0.1, octave: -12, cell: '1:3 1 5:4' }],
    cells: ['5 3 5 3 6 7 8:4', '8 6 8 6 5 3 5:4', '8:2 7 6 5:2 6 5 3:6', '3:2 5:2 6:4 5:2 2:2 1:6', '1:2 3 5 6:2 5:6', '3 4 5:2 3 2 1:6', '6:3 7 8:2 6:6', '5:3 6 5:2 3:2 2:6', '4 3 2 0 1:6'],
    steps: {
      plage: { leads: [['concertina', 0.2], ['sifflet', 0.22]], kinds: ['calme', 'seul', 'echo'], pulse: 0.34 },
      baie: { leads: [['sifflet', 0.25], ['violon', 0.16]], kinds: ['berce', 'duo', 'seul'], ostinato: [{ instrument: 'concertina', vel: 0.07, octave: -12, cell: '1:4 5:2 3:2' }] },
      ponton: { leads: [['violon', 0.23], ['concertina', 0.23]], kinds: ['berce', 'duo', 'trois'], pulse: 0.24, ostinato: [{ instrument: 'guimbarde', vel: 0.1, octave: -12, cell: '1:3 1 1:2 5:2' }, { instrument: 'pirateSabot', vel: 0.05, hits: 'X--xX--x' }], cells: ['8 7 8 9 10 8 5 3:3', '4 6 9 8 7 5 8:4', '5 7 8:2 8:2 8:4', '10 9 8 10 9 7 5:4', '8 7 6 8 5 3 1:4', '1 3 5 8 7 5 6:4', '6 5 4 2 1:5'] },
      passe: { leads: [['sifflet', 0.24], ['violon', 0.17]], kinds: ['marche', 'echo', 'calme'], pulse: 0.36, pad: { kind: 'souffle', chords: [[1, 5], [2, 6], [1, 5]], vel: 0.6 }, ostinato: [] },
      ile: { leads: [['violon', 0.24], ['concertina', 0.27], ['pirateChoeur', 0.18, -12]], kinds: ['duo', 'canon', 'berce'], pad: { kind: 'voix', chords: [[1, 5], [4, 8], [1, 5]], octave: -24, vel: 0.6 } },
    },
  },
  bag: 'Dans la malle du Tourneboule',
  replayLabel: '🏴 Écouter ta chanson',
  reward: { accessory: 'pirateTricorne', name: 'le tricorne de rechange', text: 'Le capitaine en avait un deuxième, sous la soupière. Il est à {ami}, avec son foulard à pois !' },
  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="680" height="340" fill="#8fd4ec"/>${sea(66, '#79c9e8', { len: 60, amp: 6 })}${sea(150, '#62bbe0', { len: 70, amp: 7, from: -20 })}${sea(238, '#4eaad6', { len: 80, amp: 8, from: -34 })}
${ripples([[24, 40], [150, 30], [300, 44], [494, 26], [262, 176], [352, 212], [150, 306], [612, 252], [452, 296], [24, 196], [656, 60]])}
<g class="map-after"><circle cx="336" cy="34" r="25" fill="#ffd84d"/><g stroke="#ffd84d" stroke-width="5" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const a = (Math.PI * i) / 6; return `<path d="M${(336 + Math.cos(a) * 33).toFixed(1)} ${(34 + Math.sin(a) * 33).toFixed(1)}L${(336 + Math.cos(a) * 41).toFixed(1)} ${(34 + Math.sin(a) * 41).toFixed(1)}"/>`; }).join('')}</g></g>
<g stroke-linejoin="round"><ellipse cx="236" cy="152" rx="80" ry="24" fill="#aee3f3"/><path d="M160 150Q184 122 226 124T306 146Q300 164 236 166T160 150Z" fill="#ffe2a3" stroke="#d3aa5e" stroke-width="2.4"/>${palm(276, 142, 0.72)}${bottle(178, 151, 0.5, -10)}${bottle(258, 156, 0.44, 12)}</g>
${curl(286, 296, 0.62)}${curl(372, 288, 0.5)}
<g stroke-linejoin="round"><ellipse cx="438" cy="142" rx="66" ry="21" fill="#aee3f3"/><path d="M394 134Q408 100 446 104T502 138Q490 154 446 154T394 134Z" fill="#8fc678" stroke="#5c9450" stroke-width="2.4"/><path d="M432 138L442 122H474L484 138Z" fill="#c8553d" stroke="#7f2f20" stroke-width="2.2"/><rect x="438" y="138" width="40" height="17" fill="#ffe9c4" stroke="#8d5628" stroke-width="2"/><rect x="452" y="143" width="11" height="12" fill="#8d5628"/><path d="M356 150H436M364 150V166M384 150V168M404 150V168M424 150V166" stroke="#7a4a1e" stroke-width="5" stroke-linecap="round"/><path d="M356 149H436" stroke="#dca565" stroke-width="2.6" stroke-linecap="round"/></g>
${rock(452, 268, 0.78)}${rock(566, 262, 0.92, '#9aa0b5')}${put(ROSE, 508, 296, 0.42)}
<g stroke-linejoin="round"><path d="M556 178Q560 140 614 138Q662 138 664 172Q664 184 648 184H572Q558 186 556 178Z" fill="#4585c4" stroke="#234b75" stroke-width="2.6"/><path d="M574 146Q592 130 616 131T654 148Q646 154 636 149T616 149T596 149T574 146Z" fill="#ffe2a3" stroke="#c49a4a" stroke-width="2"/>${palm(640, 142, 0.48)}<path d="M566 164Q572 170 580 168" fill="none" stroke="#234b75" stroke-width="2.4" stroke-linecap="round"/><circle cx="570" cy="157" r="2.8" fill="#1f2f4a"/><path d="M548 184Q560 176 574 183T602 183T630 183T656 183T676 184" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>
<g>${put(ship(), 104, 160, 0.62)}${`<path d="M40 166Q56 158 72 165T104 165T136 165T170 166" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`}</g>
<g class="map-before"><path d="M52 186Q26 160 44 128M168 124Q190 152 172 178" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/><rect width="680" height="340" fill="#d9e2ee" opacity=".46"/>${FOG.map(([x, y, s]) => cloud(x, y, s, '#f4f7fb', 0.78)).join('')}</g>
<g class="map-after">${gulls([[196, 62], [226, 48, 0.8], [520, 60], [470, 44, 0.8]])}${note(142, 62, '#fff', 1.1)}${note(168, 82, '#fff', 0.9)}${note(560, 112, '#fff', 1)}${note(664, 110, '#fff', 0.9)}</g>
<path d="M88 252C150 264 158 140 211 129S262 250 306 255S352 140 401 122S455 236 510 238S560 140 612 129" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 12"/></svg>`,
  steps: [
    {
      id: 'pont', name: 'Le pont du Tourneboule', learn: 'le chant de travail', pos: [13, 74], ambience: 'piratePont', color: COLORS.pont,
      scene: scene('#bfe8fa', '#6cc0e4', '#3f97c8', `<g stroke-linejoin="round"><path d="M0 150H680V166H0Z" fill="#e0a45c" stroke="#6d3f1e" stroke-width="2.6"/>${Array.from({ length: 17 }, (_, i) => `<path d="M${14 + i * 41} 166V196" stroke="#8a5228" stroke-width="8"/>`).join('')}<path d="M0 194H680V240H0Z" fill="#c98d4e"/><path d="M0 194H680M0 208H680M0 224H680" stroke="#94602c" stroke-width="2.2"/><path d="M90 194V208M250 194V208M430 194V208M590 194V208M170 208V224M330 208V224M510 208V224M60 224V240M240 224V240M400 224V240M570 224V240" stroke="#94602c" stroke-width="2"/></g>
<path d="M340 -4V210" stroke="#6d3f1e" stroke-width="19"/><path d="M340 -4V210" stroke="#b4703a" stroke-width="14"/><path d="M336 -4V210" stroke="#d99a5c" stroke-width="3"/>
<path d="M340 6L216 168M340 6L464 168" stroke="#7a5c3a" stroke-width="3"/><path d="M312 43H368M290 71H390M268 100H412M246 129H434" stroke="#7a5c3a" stroke-width="1.8" opacity=".75"/>
<path d="M232 64H448" stroke="#6d3f1e" stroke-width="9" stroke-linecap="round"/><path d="M240 67Q250 92 266 74Q276 98 294 76Q306 100 322 78Q340 102 358 78Q374 100 388 76Q404 98 414 74Q430 92 440 67Z" fill="#fff4dc" stroke="#b79a6a" stroke-width="2.4" stroke-linejoin="round"/><path d="M262 66V80M306 66V84M374 66V84M418 66V80" stroke="#e5533d" stroke-width="3.6" stroke-linecap="round"/>
${rope('M366 66Q392 128 396 184')}${[208, 202, 196, 190].map((y) => rope(`M366 ${y}a30 9 0 1 0 60 0a30 9 0 1 0 -60 0`)).join('')}${barrel(292, 212, 0.92)}`, `${cloud(150, 40, 1.1)}${cloud(540, 52, 1.2)}${gulls([[204, 84], [470, 34, 0.9]])}<path d="M0 134Q40 118 88 134Z" fill="#8fc678"/>`),
      who: { creature: moustachon, role: 'le capitaine morse' },
      story: [
        'Bienvenue à bord ! Je suis le capitaine Moustachon. Attention à la marche. Oh… et à la soupe.',
        'Notre trésor, c’était une chanson. Je l’avais cachée sur une île : une cachette parfaite ! Le lendemain, je suis revenu… et l’île était partie.',
        'Sans chanson, chacun tire sur la corde quand ça lui chante. Alors la voile reste en bas, et on tourne en rond depuis trois ans. J’en ai le tournis jusque dans les moustaches.',
      ],
      discover: {
        title: 'Le chant de travail',
        text: 'Une voile de grand bateau est très, très lourde. Alors on chante ! Le meneur lance une phrase tout seul : les autres se reposent. L’équipage répond, et tout le monde tire au même instant, sur les temps forts.',
        demos: [
          { label: 'Chacun pour soi', score: MESS },
          { label: 'Le meneur, tout seul', score: { pulse: 0.24, parts: [{ instrument: 'concertina', notes: join(...CALL), vel: 0.85 }, { instrument: 'pirateTambour', notes: steps(32, '--x---x-'), vel: 0.3 }] } },
          { label: 'L’équipage répond et tire', score: suite(0.24, [32, VERSE(0)]) },
          { label: 'Le couplet entier', score: suite(0.22, [32, VERSE(0)], [32, VERSE(1)]) },
        ],
        pads: { instrument: 'pirateChoeur', midis: [60, 62, 64, 67, 69, 72], text: 'Fais chanter l’équipage ! Essaie « Hisse et ho, Tourneboule » : Mi Sol La, Sol Ré Do.' },
        truthTitle: 'Et les vrais pirates ?',
        truth: 'Les vrais pirates étaient des voleurs, et ça n’avait rien de drôle. Ils forçaient même des musiciens à jouer pour eux ! Dans les règles attribuées à un équipage de 1720, les musiciens avaient tout de même un jour de repos par semaine. Les chants pour tirer sur les cordes, eux, datent surtout des grands voiliers de commerce, au XIXe siècle. Beaucoup viennent des chants des travailleurs noirs d’Amérique et des Antilles.',
        legendTitle: 'La carte et sa croix',
        legend: 'Une carte, une croix, un coffre dans le sable… Ça, ce sont surtout les romans qui l’ont inventé ! Les vrais pirates partageaient tout de suite ce qu’ils avaient pris : souvent du tissu, du cacao ou de la nourriture.',
      },
      challenge: {
        type: 'pirateVoile', skill: 'reading', start: 'On hisse les voiles ! Écoute qui chante…',
        hint: 'Quand la bulle du meneur s’allume, repose-toi. Quand celle de l’équipage s’allume, tire sur les cases pleines !',
        pulse: [0.5, 0.44, 0.38],
        rounds: [['biscuit', 'haut', 'trois'], ['trois', 'biscuit', 'tourneboule'], ['soupe', 'tourneboule', 'lunette']],
      },
      win: 'Regardez-moi ces voiles ! Le Tourneboule avance tout droit… enfin, presque. Et moi, je n’ai même pas renversé la soupe !',
      souvenir: { listen: 3, name: 'Un nœud de la grande corde', icon: ICON.corde, text: 'Seul, on ne soulève rien. Tous ensemble, sur le temps fort, la voile s’envole. C’est à ça que sert un chant de travail.' },
    },
    {
      id: 'plage', name: 'La plage aux bouteilles', learn: 'les notes qui sont des lettres', pos: [31, 38], ambience: 'piratePlage', color: COLORS.plage,
      scene: scene('#c9eefb', '#7fd0e6', '#5cbbd8', `<path d="M0 206Q120 168 300 176T680 168V240H0Z" fill="#ffe2a3"/><path d="M0 206Q120 168 300 176T680 168" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M0 226Q200 200 400 208T680 200V240H0Z" fill="#f7cf85"/>
<g stroke-linejoin="round"><path d="M340 222V150" stroke="#6d3f1e" stroke-width="11" stroke-linecap="round"/><path d="M340 222V150" stroke="#b4703a" stroke-width="7" stroke-linecap="round"/><path d="M304 150V110Q304 92 322 92H360Q378 92 378 110V150Z" fill="#e5533d" stroke="#8f2a1c" stroke-width="3"/><path d="M322 92Q340 92 340 110V150H304V110Q304 92 322 92Z" fill="#c93f2c" stroke="#8f2a1c" stroke-width="2.6"/><path d="M311 116H333" stroke="#5f1710" stroke-width="5" stroke-linecap="round"/><path d="M378 120V94H394V104H380" fill="${GOLD}" stroke="#a87400" stroke-width="2.4"/><rect x="349" y="106" width="20" height="26" rx="3" fill="#fff6de" stroke="#8f2a1c" stroke-width="1.6"/></g>${note(356, 125, INK, 0.72)}
${bottle(256, 208, 1.05, -14)}${bottle(420, 214, 1.1, 10, '#bfe0f2')}${bottle(300, 232, 0.8, 6, '#f2d59a')}${bottle(470, 192, 0.7, -20)}${palm(208, 196, 1.25)}<g fill="#fff6ea" stroke="#d0a86a" stroke-width="1.8" stroke-linejoin="round"><path d="M384 232q-9 -9 -2 -14q8 -4 14 3q3 9 -12 11Z"/><path d="M236 232l4 -8l4 8l-8 -5h8Z"/></g>`, `${cloud(300, 40, 1)}${cloud(500, 62, 1.1)}${gulls([[400, 60], [430, 44, 0.8]])}${put(ship(), 452, 132, 0.42)}`),
      who: { creature: gobelettre, role: 'le pélican facteur' },
      story: [
        'Courrier ! Je suis Gobelettre, facteur des sept mers. Je garde toutes les lettres dans mon bec. Hier, j’ai éternué… Voilà : il y en a partout sur la plage.',
        'Ces bouteilles sont bizarres : elles ne parlent pas, elles chantent. La, Si, Do, Ré, Mi, Fa, Sol… Sept notes, et pas un mot !',
        'Et pourtant, un facteur le sait : chaque note est aussi une lettre. Aide-moi à lire mon courrier, il y a peut-être des nouvelles de l’île !',
      ],
      discover: {
        title: 'Les notes sont des lettres',
        text: 'Dans beaucoup de pays, on n’appelle pas les notes Do Ré Mi, mais A B C ! La, c’est A ; Si, c’est B ; Do, c’est C ; puis Ré D, Mi E, Fa F et Sol G. C’est pour ça que tu vois un petit C à côté de Do. Alors une mélodie peut cacher un mot.',
        demos: [
          { label: 'L’alphabet : A B C D E F G', score: { pulse: 0.36, parts: [{ instrument: 'concertina', notes: tune('A3:2 B3:2 C4:2 D4:2 E4:2 F4:2 G4:4 | A3 B3 C4 D4 E4 F4 G4:4'), vel: 0.8 }, { instrument: 'pirateTambour', notes: join(rest(16), hits('X-x-X-x---')), vel: 0.4 }] } },
          { label: 'Le mot CAGE : Do La Sol Mi', score: wordSong('CAGE') },
          { label: 'Le mot BAGAGE', score: wordSong('BAGAGE') },
          { label: 'Le mot DÉGAGÉ', score: wordSong('DEGAGE') },
          { label: 'La signature de Bach', score: { pulse: 0.42, parts: [{ instrument: 'violon', notes: join(tune('Bb4:3 A4:3 C5:3 B4:5'), rest(2), tune('Bb4:2 A4:2 C5:2 B4:2 C5:8')), vel: 0.75 }], drone: [{ midis: [48, 55], from: 0, to: 32, vel: 0.5 }] } },
        ],
        pads: { instrument: 'concertina', midis: [57, 59, 60, 62, 64, 65, 67], text: 'De gauche à droite : A, B, C, D, E, F, G. Joue ABBA, puis BEC : Si Mi Do !' },
        truth: 'En Allemagne, Si bémol s’appelle B et Si s’appelle H : Jean-Sébastien Bach pouvait donc signer en quatre notes, B\u00a0A\u00a0C\u00a0H ! Et la plus vieille bouteille à message retrouvée a été jetée d’un voilier allemand le 12 juin 1886, pour étudier les courants. Une promeneuse l’a trouvée sur une plage d’Australie en 2018.',
        legendTitle: 'Le déboucheur de la reine',
        legend: 'On raconte que la reine Élisabeth Ire d’Angleterre avait nommé un « déboucheur officiel » des bouteilles trouvées en mer. C’est sans doute une invention : on trouve ce métier dans un roman de Victor Hugo. Dommage, il a l’air amusant !',
      },
      challenge: {
        type: 'pirateBouteille', skill: 'reading', start: 'Sept lettres, sept notes : au courrier !',
        rounds: [
          [{ way: 'lire', from: ['FEE', 'GAG'], names: true, strip: true }, { way: 'lire', from: ['CAFE', 'CAGE'], names: true, strip: true }, { way: 'ecrire', from: ['BEBE', 'DADA'], strip: true }, { way: 'ecrire', from: ['FACE', 'GAFFE'], strip: true }],
          [{ way: 'lire', from: ['CAGE', 'CAFE', 'FACE'], strip: true }, { way: 'lire', from: ['GAFFE', 'BAGAGE'] }, { way: 'ecrire', from: ['DADA', 'BEBE', 'CAFE'] }, { way: 'ecrire', from: ['DEGAGE', 'EFFACE'] }],
          [{ way: 'lire', from: ['GAG', 'DADA', 'BEBE'], ear: true }, { way: 'lire', from: ['EFFACE', 'DEGAGE'] }, { way: 'lire', from: ['CAGE', 'FEE'], ear: true }, { way: 'ecrire', from: ['FACADE', 'BAGAGE'] }],
        ],
      },
      win: 'Tout mon courrier est lu ! Et regarde la dernière carte postale : « L’île au trésor est passée par ici mardi. Elle allait vers les vagues. » Une île qui se promène ?',
      souvenir: { listen: 1, name: 'Une bouteille qui chante', icon: ICON.bouteille, text: 'La Si Do Ré Mi Fa Sol, ou A B C D E F G : ce sont les mêmes notes, avec deux noms.' },
    },
    {
      id: 'baie', name: 'La baie des Trois Vagues', learn: 'la levée, la petite note d’avant', pos: [45, 75], ambience: 'pirateBaie', color: COLORS.baie,
      scene: scene('#d3f1f4', '#7fd3dc', '#4fb4c8', `${curl(244, 176, 1.05, '#4fb4c8', '#2c8499')}${curl(452, 178, 0.95, '#4fb4c8', '#2c8499')}
<g stroke-linejoin="round" stroke-linecap="round"><path d="M316 204L324 84H356L364 204Z" fill="#fff8ea" stroke="#8a5c4a" stroke-width="2.8"/><path d="M319.6 150H360.4L362.6 178H317.4ZM322 116H358L359.4 134H320.8Z" fill="#e5533d"/><path d="M302 206Q340 190 378 206Q372 222 340 222T302 206Z" fill="#c8553d" stroke="#7f2f20" stroke-width="2.8"/><path d="M314 84H366" stroke="#6d3f1e" stroke-width="7"/><path d="M318 84V38M362 84V38" stroke="#6d3f1e" stroke-width="5"/><path d="M308 40Q340 14 372 40Z" fill="#2a6fb5" stroke="#1d3a63" stroke-width="2.8"/></g>${put(BELL, 340, 40, 0.82)}<path d="M294 44Q286 56 292 68M386 44Q394 56 388 68" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
${sea(214, '#2f95ae', { bottom: 240, len: 66, amp: 11, from: -10 })}${ripples([[232, 230, 1.3], [430, 228, 1.3], [330, 234, 1.1]])}`, `${cloud(188, 46, 1.2)}${cloud(500, 40, 1.1)}${gulls([[248, 70], [420, 62, 0.9]])}<path d="M40 134Q90 96 150 134ZM560 134Q620 104 680 134Z" fill="#9ed0a0"/>`),
      who: { creature: minute, role: 'le macareux mousse, toujours en avance' },
      story: [
        'Vous voilà ! Je vous attendais depuis hier. Je suis Minute, le mousse. Je sonne la cloche du bateau… toujours un tout petit peu trop tôt.',
        'Dans la baie, il faut sauter juste sur la vague. Et moi, hop ! je saute avant. Le capitaine soupire. La vague aussi.',
        'Mais la chanson perdue commençait exactement comme ça ! Quelqu’un arrivait avant tout le monde : « Le ca-pi… TAINE ! » Écoute bien les vagues.',
      ],
      discover: {
        title: 'La levée',
        text: 'Écoute les vagues : flouch… flouch… C’est le temps fort. Souvent, la mélodie se pose pile dessus. Mais parfois, une ou plusieurs petites notes arrivent avant, pour prendre de l’élan. On appelle ça la levée, comme le bras qu’on lève avant de lancer.',
        demos: [
          { label: 'Pile sur la vague', score: surf(SURF[0], 0) },
          { label: 'Une petite note avant', score: surf(SURF[0], 1) },
          { label: 'Trois petites notes avant', score: surf(SURF[0], 3) },
          { label: 'La chanson et ses levées', score: { pulse: 0.24, parts: [
            { instrument: 'sifflet', notes: join(...CALL, REFRAIN), vel: 0.8 },
            { instrument: 'pirateHoule', notes: Object.assign([4, 12, 20, 28, 32, 40, 48, 56].map((at) => ({ midi: 45, at, len: 7 })), { beats: 64 }), vel: 0.5 },
            { instrument: 'guimbarde', notes: join(rest(32), twang(32)), vel: 0.38 },
          ] } },
        ],
        pads: { instrument: 'sifflet', midis: [60, 62, 64, 65, 67, 69, 71, 72], text: 'Prends ton élan : Sol La Si… DO ! Puis essaie Do tout seul, sans élan.' },
        truthTitle: 'La cloche du bord',
        truth: 'Sur les grands voiliers, on mesurait le temps avec un sablier d’une demi-heure. Chaque fois qu’on le retournait, on sonnait la cloche : un coup, puis deux… jusqu’à huit, au bout de quatre heures. On les sonnait deux par deux, ding-ding, ding-ding, pour compter sans se tromper.',
        legend: 'Dans les vieux récits du Nord, les vagues sont neuf sœurs : les filles d’Ægir, le géant de la mer, et de Rán. Chacune a un nom, comme Kólga, la froide, ou Dúfa.',
      },
      challenge: {
        type: 'quiz', skill: 'listening', icon: `<svg viewBox="0 0 64 64" aria-hidden="true">${put(BELL, 32, 8, 1.02)}</svg>`, goal: 5,
        start: 'Écoute les vagues, et guette la mélodie.',
        ask: 'Flouch… flouch… Combien de petites notes la mélodie chante-t-elle avant la vague ?',
        hint: 'Tape dans tes mains sur chaque vague. Tout ce qui chante avant ton coup, c’est la levée !',
        choices: (level) => [{ id: '0', label: 'Aucune', sub: 'pile sur la vague', color: '#2f9fb8' }, { id: '1', label: 'Une', sub: 'une petite note avant', color: '#ff8f5c' },
          ...(level > 0 ? [{ id: '2', label: 'Deux', sub: 'deux petites notes avant', color: '#9d87ff' }] : []), { id: '3', label: 'Trois', sub: 'trois petites notes avant', color: '#e8604f' }],
        compare: (level) => ['Aucune', 'Une', ...(level > 0 ? ['Deux'] : []), 'Trois'].map((label) => ({ label, score: surf(SURF[0], ['Aucune', 'Une', 'Deux', 'Trois'].indexOf(label), { lead: 1 }) })),
        question(level) {
          const answer = oneOf(level ? ['0', '1', '2', '3'] : ['0', '1', '3']);
          return { answer, score: surf(oneOf(SURF), Number(answer), { instrument: oneOf(level ? ['sifflet', 'concertina', 'violon'] : ['sifflet', 'concertina']), pulse: [0.28, 0.25, 0.21][level] }), hint: 'Réécoute, et tape sur chaque vague : flouch ! As-tu entendu des notes juste avant ton coup ?' };
        },
      },
      win: 'Alors, je ne suis pas en avance : je suis une levée ! Je vais le dire au capitaine. Je le lui ai déjà dit, d’ailleurs. Hier.',
      souvenir: { listen: 2, name: 'La cloche du mousse', icon: ICON.cloche, text: 'La levée, ce sont les petites notes d’avant le temps fort. Elles prennent de l’élan, et la vague les attrape.' },
    },
    {
      id: 'ponton', name: 'Le ponton qui claque', learn: 'la hornpipe, égale ou balancée', pos: [59, 36], ambience: 'piratePonton', color: COLORS.ponton,
      scene: scene('#ffd9b0', '#f0a37f', '#c97a83', `<g stroke-linejoin="round" stroke-linecap="round"><path d="M150 190V236M260 190V238M372 190V238M484 190V238M560 190V236" stroke="#6d3f1e" stroke-width="12"/><path d="M96 172H600L640 214H56Z" fill="#c98d4e" stroke="#6d3f1e" stroke-width="3"/><path d="M162 172L140 214M228 172L214 214M294 172L288 214M362 172L362 214M428 172L436 214M494 172L510 214M560 172L582 214" stroke="#94602c" stroke-width="2.4"/><path d="M56 214H640V224H56Z" fill="#94602c" stroke="#6d3f1e" stroke-width="2.6"/>
<path d="M204 176V62M476 176V62" stroke="#6d3f1e" stroke-width="9"/><path d="M204 176V62M476 176V62" stroke="#b4703a" stroke-width="5"/><path d="M204 68Q340 116 476 68" fill="none" stroke="#7a4a1e" stroke-width="3"/></g>
${[[244, 80, '#e5533d'], [278, 88, '#ffd24a'], [312, 92, '#4a8fd6'], [348, 93, '#e5533d'], [384, 90, '#ffd24a'], [420, 82, '#4a8fd6'], [452, 73, '#e5533d']].map(([x, y, c], i) => (i === 3 ? sock(x - 6, y + 6, 1, 78) : `<path d="M${x - 11} ${y - 2}L${x + 11} ${y - 1}L${x} ${y + 21}Z" fill="${c}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-opacity=".45"/>`)).join('')}
<g fill="#ffe89a" stroke="#a86a1e" stroke-width="2.2"><rect x="195" y="48" width="18" height="24" rx="6"/><rect x="467" y="48" width="18" height="24" rx="6"/></g><circle cx="204" cy="60" r="24" fill="#ffe89a" opacity=".35"/><circle cx="476" cy="60" r="24" fill="#ffe89a" opacity=".35"/>
${barrel(300, 184, 0.86)}<g transform="translate(300 146) rotate(-8)" stroke-linejoin="round"><path d="M-20 -13L-8 -16L8 -16L20 -13L20 0L8 3H-8L-20 0Z" fill="#a8383a" stroke="#5f1d1f" stroke-width="2.2"/><path d="M-10 -15.4V2.6M-3 -16V3M4 -16V3M11 -15.4V2.4" stroke="#e98a80" stroke-width="2"/><path d="M-24 -14H-18V1H-24ZM18 -14H24V1H18Z" fill="#8a5228" stroke="#5f1d1f" stroke-width="2"/></g>
<g stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"><path d="M372 190L360 182M376 184L370 171M386 183L388 169M395 188L405 177"/></g>`, `<circle cx="348" cy="128" r="40" fill="#fff0b8"/>${cloud(150, 60, 1.1, '#ffeede')}${cloud(560, 44, 1.2, '#ffeede')}`),
      who: { creature: cabriole, role: 'la chèvre de bord' },
      story: [
        'Oh ! Du public ! Je suis Cabriole, la chèvre du bateau. Le matin, je donne du lait. Le soir, je donne des spectacles.',
        'Ce ponton est la meilleure piste de danse des sept mers : il claque ! Mais ma danse ne ressemble plus à rien. Mes pas sont tout plats, tout pareils. On dirait un fer à repasser.',
        'Il me faut du balancement : une note longue, une note courte, comme un bateau qui penche. Tu m’aides à retrouver la hornpipe ? Mes quatre chaussures sont lacées !',
      ],
      discover: {
        title: 'Notes égales, notes balancées',
        text: 'La hornpipe est la danse des marins. On la danse avec des chaussures qui claquent : le talon fait « toc », la pointe fait « tac ». Les notes vont par deux. On peut les jouer égales, ou bien balancées : une longue, une courte, comme la houle.',
        demos: [
          { label: 'Notes égales : ta ta ta ta', score: dance(even(JIGGING), FEET.even.repeat(3) + 'X-x-X---X---X---') },
          { label: 'Notes balancées : taaa-ta taaa-ta', score: dance(swung(JIGGING), FEET.swung.repeat(3) + FEET.end) },
          { label: 'Les trois coups de la fin', score: dance(swung(fill(JIGGING.filter((n) => n.at >= 24).map((n) => ({ ...n, at: n.at - 24 })), 8)), FEET.end) },
          { label: 'La danse du ponton', score: (() => { const s = dance(swung(join(JIGGING, JIGGING_B)), (FEET.swung.repeat(3) + FEET.end).repeat(2)); s.parts.push({ instrument: 'concertina', notes: join(rest(64), swung(shift(JIGGING_B, -12))), vel: 0.4 }); return { ...s, pulse: 0.12 }; })() },
        ],
        truth: 'Il existe des hornpipes égales et d’autres balancées. Le capitaine Cook faisait danser ses marins pour qu’ils restent en bonne santé. Il avait aussi une chèvre à bord, pour son lait : quand elle est rentrée avec lui en 1771, elle avait déjà fait deux fois le tour du monde !',
        legend: 'Les Grecs racontaient que Zeus bébé avait été nourri par une chèvre, Amalthée. Une de ses cornes est devenue la corne d’abondance, toujours pleine de fruits. On a comparé la chèvre de Cook à celle de Zeus, dans un petit poème !',
      },
      challenge: {
        type: 'rhythm', skill: 'reading', instrument: 'pirateSabot', guide: 'pirateTambour', icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round"><path d="M8 40V20Q8 16 13 16H24Q28 16 29 22Q31 30 43 32Q53 34 53 42V45H8Z" fill="#3b3f55" stroke="#1f2233" stroke-width="3"/><path d="M6 45H54V51H24V56H6Z" fill="#d99a5c" stroke="#1f2233" stroke-width="2.8"/><path d="M31 19Q23 7 19 15Q21 22 31 19Q41 8 45 15Q43 23 31 19Z" fill="#e5533d" stroke="#8f2a1c" stroke-width="2.4"/></g></svg>',
        labels: ['Talon', 'Pointe'], group: 4, bar: 16, pulse: [0.2, 0.17, 0.145],
        start: 'Talon, pointe ! On fait claquer le ponton.',
        hint: 'Dis-le en dansant : « taaa-ta, taaa-ta ». La petite note est tout près de la suivante, comme si elle la poussait.',
        playText: 'À toi ! Le ponton tourne, entre quand tu veux.',
        patterns: [
          [{ name: 'Au pas', hits: 'X---x---X---x---' }, { name: 'Pas égaux', hits: 'X-x-X-x-X---X---' }, { name: 'Pas balancés', hits: 'X--xX--xX---X---' }],
          [{ name: 'Pas égaux', hits: 'X-x-X-x-X-x-X---' }, { name: 'Pas balancés', hits: 'X--xX--xX--xX---' }, { name: 'Les trois coups', hits: 'X--xX---X---X---' }],
          [{ name: 'La houle', hits: 'X--xX--xX--xX--x' }, { name: 'Égal, puis balancé', hits: 'X-x-X-x-X--xX---' }, { name: 'Le grand final', hits: 'X--xX-x-X--xX-X-' }],
        ],
      },
      win: 'Toc, tac, toc-toc-toc ! Voilà une danse qui tangue ! Au fait, l’île que vous cherchez est passée ce matin. Elle battait la mesure avec la queue. Une île avec une queue… bizarre, non ?',
      souvenir: { listen: 1, name: 'Des chaussures qui claquent', icon: ICON.chaussures, text: 'Égales ou balancées : les mêmes notes, et pourtant ce n’est plus la même danse. À la fin, trois coups : toc, toc, toc !' },
    },
    {
      id: 'passe', name: 'La passe des Quatre Vents', learn: 'changer de cap sans changer d’air', pos: [75, 70], ambience: 'piratePasse', color: COLORS.passe,
      scene: scene('#d5dcf7', '#93b9e6', '#6796cf', `${rock(222, 176, 1.7, '#9aa3c4', '#646c93')}${rock(470, 178, 1.6, '#a9b1cf', '#646c93')}<g stroke-linejoin="round"><path d="M286 206L300 190H384L400 206L392 226H296Z" fill="#fbfeff" stroke="#9cc0dd" stroke-width="2.8"/><path d="M286 206H400" stroke="#cfe4f3" stroke-width="3"/><path d="M340 192V166" stroke="#6d3f1e" stroke-width="9" stroke-linecap="round"/><path d="M340 192V166" stroke="#b4703a" stroke-width="5" stroke-linecap="round"/></g>${put(ROSE, 340, 118, 1.3)}
<g fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" opacity=".9"><path d="M236 72Q262 60 274 74Q278 86 266 86M226 90H252"/><path d="M448 62Q422 50 410 64Q406 76 418 76M460 80H434"/><path d="M250 142Q268 134 276 144"/><path d="M430 138Q414 130 404 140"/></g>${sea(222, '#4f7fbd', { bottom: 240, len: 60, amp: 7, from: -14 })}${ripples([[226, 234, 1.2], [440, 234, 1.2]])}`, `${cloud(160, 34, 1.2)}${cloud(520, 30, 1.1)}`),
      who: { creature: nordine, role: 'le narval-boussole' },
      story: [
        'Stop ! Ici se croisent les quatre vents. Je suis Nordine, narval et boussole. Ma dent montre le nord. Enfin… elle montre surtout devant moi.',
        'Votre île ? Elle passe ici tous les jeudis, en chantant votre chanson. Mais jamais à la même hauteur ! Un jour elle part de Do, un jour de Fa, un jour de Sol.',
        'Beaucoup de bateaux l’ont ratée : ils croyaient que c’était une autre chanson. Pour la suivre, il faut changer de cap sans changer d’air. Tu sais faire ça ?',
      ],
      discover: {
        title: 'Changer de cap : la transposition',
        text: 'Une chanson peut partir de n’importe quelle note. Si on garde les mêmes pas entre les notes, tout le dessin glisse vers le haut ou vers le bas, et on la reconnaît tout de suite. En musique, on dit qu’on la transpose.',
        demos: [
          { label: 'Le refrain, cap sur Do', score: heading(0, 'sifflet') },
          { label: 'Le même, cap sur Fa', score: heading(5, 'sifflet') },
          { label: 'Le même, cap sur Sol', score: heading(-5, 'concertina') },
          { label: 'De cap en cap', score: suite(0.23, [16, heading(0, 'concertina').parts.map((p) => ({ ...p, notes: p.instrument === 'concertina' ? HALF : p.notes.filter((n) => n.at < 16) }))], ...[2, 4].map((d) => [16, [{ instrument: 'concertina', notes: shift(HALF, d), vel: 0.8 }, { instrument: 'pirateTambour', notes: steps(16), vel: 0.45 }, { instrument: 'guimbarde', notes: twang(16, 48 + d), vel: 0.42 }]]), [16, [{ instrument: 'pirateChoeur', notes: shift(fill(REFRAIN.filter((n) => n.at >= 16).map((n) => ({ ...n, at: n.at - 16 })), 16), 5), vel: 0.6 }, { instrument: 'violon', notes: shift(fill(REFRAIN.filter((n) => n.at >= 16).map((n) => ({ ...n, at: n.at - 16 })), 16), 5), vel: 0.5 }, { instrument: 'pirateTambour', notes: steps(16), vel: 0.5 }]]) },
        ],
        pads: { instrument: 'sifflet', midis: [60, 62, 64, 65, 67, 69, 71, 72], text: 'Joue Do Ré Mi. Maintenant, pars de Fa : Fa Sol La. Puis de Sol : Sol La Si. Le même petit air, trois caps !' },
        truth: 'La « corne » du narval est une dent ! Elle pousse en tournant et peut approcher trois mètres. En vrai, elle sort de sa lèvre, plus bas que sur notre dessin. Et sur les vieilles boussoles, la rose des vents avait 32 pointes : les apprentis marins devaient les réciter dans l’ordre.',
        legend: 'Au Moyen Âge, des marchands vendaient des dents de narval en disant : « Voici une corne de licorne ! » Des rois et des reines les gardaient comme des trésors. Les narvals, eux, n’étaient pas au courant.',
      },
      challenge: {
        type: 'quiz', skill: 'intervals', icon: `<svg viewBox="-44 -44 88 88" aria-hidden="true">${ROSE}</svg>`, goal: 5,
        start: 'Le sifflet donne l’air, la concertina lui répond.',
        ask: 'Le sifflet joue un air, puis la concertina répond. Est-ce le même air ?',
        hint: 'Fredonne l’air du sifflet, puis celui de la concertina. Si ta voix fait les mêmes montées et les mêmes descentes, c’est le même air.',
        choices: () => [{ id: 'haut', label: 'Même air', sub: 'parti plus haut', emoji: '⬆️', color: '#ff8f5c' }, { id: 'bas', label: 'Même air', sub: 'parti plus bas', emoji: '⬇️', color: '#4a8fd6' }, { id: 'autre', label: 'Un autre air', sub: 'le dessin a changé', emoji: '❓', color: '#9d87ff' }],
        question(level) {
          const answer = oneOf(['haut', 'bas', 'autre']);
          return { answer, score: course(answer, level), hint: answer === 'autre' ? 'Écoute bien la fin : est-ce qu’elle va du même côté que celle du sifflet ?' : 'Le dessin est le même ! Écoute seulement la première note de chacun : laquelle est la plus haute ?' };
        },
      },
      win: 'Bravo, matelot ! Tu ne perdras plus jamais une chanson, même si elle déménage. Et maintenant, chut… Écoutez, droit devant : une île qui chante, et qui respire.',
      souvenir: { listen: 3, name: 'La rose des vents', icon: ICON.rose, text: 'Pars de Do, de Fa ou de Sol : si tu gardes les mêmes pas, c’est toujours la même chanson.' },
    },
    {
      id: 'ile', name: 'L’île qui se promène', learn: 'la chanson à couplets et refrain', pos: [90, 38], ambience: 'pirateIle', color: COLORS.ile,
      scene: scene('#bfeaf7', '#6cc6de', '#3f9fc6', `<g stroke-linejoin="round"><path d="M150 220Q176 160 300 154T520 176Q548 196 552 226Z" fill="#4585c4" stroke="#234b75" stroke-width="3"/><path d="M186 190Q230 150 340 150T500 184Q486 196 470 186T432 188T392 186T350 188T306 186T264 190T224 188T186 190Z" fill="#ffe2a3" stroke="#c49a4a" stroke-width="2.4"/></g>${palm(232, 178, 1.12)}${palm(470, 176, 0.86, -1)}
<path d="M340 116L326 60M340 116L354 58M340 116L304 78M340 116L378 76" stroke="#fff6c8" stroke-width="9" stroke-linecap="round" opacity=".8"/>${put(CHEST, 340, 178, 0.92)}${put(SOCK_SONG, 322, 84, 0.68, 8)}${note(296, 84, '#2a6fb5', 1)}${note(394, 82, '#2a6fb5', 1)}${note(384, 52, '#e5533d', 0.9)}
${sea(212, '#2f86ad', { bottom: 240, len: 62, amp: 8, from: -14 })}${ripples([[230, 230, 1.2], [420, 230, 1.2], [320, 236, 1]])}`, `${cloud(210, 40, 1.1)}${cloud(470, 34, 1.2)}${put(ship(), 440, 134, 0.46)}${put(FLUKE, 180, 134, 0.8)}`),
      who: { creature: ilette, role: 'la baleine, ou bien l’île' },
      story: [
        'Hihi ! Ça chatouille ! Qui marche sur mon dos ? Ah, c’est vous. Je suis Îlette. Non, pas une île : une baleine. On me le demande tout le temps.',
        'Un soir, un morse a posé un coffre sur ma tête. Je n’ai pas osé bouger… puis j’ai eu faim. Depuis, je promène son trésor et je chante ce qu’il y a dedans.',
        'Il est à vous ! Mais une chanson de marins, ça se partage : il en faut une toute neuve, avec des couplets pour le meneur, et un refrain que tout le monde connaît.',
      ],
      discover: {
        title: 'Le couplet et le refrain',
        text: 'Une chanson est un voyage avec un port. Le couplet raconte une histoire : il change à chaque fois, et le meneur commence tout seul. Le refrain, lui, revient toujours pareil. Alors même ceux qui dormaient peuvent le chanter à tue-tête !',
        demos: [
          { label: 'Le couplet : un seul, puis tous', score: suite(0.22, [32, VERSE(0)]) },
          { label: 'Le refrain : tout l’équipage', score: suite(0.23, [32, CHORUS]) },
          { label: 'La chanson du Tourneboule', score: suite(0.21, [32, VERSE(0)], [32, CHORUS], [32, VERSE(1)], [32, [...CHORUS, { instrument: 'pirateCloche', notes: Object.assign([{ midi: 72, at: 0, len: 4 }, { midi: 72, at: 30, len: 4 }], { beats: 32 }), vel: 0.5 }]]) },
          { label: 'La même, de loin, sous l’eau', score: { pulse: 0.5, parts: [{ instrument: 'pirateChoeur', notes: swell(shift(HALF, -12), 0.9, 0.5), vel: 0.6 }], drone: [{ midis: [36, 43], from: 0, to: 18, vel: 0.6 }], echo: 1.5 } },
        ],
        truth: 'Les baleines à bosse mâles chantent vraiment ! Leur chanson a des morceaux qui se répètent, toujours dans le même ordre. Dans une même région, presque tous chantent la même, et elle change un peu chaque année, parce qu’ils se copient les uns les autres.',
        legend: 'On raconte que le moine irlandais Brendan et ses compagnons s’étaient arrêtés sur une petite île toute nue. Tout à coup, l’île a bougé : c’était le dos d’une baleine ! Pendant des siècles, on a dessiné une « île de saint Brendan » sur les cartes. Personne ne l’a jamais retrouvée.',
      },
      challenge: COMPOSE,
      win: 'Quelle chanson ! J’en ai des frissons jusqu’au bout de la queue. Et dans le coffre, il y avait aussi… l’autre chaussette du capitaine ! Trois ans qu’il avait froid à une nageoire.',
      souvenir: { listen: 2, name: 'L’autre chaussette', icon: ICON.chaussette, text: 'La chanson était tricotée dessus, pour ne plus jamais la perdre. Un couplet qui change, un refrain qui revient : le trésor est à toi.' },
    },
  ],
};
