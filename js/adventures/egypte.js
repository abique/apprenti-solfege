// Aventure « Les mystères du Nil » : une nuit d'Égypte ancienne où le soleil refuse de se lever.
// Personnages, dessins et mélodies sont inventés pour l'appli. Aucune partition de l'époque des pharaons ne nous est
// parvenue : la gamme « mystérieuse » est une couleur d'aujourd'hui, et l'aventure le dit clairement.
import { tune, modeTune, hits, join, loop, swell } from './score.js';

// ---------- Petits dessins ----------
const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0Q2 -30 -3 -62H4Q9 -30 6 0Z" fill="#a9754a" stroke="#84572f" stroke-width="1.5"/><path d="M-3 -12H6M-1 -26H7M-1 -40H6" stroke="#84572f" stroke-width="1.6"/><g fill="none" stroke="#4d9a5c" stroke-width="6.5" stroke-linecap="round"><path d="M0 -62Q-24 -78 -40 -54"/><path d="M0 -62Q-20 -92 -36 -84"/><path d="M0 -62Q0 -92 12 -98"/><path d="M0 -62Q24 -90 38 -78"/><path d="M0 -62Q26 -74 42 -50"/></g><g fill="#c8703c"><circle cx="-5" cy="-57" r="4"/><circle cx="6" cy="-56" r="4"/><circle cx="1" cy="-52" r="4"/></g></g>`;
const reeds = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke-linecap="round"><path d="M-16 0Q-18 -28 -24 -44M-6 0Q-6 -34 -8 -60M4 0Q6 -30 8 -52M14 0Q18 -24 26 -38" stroke="#4f9660" stroke-width="3.4"/><g stroke="#86bf6b" stroke-width="3"><path d="M-24 -44l-9 -7M-24 -44l-3 -12M-24 -44l7 -9"/><path d="M-8 -60l-9 -8M-8 -60v-13M-8 -60l8 -9"/><path d="M8 -52l-7 -9M8 -52l2 -13M8 -52l9 -8"/><path d="M26 -38l-3 -11M26 -38l5 -10M26 -38l11 -5"/></g></g>`;
const pyramid = (x, y, w, hh, lit = '#efc77a', shade = '#cf9850') => `<g><path d="M${x - w / 2} ${y}L${x} ${y - hh}L${x + w / 2} ${y}Z" fill="${lit}"/><path d="M${x} ${y - hh}L${x + w / 2} ${y}H${x + w * 0.14}Z" fill="${shade}"/><path d="M${x - w * 0.36} ${y - hh * 0.28}H${x + w * 0.09}M${x - w * 0.23} ${y - hh * 0.54}H${x + w * 0.05}M${x - w * 0.115} ${y - hh * 0.77}H${x + w * 0.025}" stroke="#b98042" stroke-width="1.6" opacity=".45"/></g>`;
const column = (x, y, hh = 70) => `<path d="M${x - 7} ${y}V${y - hh}H${x + 7}V${y}Z" fill="#f3dba8" stroke="#b98a4c" stroke-width="1.6"/><path d="M${x - 13} ${y - hh - 9}Q${x} ${y - hh + 8} ${x + 13} ${y - hh - 9}Z" fill="#7dbb8f" stroke="#4c8a63" stroke-width="1.6"/><path d="M${x - 7} ${y - hh * 0.3}H${x + 7}M${x - 7} ${y - hh * 0.62}H${x + 7}" stroke="#5a95c9" stroke-width="3"/>`;
const temple = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[-54, -18, 18, 54].map((c) => column(c, 0, 58)).join('')}<path d="M-76 -86H76L70 -67H-70Z" fill="#f0d090" stroke="#b98a4c" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-77" r="6.5" fill="#e8824a"/><path d="M-8 -77Q-22 -84 -36 -78Q-22 -74 -8 -74M8 -77Q22 -84 36 -78Q22 -74 8 -74" fill="#5a95c9"/><path d="M-80 0H80V7H-80Z" fill="#d9b06a"/></g>`;
const tomb = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 0L-32 -44H32L46 0Z" fill="#d3a05c" stroke="#a87436" stroke-width="2" stroke-linejoin="round"/><path d="M-40 -18H-15M15 -18H40M-36 -32H36" stroke="#b98042" stroke-width="1.8"/><path d="M-13 0V-26H13V0Z" fill="#4a3558"/><path d="M-18 -31H18V-25H-18Z" fill="#f0d090" stroke="#a87436" stroke-width="1.4"/></g>`;
const sun = (x, y, r, rays = false) => `<g>${rays ? `<g stroke="#ffcf5a" stroke-width="${r * 0.18}" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const a = (Math.PI / 6) * i; const p = (k) => `${(x + Math.cos(a) * r * k).toFixed(1)} ${(y + Math.sin(a) * r * k).toFixed(1)}`; return `<path d="M${p(1.28)}L${p(1.6)}"/>`; }).join('')}</g>` : ''}<circle cx="${x}" cy="${y}" r="${r}" fill="#ffb84a" stroke="#e08a24" stroke-width="${Math.max(1.4, r * 0.09)}"/><path d="M${x - r * 0.42} ${y - r * 0.05}q${r * 0.16} ${r * 0.18} ${r * 0.32} 0M${x + r * 0.1} ${y - r * 0.05}q${r * 0.16} ${r * 0.18} ${r * 0.32} 0M${x - r * 0.18} ${y + r * 0.32}q${r * 0.18} ${r * 0.16} ${r * 0.36} 0" fill="none" stroke="#a2561a" stroke-width="${Math.max(1, r * 0.09)}" stroke-linecap="round"/></g>`;
const boat = (x, y, s = 1, passenger = '') => `<g transform="translate(${x} ${y}) scale(${s})">${passenger}<path d="M-84 -34Q-78 -8 -48 2H48Q78 -8 84 -34L76 -42Q64 -18 40 -16H-40Q-64 -18 -76 -42Z" fill="#a5672c" stroke="#754315" stroke-width="2" stroke-linejoin="round"/><path d="M-66 -12H66" stroke="#f0c14b" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/><path d="M-84 -34q-9 -8 -2 -15M84 -34q9 -8 2 -15" fill="none" stroke="#4d9a5c" stroke-width="5" stroke-linecap="round"/></g>`;
const jar = (x, y, s = 1, c = '#c8703c') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 -34H7L6 -28Q18 -18 11 0H-11Q-18 -18 -6 -28Z" fill="${c}" stroke="#7d4424" stroke-width="1.8" stroke-linejoin="round"/><path d="M-13 -14H13" stroke="#f3dba8" stroke-width="3"/></g>`;
const stars = (pts, c = '#fff6cf') => pts.map(([x, y, r = 1.8]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const ripples = (pts) => `<path d="${pts.map(([x, y]) => `M${x} ${y}q6 -6 12 0t12 0`).join('')}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`;
const NIGHT_STARS = [[50, 40], [126, 74, 1.4], [196, 34], [262, 62, 1.4], [338, 28, 2], [410, 58, 1.4], [476, 30], [548, 70, 1.4], [612, 34, 2]];
const scene = (sky, far, near, props, extra = stars(NIGHT_STARS)) => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="${sky}"/>${extra}<path d="M0 142Q120 96 250 132T470 118T680 130V240H0Z" fill="${far}"/><path d="M0 184Q170 150 350 182T680 172V240H0Z" fill="${near}"/>${props}</svg>`;
/** Une salle en pierre, avec sa frise peinte. */
const room = (wall, floor, props) => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="${wall}"/><path d="M0 38H680M0 76H680M0 114H680M0 152H680M60 0V38M220 0V38M380 0V38M540 0V38M140 38V76M300 38V76M460 38V76M620 38V76M60 76V114M220 76V114M380 76V114M540 76V114M140 114V152M300 114V152M460 114V152M620 114V152" stroke="#000" stroke-width="2" opacity=".07"/><rect y="186" width="680" height="54" fill="${floor}"/><path d="M0 178H680V188H0Z" fill="#5a95c9"/><path d="M0 183H680" stroke="#ffd98a" stroke-width="4" stroke-dasharray="10 10"/>${props}</svg>`;

// ---------- Les signes du code de Plumo (inspirés de vrais hiéroglyphes ; les animaux regardent à gauche) ----------
const INK = '#6b3f1c';
const sign = (inner) => `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`;
const SIGNS = [
  { id: 'oiseau', name: 'L’oiseau', animal: true, midi: 60, svg: sign(`<path d="M12 13Q13 7 19 7Q25 8 24 15Q25 19 33 23Q41 27 44 35Q34 36 27 35Q15 34 14 23Q15 18 12 17L4 16Z" fill="${INK}"/><circle cx="17.5" cy="12.5" r="1.8" fill="#fff3d6"/><path d="M22 34V43H16M29 35V43H23" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`) },
  { id: 'eau', name: 'L’eau', midi: 64, svg: sign(`<path d="M4 19l5 -6l5 6l5 -6l5 6l5 -6l5 6l5 -6l5 6M4 33l5 -6l5 6l5 -6l5 6l5 -6l5 6l5 -6l5 6" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`) },
  { id: 'soleil', name: 'Le soleil', midi: 67, svg: sign(`<circle cx="24" cy="24" r="15.5" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="24" cy="24" r="4.5" fill="${INK}"/>`) },
  { id: 'serpent', name: 'Le serpent', animal: true, midi: 69, svg: sign(`<path d="M11 20Q17 15 19 23Q21 34 28 31Q34 27 37 33Q39 38 45 35" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round"/><path d="M4 23L0 25M4 23L1 21" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/><path d="M8 20Q2 24 9 25Q17 25 19 20Q15 12 8 20Z" fill="${INK}"/><path d="M11 16L7 8M15 15L16 7" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><circle cx="11.5" cy="19.5" r="1.5" fill="#fff3d6"/>`) },
  { id: 'roseau', name: 'Le roseau', midi: 62, svg: sign(`<path d="M25 44V26" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M25 30Q12 22 20 4Q34 12 31 28Q29 31 25 30Z" fill="${INK}"/><path d="M24 26Q21 18 22 11" fill="none" stroke="#fff3d6" stroke-width="1.8" stroke-linecap="round"/>`) },
];
const signRow = (x, y, k, ids) => `<g transform="translate(${x} ${y}) scale(${k})" opacity=".55">${ids.map((id, i) => `<g transform="translate(${i * 52} 0)">${SIGNS.find((s) => s.id === id).svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`).join('')}</g>`;

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
const potamou = {
  name: 'Potamou', body: '#9db7d8', ears: 'round', inner: '#f3c3d0',
  front: '<ellipse cx="60" cy="90" rx="30" ry="15.5" fill="#bcd0e8" stroke="#5f7ea8" stroke-width="2"/><ellipse cx="50" cy="83" rx="2.8" ry="3.6" fill="#5f7ea8"/><ellipse cx="70" cy="83" rx="2.8" ry="3.6" fill="#5f7ea8"/><path d="M42 93Q60 103 78 93" fill="none" stroke="#3b3355" stroke-width="2.4" stroke-linecap="round"/><path d="M50 97.5V103Q53 105 56 103V98.5M64 98.5V103Q67 105 70 103V97.5" fill="#fff" stroke="#5f7ea8" stroke-width="1.3" stroke-linejoin="round"/><g transform="translate(60 33)" stroke="#d9709c" stroke-width="1.4" stroke-linejoin="round"><path d="M0 0Q-20 -2 -21 -14Q-8 -14 0 0ZM0 0Q20 -2 21 -14Q8 -14 0 0Z" fill="#ffc2da"/><path d="M0 0Q-13 -9 -9 -21Q0 -15 0 0ZM0 0Q13 -9 9 -21Q0 -15 0 0Z" fill="#ffd9e8"/><path d="M0 0Q-7 -12 0 -24Q7 -12 0 0Z" fill="#fff0f6"/></g>',
};
const zoko = {
  name: 'Zoko', body: '#b3a79f', ears: 'bunny', inner: '#f0d5cc',
  extra: '<path d="M20 92Q60 114 100 92" fill="none" stroke="#a8382f" stroke-width="9" stroke-linecap="round"/><path d="M20 92Q60 114 100 92" fill="none" stroke="#e8604f" stroke-width="6" stroke-linecap="round"/>',
  front: '<path d="M46 38Q42 22 54 24Q54 12 63 19Q73 17 74 38Q60 46 46 38Z" fill="#6f625b" stroke="#564b45" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="60" cy="87" rx="22" ry="13" fill="#f1e8e0" stroke="#8a7d75" stroke-width="2"/><ellipse cx="53" cy="82" rx="2.3" ry="3.2" fill="#6f625b"/><ellipse cx="67" cy="82" rx="2.3" ry="3.2" fill="#6f625b"/><path d="M50 90Q60 97 70 90" fill="none" stroke="#3b3355" stroke-width="2.3" stroke-linecap="round"/><circle cx="60" cy="108" r="6.5" fill="#ffcf3f" stroke="#a87400" stroke-width="1.8"/><path d="M60 108V113" stroke="#a87400" stroke-width="1.8" stroke-linecap="round"/>',
};
const kefi = {
  name: 'Kéfi', body: '#4fbfab',
  back: '<g fill="none" stroke="#1f6f64" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 62L4 54L2 44M18 80L-1 80L-3 90M24 98L8 106M98 62L116 54L118 44M102 80L121 80L123 90M96 98L112 106"/></g><path d="M46 34Q40 20 28 18M74 34Q80 20 92 18" fill="none" stroke="#1f6f64" stroke-width="3.4" stroke-linecap="round"/><circle cx="27" cy="17" r="5" fill="#1f6f64"/><circle cx="93" cy="17" r="5" fill="#1f6f64"/>',
  extra: '<path d="M18 88Q38 96 60 95Q82 96 102 88Q98 107 60 108Q22 107 18 88Z" fill="#2f9484"/><path d="M60 95V108" stroke="#1f6f64" stroke-width="2.4"/><path d="M27 97Q36 102 48 102M93 97Q84 102 72 102" fill="none" stroke="#8fe0d0" stroke-width="2.4" stroke-linecap="round"/>',
  front: '<circle cx="60" cy="21" r="13" fill="#ffc64a" stroke="#d98a1c" stroke-width="2"/><path d="M53 17Q56 12 61 12" fill="none" stroke="#fff1bf" stroke-width="3" stroke-linecap="round"/>',
};
const plumo = {
  name: 'Plumo', body: '#fbf6ea',
  back: '<path d="M88 88Q118 88 122 110Q102 112 84 102Z" fill="#4a4458" stroke="#332e42" stroke-width="1.8" stroke-linejoin="round"/><path d="M96 97Q108 99 114 106" fill="none" stroke="#7d7691" stroke-width="1.8" stroke-linecap="round"/>',
  extra: '<path d="M17 66C20 44 36 31 60 31C84 31 100 44 103 66Q82 54 60 54Q38 54 17 66Z" fill="#4a4458"/>',
  front: '<path d="M49 77Q60 70 71 77Q71 100 45 116Q52 98 49 77Z" fill="#4a4458" stroke="#332e42" stroke-width="1.8" stroke-linejoin="round"/><path d="M57 80Q59 92 54 102" fill="none" stroke="#7d7691" stroke-width="2" stroke-linecap="round"/><path d="M92 50L108 16" stroke="#c98a3a" stroke-width="4.5" stroke-linecap="round"/><path d="M92 50L94.5 44.5" stroke="#3b3355" stroke-width="4.5" stroke-linecap="round"/><path d="M108 16Q118 6 113 -4Q102 2 108 16Z" fill="#7dbb8f" stroke="#4c8a63" stroke-width="1.5"/>',
};
const bandelette = {
  name: 'Bandelette', body: '#f6eedc',
  back: '<path d="M96 60Q116 60 112 44T122 24" fill="none" stroke="#b8a37a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M96 60Q116 60 112 44T122 24" fill="none" stroke="#f6eedc" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>',
  extra: '<g fill="none" stroke="#c9b58c" stroke-width="2.2" stroke-linecap="round"><path d="M35 39Q62 50 88 41M25 49Q58 40 97 52M19 60Q44 52 60 55T101 59M17 90Q50 100 103 88M22 99Q60 92 98 98M48 31Q66 38 76 33"/></g>',
  front: '<g stroke="#2b7f8f" stroke-width="1.6" stroke-linejoin="round"><path d="M60 100Q46 92 45 103Q46 113 60 105Q74 113 75 103Q74 92 60 100Z" fill="#5cc3d3"/><circle cx="60" cy="102.5" r="4.2" fill="#ffcf3f" stroke="#a87400"/></g>',
};
const nefi = {
  name: 'Néfi', body: '#e9b384', ears: 'cat', inner: '#ffd9c2', whiskers: true, wears: 'nemes',
  extra: '<g fill="none" stroke-linecap="round"><path d="M19 90Q60 112 101 90" stroke="#2f7fc0" stroke-width="7"/><path d="M22 97Q60 117 98 97" stroke="#ffcf3f" stroke-width="5"/><path d="M19 90Q60 112 101 90" stroke="#e8604f" stroke-width="4" stroke-dasharray="1 8"/></g>',
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const ICON = {
  harpe: icon('<path d="M10 40Q8 58 26 57Q44 56 45 46Q46 26 56 6" fill="none" stroke="#a5672c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 42Q8 60 26 59Q42 58 46 47Q28 38 8 42Z" fill="#d18e45" stroke="#754315" stroke-width="2" stroke-linejoin="round"/><path d="M15 43L53 12M22 43L51 19M29 44L49 27M36 45L47 35" stroke="#fff" stroke-width="3"/><path d="M15 43L53 12M22 43L51 19M29 44L49 27M36 45L47 35" stroke="#e39a2e" stroke-width="1.8"/><circle cx="56" cy="6" r="4" fill="#5a95c9" stroke="#2f5f8f" stroke-width="1.5"/>'),
  sistre: icon('<path d="M18 40V22Q18 4 32 4T46 22V40" fill="none" stroke="#a87400" stroke-width="6.5" stroke-linejoin="round"/><path d="M18 40V22Q18 4 32 4T46 22V40" fill="none" stroke="#ffcf3f" stroke-width="3.5" stroke-linejoin="round"/><path d="M8 13Q8 17 12 17H52Q56 17 56 13M8 22Q8 26 12 26H52Q56 26 56 22M8 31Q8 35 12 35H52Q56 35 56 31" fill="none" stroke="#7b8598" stroke-width="2.4" stroke-linecap="round"/><g fill="#fff" stroke="#7b8598" stroke-width="1.5"><ellipse cx="27" cy="17" rx="2" ry="4"/><ellipse cx="38" cy="17" rx="2" ry="4"/><ellipse cx="25" cy="26" rx="2" ry="4"/><ellipse cx="33" cy="26" rx="2" ry="4"/><ellipse cx="30" cy="35" rx="2" ry="4"/><ellipse cx="39" cy="35" rx="2" ry="4"/></g><path d="M15 40H49L43 46H21Z" fill="#5a95c9" stroke="#2f5f8f" stroke-width="1.6" stroke-linejoin="round"/><path d="M28 46H36V60Q32 63 28 60Z" fill="#5a95c9" stroke="#2f5f8f" stroke-width="1.6"/>'),
  luth: icon('<g transform="rotate(38 32 32)"><path d="M29 -6H35V34H29Z" fill="#a5672c" stroke="#754315" stroke-width="1.6"/><ellipse cx="32" cy="46" rx="12" ry="16" fill="#e8b878" stroke="#a5672c" stroke-width="2.2"/><path d="M30.5 -4V52M33.5 -4V52" stroke="#fff6e0" stroke-width="1.2"/><path d="M27 54H37" stroke="#754315" stroke-width="2.6" stroke-linecap="round"/><g fill="#a5672c"><circle cx="26" cy="42" r="1.8"/><circle cx="38" cy="42" r="1.8"/><circle cx="26" cy="49" r="1.8"/><circle cx="38" cy="49" r="1.8"/></g><path d="M29 6H35M29 14H35M29 21H35" stroke="#ffcf3f" stroke-width="1.8"/></g>'),
  tablette: icon(`<path d="M8 8Q32 3 56 8V56Q32 61 8 56Z" fill="#f0d090" stroke="#a87436" stroke-width="2.4" stroke-linejoin="round"/><g transform="translate(10 9) scale(.46)">${SIGNS[0].svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(32 9) scale(.46)">${SIGNS[2].svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(10 32) scale(.46)">${SIGNS[1].svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(32 32) scale(.46)">${SIGNS[3].svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`),
  trompette: icon('<path d="M10 54L42 22" stroke="#7b8598" stroke-width="7" stroke-linecap="round"/><path d="M10 54L42 22" stroke="#e3e8ef" stroke-width="3.8" stroke-linecap="round"/><path d="M38 20Q46 14 46 3L61 18Q50 18 44 26Z" fill="#e3e8ef" stroke="#7b8598" stroke-width="2.2" stroke-linejoin="round"/><path d="M46 3Q56 6 61 18" fill="none" stroke="#ffcf3f" stroke-width="3.4" stroke-linecap="round"/><circle cx="9" cy="55" r="4" fill="#ffcf3f" stroke="#a87400" stroke-width="1.6"/><path d="M20 38L26 44M28 30L34 36" stroke="#ffcf3f" stroke-width="3"/>'),
  nemes: icon('<path d="M10 30Q12 6 32 6T54 30L60 56H45L43 32Q32 24 21 32L19 56H4Z" fill="#ffcf3f" stroke="#a87400" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 12Q14 20 13 30M27 8Q22 16 20 27M37 8Q42 16 44 27M44 12Q50 20 51 30M9 38H20M7.5 45H19.5M6 52H19M44 38H55M44.5 45H56.5M45 52H58" fill="none" stroke="#2f7fc0" stroke-width="3" stroke-linecap="round"/><path d="M20 31Q32 22 44 31" fill="none" stroke="#a87400" stroke-width="5" stroke-linecap="round"/><path d="M20 31Q32 22 44 31" fill="none" stroke="#ffe28a" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="24" r="4" fill="#e8604f" stroke="#a87400" stroke-width="1.5"/>'),
};

// ---------- Musique (mélodies composées pour l'appli) ----------
const DO = 60;
const myst = (text) => modeTune('mystere', DO, text);
const DRONE = [48, 55]; // Do et Sol graves
const NILE_ARP = tune('C3 G3 C4 E4 G4 E4 C4 G3 | F3 C4 F4 A4 C5 A4 F4 C4 | G3 D4 G4 B4 D5 B4 G4 D4 | C3 G3 C4 E4 G4:2 C5:2');
const NILE_AIR = tune('E4:4 G4:4 | A4:3 C5 A4:4 | B4:3 A4 G4:4 | C5:8');
const CARAVAN = myst('5:2 6 5 4 3 4:2 | 5:2 4 3 2:2 3:2 | 4 5 6 5 4 3 2:2 | 3:2 2 1 1:4');
const RIDDLE = myst('1:2 2 3 4:2 3:2 | 5:2 6 5 4 3 4:2 | 7:2 6 5 6 5 4 3 | 2 3 2 0 1:4');
const LULLABY = tune('E4:2 G4:2 A4:4 | G4:2 E4:2 D4:4 | E4:2 G4:2 A4:2 C5:2 | G4:8');
const MALFOUF = hits('X--x--x-');
const MAQSOUM = hits('Xx-xX-x-');

const oneOf = (a) => a[Math.floor(Math.random() * a.length)];
const COLORS = { harpe: '#3f9fd8', sistre: '#e0892e', luth: '#8a6be0', signes: '#c07a36', trompette: '#3fa79b', nemes: '#d99a00' };

/** Un arpège : les notes d'un accord, une par une. */
const CHORDS = [[60, 64, 67, 72], [65, 69, 72, 77], [55, 59, 62, 67], [57, 60, 64, 69], [62, 65, 69, 74]];
const PATHS = { monte: [0, 1, 2, 3], descend: [3, 2, 1, 0], colline: [0, 1, 2, 3, 2, 1, 0], vallee: [3, 2, 1, 0, 1, 2, 3] };
const arpeggio = (chord, path, len = 1) => Object.assign(PATHS[path].map((k, i) => ({ midi: chord[k], at: i * len, len: len * 2.4 })), { beats: PATHS[path].length * len + 1 });
const strum = (chord) => Object.assign(chord.map((midi) => ({ midi, at: 0, len: 6 })), { beats: 6 });

/** Les nuances : force de départ et d'arrivée (0 à 1), pour chaque niveau. */
const NUANCES = {
  doux: [[0.2, 0.2], [0.22, 0.22], [0.3, 0.3]],
  fort: [[1, 1], [1, 1], [0.95, 0.95]],
  crescendo: [[0.12, 1], [0.12, 1], [0.24, 0.95]],
  decrescendo: [[1, 0.12], [1, 0.12], [0.95, 0.24]],
};
const AIRS = [
  tune('C4 D4 E4 G4 E4 G4 A4 G4 | C5 A4 G4 E4 G4:2 C5:2'),
  tune('G4 E4 G4 A4 G4 E4 D4 C4 | D4 E4 G4 A4 G4:2 C5:2'),
  tune('C5 A4 G4 E4 G4 A4 C5 A4 | G4 E4 D4 E4 C4:4'),
];
const shaded = (id, level, notes, instrument) => ({ pulse: 0.24, parts: [{ instrument, notes: swell(notes, ...NUANCES[id][level]), vel: 1 }] });

const PHRASE_A = myst('5:2 6 5 4:2 3 2 | 3 2 3 2 1:4');
const PHRASE_B = myst('3:2 4 5 6:2 5 4 | 5 4 3 4 5:4');
const PHRASE_C = myst('8:2 9 8 7 8 7 6 | 5 6 7 8 7:4');
const COMPOSE = {
  type: 'compose', slots: 3, shape: [0, 1, 2, 1, 0], pulse: 0.2, tonic: DO, preview: 'harpe', flats: true,
  start: 'Construisons une pyramide de musique !',
  slotNames: [['A', 'la base'], ['B', 'on monte'], ['C', 'le sommet']],
  ask: 'Choisis trois phrases : A, B, puis C au sommet. Ensuite, la musique redescend toute seule !',
  hint: 'La barque hésite… Ta pyramide finit par la phrase A. Touche la case A pour la vider, puis choisis une carte 🏠 qui finit sur Do.',
  praise: 'Regarde ! La barque avance, et le soleil ouvre un œil ! ☀️',
  cookLabel: '⛵ Faire avancer la barque', doneLabel: 'C’est mon morceau ! ✨',
  layers: [['harpe', 'Harpe'], ['tambour', 'Tambour'], ['roseau', 'Chalumeau'], ['sistre', 'Sistre'], ['trompette', 'Trompette']]
    .map(([id, name]) => ({ id, name, color: COLORS[id] || { tambour: '#c8553d', roseau: '#5f9a4f' }[id] })),
  cards: [
    { id: 'lotus', name: 'Lotus', color: '#f08bb4', home: true, notes: PHRASE_A },
    { id: 'sable', name: 'Sable', color: '#e0a94a', home: true, notes: myst('1:2 2 3 4:2 3 2 | 3 2 1 0 1:4') },
    { id: 'etoile', name: 'Étoile', color: '#7d86d8', home: true, notes: myst('8:2 7 6 5:2 4 3 | 4 3 2 3 1:4') },
    { id: 'papyrus', name: 'Papyrus', color: '#6fbf73', notes: PHRASE_B },
    { id: 'mirage', name: 'Mirage', color: '#b197fc', notes: myst('5 6 7 8:3 7 6 | 7 6 5 4 3:4') },
    { id: 'faucon', name: 'Faucon', color: '#5cbdf0', notes: PHRASE_C },
  ],
  // La pyramide s'entend aussi : plus on monte, plus il y a d'instruments, et plus c'est fort.
  arrange(phrases, layers) {
    const heights = phrases.length === 5 ? [0, 1, 2, 1, 0] : phrases.map(() => 2);
    const floors = (from, make) => join(...phrases.map((p, i) => {
      if (heights[i] < from) return Object.assign([], { beats: p.beats });
      const force = [0.5, 0.75, 1][heights[i]];
      return swell(make(p), force, force);
    }));
    const up = (notes) => Object.assign(notes.map((n) => ({ ...n, midi: n.midi + 12 })), { beats: notes.beats });
    const parts = [];
    if (layers.has('harpe') || !layers.has('roseau')) parts.push({ instrument: 'harpe', notes: floors(0, (p) => p), vel: 0.95 });
    if (layers.has('roseau')) parts.push({ instrument: 'roseau', notes: floors(layers.has('harpe') ? 1 : 0, (p) => p), vel: 0.6 });
    if (layers.has('tambour')) parts.push({ instrument: 'tambour', notes: floors(0, (p) => loop(MALFOUF, p.beats)), vel: 0.6 });
    if (layers.has('sistre')) parts.push({ instrument: 'sistre', notes: floors(1, (p) => loop(hits('--X---Xx'), p.beats)), vel: 0.55 });
    if (layers.has('trompette')) parts.push({ instrument: 'trompette', notes: floors(2, (p) => loop(up(tune('C3:3 G3:3 C4:2')), p.beats)), vel: 0.42 });
    return { pulse: 0.2, parts, drone: [{ midis: DRONE, vel: 0.45 }] };
  },
};

export default {
  id: 'egypte',
  title: 'Les mystères du Nil',
  subtitle: 'Des pyramides, une momie qui ronfle et un soleil à réveiller',
  color: '#d9822b',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M20 11L38 36H2Z" fill="currentColor"/><path d="M33 22L46 36H42" fill="currentColor"/><circle cx="37" cy="11" r="5.5" fill="currentColor"/><path d="M4 43q4 -4 8 0t8 0t8 0t8 0t8 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  intro: 'Cette nuit, au bord du Nil, le soleil refuse de se lever ! Sa barque n’avance qu’en musique, et tous les sons d’Égypte se sont endormis. {ami} et toi, vous partez le long du fleuve pour les réveiller.',
  outro: 'Le jour se lève sur le Nil, et le soleil te sourit ! Tu peux rejouer chaque étape, et construire une nouvelle pyramide de musique quand tu veux.',
  // La harpe et la gamme mystérieuse, au-dessus d'un souffle de désert.
  music: {
    mode: 'mystere', tonic: 60, pulse: 0.44, leads: [['harpe', 0.5], ['flute', 0.24]],
    pad: { kind: 'cordes', chords: [[1, 5], [1, 5], [2, 6], [1, 5]], vel: 0.8 },
    ostinato: [{ instrument: 'harpe', vel: 0.2, octave: -12, cell: '1 5 8 5 10 8 5 8' }],
    cells: ['1:3 2 1:2 0:2 | 1:6', '5:3 6 5:2 4:2 | 3:5', '3 4 5:2 6 5 4:2 | 3:6', '8:3 7 6:2 5:2 | 6 5 4 3:5', '3:2 2:2 3 2 1:2 | 0 2 1:6', '1 3 4 5:3 6:2 | 5:6', '5 4 3 2:3 1:2 | 2 0 1:6', '8 9 8 7:3 6:2 | 5:7'],
    steps: {
      anes: { pulse: 0.4, leads: [['luth', 0.45], ['roseau', 0.18]], kinds: ['berce', 'seul', 'duo'], ostinato: [{ instrument: 'luth', vel: 0.22, octave: -12, cell: '1:2 5 1 8:2 5:2' }, { instrument: 'tambour', vel: 0.07, hits: 'X--x--x-' }] },
      pyramide: { pulse: 0.55, rest: [8, 15], leads: [['harpe', 0.5], ['roseau', 0.16]], kinds: ['echo', 'calme', 'echo', 'seul'], pad: { kind: 'voix', chords: [[1, 5], [2, 6]], vel: 0.8 } },
      scribes: { leads: [['luth', 0.45], ['harpe', 0.45]], kinds: ['duo', 'canon', 'seul', 'calme'] },
      momie: { pulse: 0.52, rest: [8, 15], leads: [['harpe', 0.5, -12], ['flute', 0.22]], kinds: ['trois', 'calme', 'seul'], pad: { kind: 'orgue', chords: [[1], [1, 5], [2, 6]], vel: 0.8 } },
      barque: { leads: [['flute', 0.26], ['harpe', 0.5]], kinds: ['berce', 'duo', 'calme'], pad: { kind: 'cordes', chords: [[1, 5], [4, 8], [3, 7], [1, 5]], vel: 0.9 } },
    },
  },
  bag: 'Dans la barque du soleil',
  replayLabel: '🎶 Écouter mon morceau',
  reward: { accessory: 'nemes', name: 'Némès', text: 'Le némès est la coiffe rayée des pharaons. On la voit sur le masque d’or de Toutânkhamon. {ami} peut la porter aussi !' },

  // .map-before : la nuit, jusqu'à la fin de l'aventure ; .map-after : le jour qui se lève.
  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="680" height="340" fill="#bfe6f5"/>
    <g class="map-before"><rect width="680" height="340" fill="#4a4aa6"/></g>
    <g class="map-after"><circle cx="556" cy="66" r="64" fill="#fff0bd" opacity=".7"/>${sun(556, 66, 30, true)}</g>
    <path d="M0 158Q120 118 250 148T500 136T680 146V340H0Z" fill="#f2d395"/>
    ${pyramid(226, 172, 140, 78)}${pyramid(330, 178, 178, 124)}${pyramid(436, 172, 92, 56)}
    <path d="M0 190Q150 158 330 186T680 176V340H0Z" fill="#edc37c"/>
    <path d="M0 236Q180 208 360 238T680 220V340H0Z" fill="#f3d79c"/>
    <path d="M0 290Q150 262 320 288T680 262V340H0Z" fill="#a4cf80"/>
    <path d="M0 302Q150 276 320 302T680 276V340H0Z" fill="#62b4e2"/>
    ${ripples([[60, 318], [168, 300], [262, 322], [380, 316], [474, 326], [520, 304]])}
    ${palm(34, 214, 0.62)}${palm(140, 226, 0.5)}${palm(256, 262, 0.55)}${palm(664, 206, 0.5)}${palm(372, 264, 0.42)}
    ${reeds(26, 304, 0.7)}${reeds(118, 296, 0.6)}${reeds(330, 304, 0.6)}${reeds(382, 306, 0.5)}
    ${jar(112, 272, 0.6)}${jar(128, 274, 0.45, '#5a95c9')}
    ${temple(480, 250, 0.6)}${tomb(546, 176, 0.72)}
    ${boat(566, 306, 0.64, `<g class="map-before">${sun(0, -34, 24)}</g>`)}
    <rect class="map-before" width="680" height="340" fill="#b3adf5" style="mix-blend-mode:multiply"/><g class="map-before">${stars([[40, 36], [104, 78, 1.4], [160, 30, 2], [214, 60, 1.4], [286, 34], [392, 50, 2], [446, 92, 1.4], [504, 34], [566, 72, 1.4], [636, 40, 2], [650, 108, 1.4], [76, 124, 1.4]])}<path d="M584 24a20 20 0 1 0 18 30a16 16 0 1 1 -18 -30Z" fill="#fff3c4"/></g>
    <g fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"><path d="M98 244Q130 214 168 208"/><path d="M212 208Q250 214 286 200"/><path d="M336 206Q372 222 396 250"/><path d="M450 270Q556 278 540 232"/><path d="M566 208Q588 210 604 220"/></g></svg>`,

  steps: [
    {
      id: 'port', name: 'Le port aux roseaux', learn: 'la harpe et l’arpège', pos: [11.5, 77], ambience: 'nil', color: COLORS.harpe,
      scene: scene('#4a4f96', '#8f86a6', '#a99d8e', `<path d="M0 206Q170 186 350 204T680 196V240H0Z" fill="#4c8fc4"/>${ripples([[60, 228], [230, 216], [420, 226], [560, 214]])}${palm(46, 196, 1.2)}${palm(640, 192, 1.3)}${reeds(210, 222, 1.2)}${reeds(476, 220, 1.1)}${boat(344, 218, 0.9)}${jar(258, 214, 0.9)}`),
      who: { creature: potamou, role: 'l’hippopotame du port' },
      story: [
        'Blub, blub… Bonjour ! Enfin, bonne nuit ! Je suis Potamou, et je garde le port aux roseaux.',
        'Tu as vu le ciel ? Le soleil dort au fond de sa barque, et la barque ne bouge plus : il lui faut de la musique pour avancer !',
        'Commençons par ma harpe. Ses notes montent et descendent comme les vagues du Nil. Tu veux essayer ?',
      ],
      discover: {
        title: 'L’arpège',
        text: 'Quand on joue plusieurs notes ensemble, c’est un accord. Si on les joue une par une, comme une vague, c’est un arpège. En italien, « arpeggio » veut dire « à la manière de la harpe » !',
        demos: [
          { label: 'L’accord', score: { pulse: 0.24, parts: [{ instrument: 'harpe', notes: strum(CHORDS[0]) }] } },
          { label: 'L’arpège', score: { pulse: 0.24, parts: [{ instrument: 'harpe', notes: arpeggio(CHORDS[0], 'colline') }] } },
          { label: 'Un air sur le Nil', score: { pulse: 0.23, parts: [{ instrument: 'harpe', notes: NILE_ARP, vel: 0.7 }, { instrument: 'flute', notes: NILE_AIR, vel: 0.6 }] } },
        ],
        pads: { instrument: 'harpe', midis: [60, 64, 67, 72, 76, 79], text: 'Fais glisser tes doigts d’une corde à l’autre : toutes ces notes font partie du même accord.' },
        truth: 'Les Égyptiens adoraient la harpe : on en voit sur les murs de leurs tombeaux. Mais personne ne sait quels airs ils jouaient, car aucune partition de cette époque ne nous est parvenue.',
        legend: 'La déesse Taouret avait un corps d’hippopotame. On disait qu’elle protégeait les mamans et leurs bébés.',
      },
      challenge: {
        type: 'quiz', skill: 'chords', emoji: '🌊', goal: 4,
        ask: 'Comment bouge cet arpège ?',
        hint: 'Suis la vague avec ton doigt : vers le haut quand ça devient aigu, vers le bas quand ça devient grave.',
        choices: (level) => [
          { id: 'monte', label: 'Il monte ↗', color: '#f0b429' },
          { id: 'descend', label: 'Il descend ↘', color: '#5cbdf0' },
          ...(level > 0 ? [{ id: 'colline', label: 'Il monte et redescend ⛰️', color: '#6fbf73' }] : []),
          ...(level > 1 ? [{ id: 'vallee', label: 'Il descend et remonte 🌙', color: '#b197fc' }] : []),
        ],
        question(level) {
          const answer = oneOf(['monte', 'descend', 'colline', 'vallee'].slice(0, 2 + level));
          return { answer, score: { pulse: [0.36, 0.3, 0.2][level], parts: [{ instrument: 'harpe', notes: arpeggio(oneOf(level ? CHORDS : CHORDS.slice(0, 3)), answer), vel: 0.85 }] } };
        },
      },
      win: 'Blub, bravo ! Tu sens bouger la barque ? Elle s’est réveillée d’un petit orteil !',
      souvenir: { id: 'harpe', listen: 2, name: 'La harpe', icon: ICON.harpe, text: 'Une grande harpe courbe, qui chante comme les vagues.' },
    },
    {
      id: 'anes', name: 'La piste des ânes', learn: 'le sistre et le rythme de la caravane', pos: [28, 61], ambience: 'desert', color: COLORS.sistre,
      scene: scene('#5a4f8f', '#b58a78', '#cf9f6c', `${pyramid(500, 160, 120, 74, '#c99a72', '#9d7359')}${pyramid(590, 158, 80, 46, '#c99a72', '#9d7359')}${palm(300, 190, 1)}${jar(262, 214, 1)}${jar(286, 220, 0.7, '#5a95c9')}${jar(410, 218, 0.9, '#d9a05c')}<g fill="none" stroke="#f0c98a" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M60 214q24 -10 48 0t48 0M430 206q24 -10 48 0t48 0"/></g>`),
      who: { creature: zoko, role: 'l’âne musicien' },
      story: [
        'Hi-han ! Fais attention à la dune, elle bouge ! Moi, c’est Zoko. Je porte des jarres, des dattes… et de la musique.',
        'Dans une caravane, tout le monde marche au même rythme. Sinon, on se cogne et les dattes tombent !',
        'Prends ce sistre : on le secoue, et le métal fait tchic, tchic ! Écoute mes pas, puis joue avec moi.',
      ],
      discover: {
        title: 'Un rythme à quatre temps',
        text: 'Compte 1, 2, 3, 4, et recommence : c’est une mesure à quatre temps, comme quatre pas. Entre deux pas, on peut glisser un petit coup… et même le placer là où personne ne l’attend !',
        demos: [
          { label: 'Au pas de l’âne', score: { pulse: 0.26, parts: [{ instrument: 'sistre', notes: hits('X-x-X-x-X-x-X-x-') }] } },
          { label: 'Le maqsoum', score: { pulse: 0.23, parts: [{ instrument: 'tambour', notes: loop(MAQSOUM, 32) }, { instrument: 'mains', notes: loop(hits('----X---'), 32), vel: 0.4 }] } },
          { label: 'La caravane passe', score: { pulse: 0.21, parts: [{ instrument: 'roseau', notes: join(CARAVAN, CARAVAN), vel: 0.6 }, { instrument: 'tambour', notes: loop(MAQSOUM, 64), vel: 0.6 }, { instrument: 'sistre', notes: loop(hits('X-x-X-xx'), 64), vel: 0.4 }], drone: [{ midis: DRONE, vel: 0.5 }] } },
        ],
        truth: 'À l’époque des grandes pyramides, les caravanes marchaient avec des ânes. Les dromadaires ne sont devenus courants en Égypte que bien plus tard. Le maqsoum, lui, est un rythme très joué en Égypte aujourd’hui.',
        legend: 'Le sistre était l’instrument préféré de la déesse Hathor, la dame de la musique. On le secouait dans les temples pour lui faire plaisir.',
      },
      challenge: {
        type: 'rhythm', skill: 'reading', instrument: 'sistre', icon: ICON.sistre, bar: 8, group: 2,
        hint: 'C’est presque ça ! Secoue le sistre en même temps que les ronds pleins s’allument.',
        pulse: [0.3, 0.27, 0.23],
        patterns: [
          [{ name: 'Au pas', hits: 'X-X-X-X-' }, { name: 'Un pas, une pause', hits: 'X---X-X-' }, { name: 'La dune qui descend', hits: 'X-X-XxX-' }],
          [{ name: 'La dune qui descend', hits: 'X-X-XxX-' }, { name: 'Petits sabots', hits: 'XxX-XxX-' }, { name: 'Le malfouf', hits: 'X--x--x-' }],
          [{ name: 'Petits sabots', hits: 'XxX-XxX-' }, { name: 'Le malfouf', hits: 'X--x--x-' }, { name: 'Le maqsoum', hits: 'Xx-xX-x-' }],
        ],
      },
      win: 'Hi-han, quelle belle caravane ! Pas une datte par terre !',
      souvenir: { id: 'sistre', listen: 2, name: 'Le sistre', icon: ICON.sistre, text: 'Des tringles de métal qui tintent à chaque pas.' },
    },
    {
      id: 'pyramide', name: 'La pyramide aux échos', learn: 'la gamme mystérieuse', pos: [46.5, 60], ambience: 'pyramide', color: COLORS.luth,
      scene: room('#6a5a86', '#4d4168', `<path d="M250 186L340 34L430 186Z" fill="#352b50"/><path d="M278 186L340 80L402 186Z" fill="#231b3a"/><path d="M340 34L430 186M340 34L250 186" stroke="#f0c98a" stroke-width="3" opacity=".5"/>${signRow(26, 88, 0.9, ['oiseau', 'soleil', 'eau'])}${signRow(494, 88, 0.9, ['roseau', 'serpent', 'soleil'])}${jar(240, 218, 1)}${jar(448, 220, 1.1, '#5a95c9')}${stars([[330, 150, 2.2], [350, 120, 1.8], [338, 172, 1.6]], '#c9b6ff')}`),
      who: { creature: kefi, role: 'le scarabée gardien' },
      story: [
        'Qui va là… va là… va là… ? Ah, tu entends ? Dans ma pyramide, chaque son revient trois fois !',
        'Je suis Kéfi, le scarabée gardien. Le secret d’ici, c’est une gamme pas comme les autres.',
        'Je joue une petite phrase sur mon luth, et tu deviens l’écho. Prêt… prêt… prêt… ?',
      ],
      discover: {
        title: 'La gamme mystérieuse',
        text: 'Prends la gamme de Do, et baisse un tout petit peu deux notes : Ré devient Ré♭ (Ré bémol), et La devient La♭. Entre Ré♭ et Mi, il y a maintenant un grand saut… et le mystère entre dans la musique !',
        demos: [
          { label: 'La gamme de Do ☀️', score: { pulse: 0.25, parts: [{ instrument: 'luth', notes: modeTune('do', DO, '1:2 2:2 3:2 4:2 5:2 6:2 7:2 8:4') }] } },
          { label: 'La gamme mystérieuse 🌙', score: { pulse: 0.25, parts: [{ instrument: 'luth', notes: myst('1:2 2:2 3:2 4:2 5:2 6:2 7:2 8:4') }] } },
          { label: 'Dans la pyramide', score: { pulse: 0.26, echo: 3, parts: [{ instrument: 'luth', notes: RIDDLE, vel: 0.85 }], drone: [{ midis: DRONE, vel: 0.6 }] } },
        ],
        pads: { instrument: 'luth', midis: [60, 61, 64, 65, 67, 68, 71, 72], flats: true, drone: DRONE, text: 'Voici le manche d’un luth. Regarde bien : deux cases sont plus larges que les autres. Ce sont les grands sauts du mystère !' },
        truth: 'Son vrai nom est la gamme double harmonique. Elle ressemble au hijaz kar, un mode de la musique arabe. Mais les gammes des pharaons, personne ne les connaît !',
        legend: 'Les Égyptiens voyaient le scarabée pousser sa boule, et ils imaginaient que le dieu Khépri poussait le soleil de la même façon, chaque matin.',
      },
      challenge: {
        type: 'echo', skill: 'listening', instrument: 'luth', flats: true,
        hint: 'Presque… presque… Réécoute : est-ce un petit pas, ou un grand saut ?',
        pads: [[60, 61, 64, 65], [60, 61, 64, 65, 67], [60, 61, 64, 65, 67, 68, 71]],
        lengths: [[2, 3, 3], [3, 3, 4, 4], [4, 4, 5, 5]],
      },
      win: 'Magnifique… fique… fique ! Même les murs applaudissent !',
      souvenir: { id: 'luth', listen: 2, name: 'Le luth', icon: ICON.luth, text: 'Un long manche, une petite caisse, et beaucoup de mystère.' },
    },
    {
      id: 'scribes', name: 'La salle des scribes', learn: 'la lecture dans les deux sens', pos: [61.5, 79], ambience: 'temple', color: COLORS.signes,
      scene: room('#f0d8a6', '#d3a566', `${[210, 300, 380, 470].map((x) => column(x, 186, 132)).join('')}${signRow(24, 60, 1, ['oiseau', 'eau', 'soleil'])}${signRow(508, 60, 1, ['serpent', 'roseau', 'oiseau'])}<path d="M306 214H376V222H306ZM314 222V234M368 222V234" fill="#a5672c" stroke="#754315" stroke-width="2.5"/><path d="M314 204Q341 198 368 204V214H314Z" fill="#fff3d6" stroke="#b98a4c" stroke-width="1.8"/>`),
      who: { creature: plumo, role: 'l’ibis scribe' },
      story: [
        'Chut ! On travaille, ici ! Je suis Plumo, le scribe. J’écris tout : les listes de dattes, les poèmes, et même les bêtises des chats.',
        'Pour cacher la mélodie du soleil aux curieux, j’ai inventé un code. Chaque signe est une note !',
        'J’ai gravé la clé du code sur une tablette. Sauras-tu lire mes lignes ? Attention, elles ne vont pas toujours dans le même sens !',
      ],
      discover: {
        title: 'Dans quel sens lit-on ?',
        text: 'Une partition se lit toujours de gauche à droite. Les hiéroglyphes, eux, pouvaient s’écrire dans les deux sens. L’astuce : on commence du côté où regardent les animaux. Et si on lit une mélodie à l’envers, elle change de caractère !',
        demos: [
          { label: 'Une mélodie', score: { pulse: 0.26, parts: [{ instrument: 'harpe', notes: tune('C4:2 E4:2 G4:2 A4 G4 E4:2 G4:2 C5:4') }] } },
          { label: 'La même, à l’envers', score: { pulse: 0.26, parts: [{ instrument: 'harpe', notes: tune('C5:4 G4:2 E4:2 G4 A4 G4:2 E4:2 C4:2') }] } },
        ],
        truth: 'En 1822, Jean-François Champollion a compris comment lire les hiéroglyphes, grâce à la pierre de Rosette. Le code de Plumo, lui, est inventé pour ce jeu : les vrais hiéroglyphes ne servaient pas à écrire les notes.',
        legend: 'On racontait que le dieu Thot, à la tête d’ibis, avait inventé l’écriture. Il était le protecteur des scribes.',
      },
      challenge: {
        type: 'signs', skill: 'reading', instrument: 'harpe',
        hint: 'Pas tout à fait : cherche le même dessin sur la tablette, et lis le nom de sa note.',
        signs: SIGNS, count: [3, 4, 5],
        lines: [
          { lengths: [3, 3, 4], reversed: [false, true, false] },
          { lengths: [3, 4, 4, 5], reversed: [false, true, false, true] },
          { lengths: [4, 5, 5, 6], reversed: [true, false, true, true] },
        ],
      },
      win: 'Pas une rature ! Je te nomme scribe de la nuit.',
      souvenir: { id: 'tablette', name: 'La tablette du code', icon: ICON.tablette, text: 'Des signes qui chantent, quand on sait les lire.' },
    },
    {
      id: 'momie', name: 'La chambre de la momie', learn: 'les nuances', pos: [79, 60], ambience: 'tombeau', color: COLORS.trompette,
      scene: room('#5c5478', '#453d5e', `<path d="M236 214V150Q236 128 260 128H420Q444 128 444 150V214Z" fill="#d9a441" stroke="#8d6420" stroke-width="3"/><path d="M252 206V154Q252 144 264 144H416Q428 144 428 154V206" fill="none" stroke="#2f7fc0" stroke-width="5"/><path d="M300 206V176Q340 156 380 176V206" fill="#f0c45c" stroke="#8d6420" stroke-width="2"/><path d="M322 182q6 5 12 0M346 182q6 5 12 0M334 193q6 5 12 0" fill="none" stroke="#5b3f00" stroke-width="2.6" stroke-linecap="round"/>${jar(200, 218, 1.1, '#5a95c9')}${jar(478, 218, 1.2)}${jar(506, 222, 0.8, '#d9a05c')}${signRow(36, 60, 0.8, ['soleil', 'oiseau', 'eau'])}${signRow(518, 60, 0.8, ['eau', 'soleil', 'serpent'])}`),
      who: { creature: bandelette, role: 'la momie dormeuse' },
      story: [
        'Ronnn… pschitt… Hein ? Quoi ? C’est déjà le matin ? Non ? Alors chuuut… Je suis Bandelette, et je dors depuis trois mille ans.',
        'Enfin, j’essaie ! Il y a toujours quelqu’un pour jouer de la trompette. FORT. Juste à côté de mon oreille !',
        'Le soleil est pareil que moi : si on le réveille d’un coup, il boude. Il faut commencer doucement, et grandir petit à petit.',
      ],
      discover: {
        title: 'Les nuances',
        text: 'Les nuances disent si on joue doux ou fort. Les musiciens emploient des mots italiens : « piano » pour doux, « forte » pour fort. Quand le son grandit peu à peu, c’est un crescendo. Quand il s’éloigne, un decrescendo.',
        demos: [
          { label: 'Piano (doux)', score: shaded('doux', 0, AIRS[0], 'harpe') },
          { label: 'Forte (fort)', score: shaded('fort', 0, AIRS[0], 'harpe') },
          { label: 'Crescendo', score: shaded('crescendo', 0, AIRS[0], 'roseau') },
          { label: 'La trompette d’argent', score: { pulse: 0.24, parts: [{ instrument: 'trompette', notes: swell(tune('C4:3 C4 G4:4 | C4:3 C4 G4:2 C5:2 | G4:2 C5:6'), 0.5, 1) }] } },
          { label: 'La berceuse de Bandelette', score: { pulse: 0.26, parts: [{ instrument: 'harpe', notes: swell(join(LULLABY, LULLABY), 0.7, 0.18), vel: 1 }, { instrument: 'harpe', notes: swell(loop(tune('C3:2 G3:2 C4:2 G3:2'), 64), 0.4, 0.1), vel: 1 }] } },
        ],
        truth: 'Dans le tombeau de Toutânkhamon, découvert en 1922, il y avait deux trompettes : une en argent, une en bronze. En 1939, on les a jouées à la radio : plus de 3000 ans après, elles sonnaient encore !',
        legend: 'Les Égyptiens croyaient que la momie se réveillerait dans un autre monde. Alors, on lui laissait ses objets préférés, et parfois des instruments de musique.',
      },
      challenge: {
        type: 'quiz', skill: 'listening', emoji: '😴', goal: 4,
        ask: 'Comment joue-t-on cet air ?',
        hint: 'Compare le début et la fin : est-ce que le son a changé de force en chemin ?',
        choices: (level) => [
          { id: 'doux', label: 'Tout doux', sub: 'piano', color: '#7d86d8' },
          { id: 'fort', label: 'Bien fort', sub: 'forte', color: '#e8604f' },
          ...(level > 0 ? [
            { id: 'crescendo', label: 'De plus en plus fort', sub: 'crescendo', color: '#f0b429' },
            { id: 'decrescendo', label: 'De plus en plus doux', sub: 'decrescendo', color: '#5cbdf0' },
          ] : []),
        ],
        compare: (level) => [
          { label: '🌙 Exemple doux', score: shaded('doux', level, AIRS[1], 'harpe') },
          { label: '🎺 Exemple fort', score: shaded('fort', level, AIRS[1], 'harpe') },
        ],
        question(level) {
          const answer = oneOf(level > 0 ? ['doux', 'fort', 'crescendo', 'decrescendo'] : ['doux', 'fort']);
          return { answer, score: shaded(answer, level, oneOf(AIRS), level ? oneOf(['harpe', 'roseau', 'trompette']) : 'harpe') };
        },
      },
      win: 'Aaah, tout en douceur… Bravo ! Tiens, emporte la trompette. Loin. Très loin de mon oreille !',
      souvenir: { id: 'trompette', listen: 3, name: 'La trompette d’argent', icon: ICON.trompette, text: 'Une voix claire, pour appeler le matin.' },
    },
    {
      id: 'barque', name: 'La barque du soleil', learn: 'la musique en pyramide', pos: [93, 68], ambience: 'aube', color: COLORS.nemes,
      scene: scene('#e98f6e', '#b98a7c', '#c79c78', `<circle cx="340" cy="128" r="92" fill="#ffd98a" opacity=".5"/><path d="M0 198Q170 180 350 198T680 190V240H0Z" fill="#5aa0cf"/>${ripples([[70, 226], [180, 212], [470, 214], [580, 228]])}${palm(40, 192, 1.3)}${palm(646, 188, 1.2)}${reeds(150, 214, 1.1)}${reeds(544, 212, 1.2)}${boat(340, 222, 1.5, sun(0, -42, 28, true))}`, `${pyramid(150, 158, 130, 84, '#d79a78', '#a86d5c')}${pyramid(540, 156, 110, 66, '#d79a78', '#a86d5c')}`),
      who: { creature: nefi, role: 'la petite pharaonne' },
      story: [
        'Miaou… pardon, bienvenue ! Je suis Néfi, la petite pharaonne. C’est moi qui conduis la barque du soleil. D’habitude.',
        'La harpe, le sistre, le luth, la tablette, la trompette… Tu les as tous réveillés ! Regarde, le soleil ouvre un œil.',
        'Il ne manque plus que son morceau préféré : un morceau en forme de pyramide. Et c’est toi qui vas le composer !',
      ],
      discover: {
        title: 'La musique en pyramide',
        text: 'On monte : la phrase A, puis la phrase B, et la phrase C tout en haut. Ensuite on redescend : B, et de nouveau A. Le début et la fin se ressemblent, comme les deux côtés d’une pyramide.',
        demos: [
          { label: 'A', score: { pulse: 0.2, parts: [{ instrument: 'harpe', notes: PHRASE_A }] } },
          { label: 'B', score: { pulse: 0.2, parts: [{ instrument: 'harpe', notes: PHRASE_B }] } },
          { label: 'C', score: { pulse: 0.2, parts: [{ instrument: 'harpe', notes: PHRASE_C }] } },
          { label: 'La pyramide entière', score: COMPOSE.arrange([PHRASE_A, PHRASE_B, PHRASE_C, PHRASE_B, PHRASE_A], new Set(['harpe', 'tambour', 'roseau', 'sistre', 'trompette'])) },
        ],
        truth: 'En 1954, on a découvert un vrai bateau en bois au pied de la grande pyramide : la barque du pharaon Khéops, vieille d’environ 4500 ans. Et la musique « en arche » existe aussi : le compositeur Béla Bartók l’aimait beaucoup.',
        legend: 'On racontait que le dieu Rê traversait le ciel dans sa barque pendant le jour, et le monde d’en bas pendant la nuit, pour renaître chaque matin.',
      },
      challenge: COMPOSE,
      win: 'Il se lève ! Le soleil se lève ! Toute l’Égypte te dit merci !',
      souvenir: { id: 'nemes', listen: 3, name: 'Le némès de Néfi', icon: ICON.nemes, text: 'La coiffe rayée des pharaons, pour ne pas avoir trop chaud au soleil.' },
    },
  ],
};
