// Aventure « Le palais des ragas » : la journée s'est arrêtée avant l'aube, parce que quelqu'un a chanté un raga du soir au
// petit matin. Personnages, dessins et mélodies sont inventés pour l'appli ; les mélodies suivent les notes et les chemins
// de vrais ragas de l'Inde du Nord. Les faits et leurs sources sont dans docs/aventures/inde.md.
// Partout, Sa = Do, pour que les enfants retrouvent les notes qu'ils connaissent.
import { BAYAN, DAYAN, STROKES, TALAS, garland, marigold, partStarts, theka, tihaiStart } from './kits/inde.js';
import { tune, modeTune, hits, join, loop } from './score.js';

const INK = '#3b3355';
const GOLD = '#ffcf3f';

// ---------- Petits dessins ----------
const stars = (pts, c = '#fff6cf') => pts.map(([x, y, r = 1.7]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const NIGHT = [[40, 34], [96, 66, 1.3], [152, 26], [214, 56, 1.3], [268, 24, 2], [330, 48, 1.3], [398, 22], [452, 60, 1.3], [520, 30, 2], [584, 66, 1.3], [640, 28]];
/** Un dôme en bulbe, avec sa pointe dorée. */
const dome = (x, y, r, c = '#fff3e4', edge = '#c98f7a') => `<path d="M${x} ${y - r * 1.55}V${y - r * 2.15}" stroke="#d99a00" stroke-width="${Math.max(1.6, r * 0.13)}" stroke-linecap="round"/><circle cx="${x}" cy="${y - r * 1.95}" r="${Math.max(1.5, r * 0.15)}" fill="${GOLD}"/><path d="M${x - r} ${y}Q${x - r * 1.5} ${y - r * 0.95} ${x} ${y - r * 1.7}Q${x + r * 1.5} ${y - r * 0.95} ${x + r} ${y}Z" fill="${c}" stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x - r * 0.62} ${y - r * 0.35}Q${x - r * 0.7} ${y - r * 0.85} ${x - r * 0.2} ${y - r * 1.2}" fill="none" stroke="#fff" stroke-width="${r * 0.16}" stroke-linecap="round" opacity=".75"/>`;
/** Une arche festonnée, comme aux fenêtres des palais. */
const arch = (x, y, w, hh, fill, edge = 'none') => `<path d="M${x - w / 2} ${y}V${y - hh * 0.55}Q${x - w * 0.52} ${y - hh * 0.74} ${x - w * 0.3} ${y - hh * 0.76}Q${x - w * 0.27} ${y - hh * 0.92} ${x} ${y - hh}Q${x + w * 0.27} ${y - hh * 0.92} ${x + w * 0.3} ${y - hh * 0.76}Q${x + w * 0.52} ${y - hh * 0.74} ${x + w / 2} ${y - hh * 0.55}V${y}Z" fill="${fill}" stroke="${edge}" stroke-width="2"/>`;
/** Un petit kiosque à dôme, posé sur quatre colonnes. */
const kiosk = (x, y, s, wall = '#fff3e4', edge = '#c98f7a', roof = '#fff3e4') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0V-34M-11 0V-34M11 0V-34M30 0V-34" stroke="${edge}" stroke-width="7.4"/><path d="M-30 0V-34M-11 0V-34M11 0V-34M30 0V-34" stroke="${wall}" stroke-width="4.6"/>${dome(0, -40, 23, roof, edge)}<path d="M-38 -41H38L33 -33H-33Z" fill="${wall}" stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-36 0H36V6H-36Z" fill="${wall}" stroke="${edge}" stroke-width="1.6"/></g>`;
const lotus = (x, y, s = 1, c = '#ffb3cf', edge = '#d9709c') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 3Q0 -5 26 3Q0 11 -26 3Z" fill="#5fa874" stroke="#3f7f58" stroke-width="1.2"/><g fill="${c}" stroke="${edge}" stroke-width="1.3" stroke-linejoin="round"><path d="M0 2Q-22 0 -21 -11Q-8 -12 0 2ZM0 2Q22 0 21 -11Q8 -12 0 2Z"/><path d="M0 2Q-14 -7 -11 -18Q-1 -13 0 2ZM0 2Q14 -7 11 -18Q1 -13 0 2Z"/><path d="M0 2Q-7 -10 0 -21Q7 -10 0 2Z" fill="#ffe0ec"/></g></g>`;
const bush = (x, y, s = 1, leaf = '#4f9a62') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 2Q-34 -16 -18 -19Q-12 -32 2 -26Q16 -33 21 -19Q35 -15 30 2Z" fill="${leaf}"/>${[[-19, -8, 5.5], [-6, -18, 6], [9, -10, 5.5], [20, -13, 5], [-3, -3, 4.5]].map(([a, b, r], i) => marigold(a, b, r, i % 2 ? '#ffd24a' : '#ff9f2e')).join('')}</g>`;
/** Un banian : un tronc, et des racines qui descendent des branches. */
const banyan = (x, y, s = 1, leaf = '#5aa468', dark = '#478a57') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 2Q-10 -26 -22 -52H20Q11 -26 17 2Q6 -4 0 3Q-7 -4 -16 2Z" fill="#9a6b4a" stroke="#74492d" stroke-width="2" stroke-linejoin="round"/><path d="M-4 -6Q-1 -28 -7 -46M6 -8Q4 -28 9 -44" fill="none" stroke="#74492d" stroke-width="1.6" stroke-linecap="round"/><path d="M-52 -50V-6M-40 -54V-20M-31 -54V3M31 -54V2M42 -54V-16M55 -50V-4" stroke="#a87a55" stroke-width="3.2" stroke-linecap="round"/><g fill="${dark}"><circle cx="-50" cy="-58" r="19"/><circle cx="50" cy="-58" r="20"/><circle cx="0" cy="-58" r="24"/></g><g fill="${leaf}"><circle cx="-34" cy="-72" r="22"/><circle cx="34" cy="-73" r="23"/><circle cx="0" cy="-84" r="26"/><circle cx="-60" cy="-66" r="13"/><circle cx="62" cy="-66" r="13"/></g><g fill="#fff" opacity=".16"><circle cx="-8" cy="-92" r="10"/><circle cx="-40" cy="-79" r="7"/><circle cx="30" cy="-82" r="7"/></g></g>`;
/** Le grand cadran solaire : un escalier vers le ciel, posé sur deux ailes graduées. */
const sundial = (x, y, s = 1, wall = '#f6c7a4', shade = '#dd9b78', edge = '#a9654a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-76 -58A76 62 0 0 0 76 -58L62 -58A62 46 0 0 1 -62 -58Z" fill="#fff6e6" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/><path d="M-70 -45L-60 -47M-61 -29L-52 -34M-46 -14L-39 -21M-27 -3L-23 -11M27 -3L23 -11M46 -14L39 -21M61 -29L52 -34M70 -45L60 -47" stroke="${edge}" stroke-width="1.8" stroke-linecap="round"/><path d="M-24 4V-104L34 4Z" fill="${wall}" stroke="${edge}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-24 4V-104L-13 -83V4Z" fill="${shade}"/><path d="M-9 -82L-3 -84M-3 -70L4 -72M4 -57L11 -59M11 -44L18 -46M18 -31L25 -33M24 -18L31 -20" stroke="${edge}" stroke-width="1.8" stroke-linecap="round"/>${arch(4, 4, 13, 26, '#8a4d43')}${kiosk(-22, -102, 0.27, wall, edge)}<path d="M-84 4H84V11H-84Z" fill="${shade}" stroke="${edge}" stroke-width="1.6"/></g>`;
/** Le soleil : une grande fleur de lumière. */
const sun = (x, y, r) => `<g><circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="#fff2b8" opacity=".5"/><g fill="#ffd45e" stroke="#eaa02a" stroke-width="${(r * 0.05).toFixed(2)}">${Array.from({ length: 12 }, (_, i) => `<path d="M${x} ${y - r * 1.5}Q${x + r * 0.34} ${y - r * 1.1} ${x} ${y - r * 0.8}Q${x - r * 0.34} ${y - r * 1.1} ${x} ${y - r * 1.5}Z" transform="rotate(${i * 30} ${x} ${y})"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffb93d" stroke="#e08a24" stroke-width="${(r * 0.08).toFixed(2)}"/><circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="none" stroke="#ffe08a" stroke-width="${(r * 0.09).toFixed(2)}" stroke-dasharray="${(r * 0.05).toFixed(2)} ${(r * 0.22).toFixed(2)}" stroke-linecap="round"/></g>`;
const ripples = (pts, o = 0.6) => `<path d="${pts.map(([x, y]) => `M${x} ${y}q6 -5 12 0t12 0`).join('')}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity="${o}"/>`;

// Instruments (posés debout, base en 0,0), pour les décors et les souvenirs.
const TANPURA = '<path d="M-5.5 -30L-4.5 -122H4.5L5.5 -30Z" fill="#a5562c" stroke="#6f3418" stroke-width="2"/><path d="M-5 -122Q-6 -134 0 -137Q6 -134 5 -122Z" fill="#8a4422" stroke="#6f3418" stroke-width="1.8"/><g stroke="#6f3418" stroke-width="1.5" fill="#fff3dc"><path d="M-4.5 -113H-13M4.5 -113H13" stroke-width="3.4" stroke-linecap="round"/><circle cx="-14" cy="-113" r="3"/><circle cx="14" cy="-113" r="3"/><circle cx="-2.4" cy="-128" r="2.3"/><circle cx="2.6" cy="-128" r="2.3"/></g><ellipse cx="0" cy="-25" rx="28" ry="26" fill="#d98a3e" stroke="#8d4f1c" stroke-width="2.4"/><ellipse cx="0" cy="-27" rx="22" ry="20" fill="#f0b567"/><path d="M-9 -39Q0 -34 9 -39" fill="none" stroke="#8d4f1c" stroke-width="1.8"/><path d="M-20 -14Q0 -4 20 -14" fill="none" stroke="#fff3dc" stroke-width="2.6" stroke-dasharray="1 5" stroke-linecap="round"/><path d="M-9 -20H9L7 -16H-7Z" fill="#fff8ea" stroke="#6f3418" stroke-width="1.4"/><path d="M-3.3 -112L-6 -18M-1.1 -126L-2 -18M1.1 -126L2 -18M3.3 -112L6 -18" stroke="#fffdf4" stroke-width="1.1"/>';
const SITAR = `<circle cx="1" cy="-106" r="11" fill="#d98a3e" stroke="#8d4f1c" stroke-width="2"/><path d="M-7.5 -32L-6.5 -122H6.5L7.5 -32Z" fill="#8a4422" stroke="#5b2f1c" stroke-width="2"/><g stroke="#5b2f1c" stroke-width="1.3" fill="#fff3dc"><path d="M6.5 -116H14M6.5 -106H14M-6.5 -116H-14M-6.5 -106H-14M7 -92H13M7 -82H13M7 -72H13M7 -62H13" stroke-width="2.8" stroke-linecap="round"/><circle cx="14" cy="-62" r="2"/><circle cx="15" cy="-116" r="2.7"/><circle cx="15" cy="-106" r="2.7"/><circle cx="-15" cy="-116" r="2.7"/><circle cx="-15" cy="-106" r="2.7"/><circle cx="14" cy="-92" r="2"/><circle cx="14" cy="-82" r="2"/><circle cx="14" cy="-72" r="2"/></g><ellipse cx="0" cy="-23" rx="25" ry="24" fill="#c8702f" stroke="#7d3f16" stroke-width="2.4"/><ellipse cx="0" cy="-25" rx="19.5" ry="18" fill="#e79a4e"/><path d="M-16 -13Q0 -3 16 -13" fill="none" stroke="#fff3dc" stroke-width="2.4" stroke-dasharray="1 4.8" stroke-linecap="round"/><g fill="none" stroke="${GOLD}" stroke-width="2.2" stroke-linecap="round">${[-100, -91, -82, -74, -66, -58, -51, -44, -38].map((y) => `<path d="M-6.5 ${y}Q0 ${y - 4} 6.5 ${y}"/>`).join('')}</g><path d="M-10 -20H10L8 -15H-8Z" fill="#fff8ea" stroke="#5b2f1c" stroke-width="1.4"/><path d="M-4.5 -116L-7 -18M-2.7 -112L-4.2 -18M-.9 -112L-1.4 -18M.9 -112L1.4 -18M2.7 -112L4.2 -18M4.5 -116L7 -18" stroke="#fffdf4" stroke-width=".85"/><g fill="#fff3dc" stroke="#5b2f1c" stroke-width="1.2"><circle cx="-2" cy="-114" r="2"/><circle cx="2.4" cy="-117.5" r="2"/></g>`;
const TABLA = `<g stroke-linejoin="round"><ellipse cx="-25" cy="-2" rx="27" ry="6" fill="#d9455f"/>${BAYAN}<ellipse cx="27" cy="-1" rx="20" ry="5" fill="#d9455f"/>${DAYAN}</g>`;
const put = (art, x, y, s = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${art}</g>`;
/** Bansuri : une embouchure et six trous, avec un fil rouge aux deux bouts. */
const bansuriArt = (x, y, s = 1, turn = 0) => put('<path d="M-62 -6H62Q65 0 62 6H-62Q-65 0 -62 -6Z" fill="#e8c06a" stroke="#9a6d24" stroke-width="2"/><path d="M-58 -3H58" stroke="#fbe6ae" stroke-width="2.6" stroke-linecap="round"/><path d="M-55 -6V6M-50 -6V6M50 -6V6M55 -6V6M-22 -6V6" stroke="#c8403f" stroke-width="3"/><ellipse cx="-37" cy="0" rx="4.4" ry="3.4" fill="#4a2f16"/><g fill="#4a2f16"><circle cx="-10" cy="0" r="2.7"/><circle cx="-1" cy="0" r="2.7"/><circle cx="8" cy="0" r="2.7"/><circle cx="20" cy="0" r="2.7"/><circle cx="29" cy="0" r="2.7"/><circle cx="38" cy="0" r="2.7"/></g>', x, y, s, turn);

/** Décor d'extérieur. Le ciel s'éclaircit d'étape en étape, de la nuit bleue au matin doré. */
const scene = (sky, low, far, near, props, back = '') => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="${sky}"/><path d="M0 84Q170 62 340 84T680 78V240H0Z" fill="${low}" opacity=".7"/>${back}<path d="M0 150Q130 104 260 138T500 124T680 140V240H0Z" fill="${far}"/><path d="M0 190Q170 164 350 186T680 178V240H0Z" fill="${near}"/>${props}</svg>`;
/** Guirlande de fleurs entre deux points. */
const swag = (x0, x1, y, drop, n, r = 6) => garland([x0, y], [(x0 + x1) / 2, y + drop * 2], [x1, y], n, r);
/** Un pan de mur rose à arcades : les ouvertures laissent voir le ciel. */
const arcade = (sky, wall, edge, xs, props) => `<path fill-rule="evenodd" d="M0 0H680V196H0Z${xs.map((x) => `M${x - 46} 196V100Q${x - 48} 74 ${x - 28} 71Q${x - 24} 52 ${x} 42Q${x + 24} 52 ${x + 28} 71Q${x + 48} 74 ${x + 46} 100V196Z`).join('')}" fill="${wall}" stroke="${edge}" stroke-width="2.6"/><path d="M0 22H680M0 14H680" stroke="${edge}" stroke-width="2" opacity=".6"/>${props}`;

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
const EAR = 'M34 40C14 18 -3 32 -3 60C-3 82 14 96 30 84Z';
const EAR_IN = 'M28 46C14 32 5 42 5 60C5 75 15 84 26 77Z';
const flip = (inner) => `<g transform="translate(120 0) scale(-1 1)">${inner}</g>`;
const jasmine = (x, y, r = 3.4) => `<g fill="#fffdf6" stroke="#d8cfb8" stroke-width=".9">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - r * 0.8}" rx="${r * 0.55}" ry="${r * 0.9}" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="#ffd24a"/>`;
const mogra = {
  name: 'Mogra', body: '#c3bcd3',
  back: [`<path d="${EAR}" fill="#b3aac8" stroke="#776d92" stroke-width="2.4" stroke-linejoin="round"/><path d="${EAR_IN}" fill="#f3c3d3"/>`].map((e) => e + flip(e)).join(''),
  front: `<path d="M48 72Q46 92 52 101Q61 114 78 110Q94 105 92 90Q91 82 84.5 84Q79.5 86 81 92Q82 99 74 99Q68 98 70 86Q72 78 72 72Q60 65 48 72Z" fill="#c3bcd3" stroke="#776d92" stroke-width="2.2" stroke-linejoin="round"/><path d="M50.5 82Q58 85 68 82M52 91Q59 94 67 91M57 100Q62 100 66 97M77 100Q78 104 80 107" fill="none" stroke="#9a90b3" stroke-width="1.8" stroke-linecap="round"/><path d="M36 92Q41 98 48 95" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/><path d="M31 44Q60 58 89 44" fill="none" stroke="#6fae74" stroke-width="2.2"/>${[[33, 45], [42, 49], [51, 51], [69, 51], [78, 49], [87, 45]].map(([x, y]) => jasmine(x, y, 4)).join('')}${jasmine(60, 52, 6)}`,
};
const plume = (a, len = 60) => `<g transform="rotate(${a} 60 84)"><path d="M60 84V${84 - len + 10}" stroke="#2f8f74" stroke-width="3"/><path d="M60 ${84 - len - 14}Q75 ${84 - len + 2} 60 ${84 - len + 24}Q45 ${84 - len + 2} 60 ${84 - len - 14}Z" fill="#43b38a" stroke="#1f7a63" stroke-width="1.6"/><ellipse cx="60" cy="${84 - len + 2}" rx="8" ry="9.5" fill="#e7b63c"/><ellipse cx="60" cy="${84 - len + 3}" rx="5.6" ry="6.8" fill="#38b6cf"/><ellipse cx="60" cy="${84 - len + 4.5}" rx="3.2" ry="3.8" fill="#27357f"/></g>`;
const nilam = {
  name: 'Nilam', body: '#3a83d6', belly: '#4fb9c9',
  back: `${[-84, 84].map((a) => plume(a, 50)).join('')}${[[-34, 70], [34, 70], [-60, 60], [60, 60], [-12, 74], [12, 74]].map(([a, len]) => plume(a, len)).join('')}`,
  extra: '<g fill="#fff"><path d="M32 60Q44 50 55 60Q44 55 32 60ZM65 60Q76 50 88 60Q76 55 65 60Z"/><path d="M33 80Q44 90 54 80Q44 84 33 80ZM66 80Q76 90 87 80Q76 84 66 80Z"/></g>',
  front: '<g fill="none" stroke="#1f4f94" stroke-width="2.2" stroke-linecap="round"><path d="M60 32V16M56 33L47 19M64 33L73 19"/></g><g fill="#38b6cf" stroke="#1f4f94" stroke-width="1.5"><circle cx="60" cy="13" r="4.2"/><circle cx="46" cy="17" r="3.9"/><circle cx="74" cy="17" r="3.9"/></g><path d="M50 78Q60 71 70 78Q69 88 60 94Q51 88 50 78Z" fill="#ffc24a" stroke="#c07c14" stroke-width="2" stroke-linejoin="round"/><path d="M52 83Q60 87 68 83" fill="none" stroke="#c07c14" stroke-width="1.7" stroke-linecap="round"/><circle cx="56.5" cy="78" r="1.1" fill="#c07c14"/><circle cx="63.5" cy="78" r="1.1" fill="#c07c14"/>',
};
const gili = {
  name: 'Gili', body: '#cf9f6d', belly: '#fbead2',
  back: `<path d="M80 106Q116 108 122 78Q126 56 117 38Q113 24 121 10Q108 -2 95 8Q84 18 89 38Q98 58 93 72Q89 84 76 88Z" fill="#b98350" stroke="#74492a" stroke-width="2.2" stroke-linejoin="round"/><path d="M90 97Q113 92 109 64Q101 38 106 14" fill="none" stroke="#f3dab2" stroke-width="6" stroke-linecap="round"/><path d="M116 88L111 84M120 70L114 69M117 52L112 54M112 36L108 39M92 24L97 27M92 42L97 43M96 58L101 57" stroke="#74492a" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>${['<path d="M27 48Q18 26 30 21Q43 22 45 37Z" fill="#cf9f6d" stroke="#7f5a34" stroke-width="2.2" stroke-linejoin="round"/><path d="M31 41Q26 29 32 27Q39 28 40 37Z" fill="#f6cdb4"/>'].map((e) => e + flip(e)).join('')}`,
  extra: '<g fill="none" stroke-linecap="round"><path d="M44 35Q41 46 42 56M60 31V55M76 35Q79 46 78 56" stroke="#7f5230" stroke-width="10"/><path d="M44 35Q41 46 42 56M60 31V55M76 35Q79 46 78 56" stroke="#fff0d6" stroke-width="5.5"/></g>',
  front: '<path d="M56 91H64V97Q60 100 56 97Z" fill="#fff" stroke="#b8a68c" stroke-width="1.3"/><path d="M60 91V98" stroke="#b8a68c" stroke-width="1.1"/><ellipse cx="60" cy="78" rx="4.2" ry="3.1" fill="#7a4632"/><path d="M34 84L22 81M34 88L22 90M86 84L98 81M86 88L98 90" stroke="#8f683f" stroke-width="1.6" stroke-linecap="round"/><g fill="#e0b27f" stroke="#7f5a34" stroke-width="2"><ellipse cx="34" cy="101" rx="8" ry="6.5" transform="rotate(24 34 101)"/><ellipse cx="86" cy="101" rx="8" ry="6.5" transform="rotate(-24 86 101)"/></g>',
};
/** Une patte de gecko : cinq doigts aux bouts tout ronds, qui collent partout. */
const paw = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0L-11 -5M0 0L-12 2M0 0L-9 8M0 0L-4 -10" stroke="#a8791f" stroke-width="5.2" stroke-linecap="round"/><path d="M0 0L-11 -5M0 0L-12 2M0 0L-9 8M0 0L-4 -10" stroke="#f4d568" stroke-width="2.8" stroke-linecap="round"/><g fill="#ffb277" stroke="#a8791f" stroke-width="1.3"><circle cx="-12" cy="-5.5" r="3.4"/><circle cx="-13" cy="2" r="3.4"/><circle cx="-9.5" cy="9" r="3.4"/><circle cx="-4" cy="-11" r="3.4"/></g></g>`;
const chipi = {
  name: 'Chipi', body: '#f4d568',
  back: `<path d="M82 101Q112 113 117 90Q120 70 105 69Q93 70 97 80Q100 86 106 83" fill="none" stroke="#a8791f" stroke-width="10.5" stroke-linecap="round"/><path d="M82 101Q112 113 117 90Q120 70 105 69Q93 70 97 80Q100 86 106 83" fill="none" stroke="#f4d568" stroke-width="6.5" stroke-linecap="round"/><path d="M104 102.5L105 109M113 94L119 97M114 80L120 77M105 66V72" stroke="#b5712e" stroke-width="3.8" stroke-linecap="round"/>`,
  extra: `<g fill="#b5712e"><circle cx="60" cy="40" r="3.6"/><circle cx="48" cy="37" r="2.6"/><circle cx="73" cy="38" r="2.9"/><circle cx="60" cy="51" r="2.5"/><circle cx="24" cy="86" r="2.8"/><circle cx="96" cy="87" r="3"/><circle cx="31" cy="96" r="2.2"/><circle cx="88" cy="98" r="2.3"/></g><circle cx="42" cy="66" r="17" fill="#ffe999" stroke="#a8791f" stroke-width="2"/><circle cx="78" cy="66" r="17" fill="#ffe999" stroke="#a8791f" stroke-width="2"/>`,
  front: `<path d="M46 82Q60 76 74 82V94H46Z" fill="#f4d568"/><path d="M34 86Q60 106 86 86" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M56 95.5Q57 106 63 106Q69 105 67 94.5Q62 97 56 95.5Z" fill="#ff7d96" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="56" cy="83" r="1.3" fill="#a8791f"/><circle cx="64" cy="83" r="1.3" fill="#a8791f"/>${paw(16, 92, 12)}${flip(paw(16, 92, 12))}`,
};
const mitou = {
  name: 'Mitou', body: '#7fd069',
  back: '<path d="M66 98Q92 104 122 121L123 109Q112 92 88 82Z" fill="#2f9fb8" stroke="#1f6d80" stroke-width="2" stroke-linejoin="round"/><path d="M74 88Q100 92 122 107L117 97Q104 84 86 78Z" fill="#54a946" stroke="#3c8433" stroke-width="1.8" stroke-linejoin="round"/><path d="M53 34Q49 24 55 17Q58 23 60 30Q62 21 69 18Q70 27 65 35Z" fill="#5cb04c" stroke="#3c8433" stroke-width="2" stroke-linejoin="round"/>',
  extra: '<g fill="none" stroke-linecap="round"><path d="M20 82Q34 97 49 99M100 82Q86 97 71 99" stroke="#ff8fab" stroke-width="5"/><path d="M23 77Q36 91 51 93M97 77Q84 91 69 93" stroke="#3a3346" stroke-width="4.5"/></g><circle cx="43" cy="69" r="13.5" fill="#d9f5c9"/><circle cx="77" cy="69" r="13.5" fill="#d9f5c9"/><path d="M50 106q3 3 6 0M58 108.5q3 3 6 0M66 106q3 3 6 0" fill="none" stroke="#54a946" stroke-width="1.8" stroke-linecap="round"/>',
  front: '<path d="M22 72Q1 80 4 104Q18 102 27 90ZM98 72Q119 80 116 104Q102 102 93 90Z" fill="#54a946" stroke="#3c8433" stroke-width="2" stroke-linejoin="round"/><path d="M12 94Q18 88 20 80M108 94Q102 88 100 80" fill="none" stroke="#a9e39b" stroke-width="2.2" stroke-linecap="round"/><path d="M47 77Q60 65 73 77Q74 89 64 97Q61 102 57 97Q59 90 53 87Q47 84 47 77Z" fill="#ee4b45" stroke="#a5262a" stroke-width="2" stroke-linejoin="round"/><path d="M52 78Q60 71 66 74" fill="none" stroke="#ff9b8f" stroke-width="2.6" stroke-linecap="round"/><circle cx="55" cy="77.5" r="1.3" fill="#7d1a1e"/><circle cx="65" cy="77.5" r="1.3" fill="#7d1a1e"/>',
};
const kesar = {
  name: 'Kesar', body: '#f79a38', ears: 'round', inner: '#ffe9cf', whiskers: true, wears: 'indeGuirlande',
  back: '<path d="M92 98Q124 100 117 66Q115 54 107 55" fill="none" stroke="#9c5310" stroke-width="13" stroke-linecap="round"/><path d="M92 98Q124 100 117 66Q115 54 107 55" fill="none" stroke="#f79a38" stroke-width="8.5" stroke-linecap="round"/><path d="M108 90L116 95M112 78L121 77M107 55L108 55" stroke="#5b3524" stroke-width="5" stroke-linecap="round"/><path d="M108 57Q105 55 107 54" stroke="#5b3524" stroke-width="8.5" stroke-linecap="round"/>',
  extra: '<g fill="#5b3524"><path d="M57 31H63L60 52ZM44 34Q50 34 52 35L50 48ZM76 34Q70 34 68 35L70 48Z"/><path d="M17 70Q29 70 33 75Q25 77 16.5 76ZM16.5 83Q27 82 31 86Q24 90 18 89ZM103 70Q91 70 87 75Q95 77 103.5 76ZM103.5 83Q93 82 89 86Q96 90 102 89Z"/></g><path d="M34 60Q43 54 52 59M68 59Q77 54 86 60" fill="none" stroke="#fff0dc" stroke-width="4.5" stroke-linecap="round"/><path d="M60 77Q49 73 42 81Q38 92 50 95Q57 96 60 91Q63 96 70 95Q82 92 78 81Q71 73 60 77Z" fill="#fff3e2"/>',
  front: '<path d="M54 75.5Q60 72.5 66 75.5Q65 80 60 82Q55 80 54 75.5Z" fill="#e8607c" stroke="#8f2f48" stroke-width="1.5" stroke-linejoin="round"/>',
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const quill = (x, y, a, c, edge) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0V-12" stroke="${edge}" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -8Q-9 -20 -6 -38Q-4 -47 1 -50Q7 -42 8 -28Q7 -16 0 -8Z" fill="${c}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/><path d="M0 -8Q1 -26 1 -43M0.5 -20L-6 -26M0.5 -20L6.5 -27M1 -30L-5 -36M1 -30L6 -36" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".8"/></g>`;
const ICON = {
  tanpura: icon(put(TANPURA, 12, 60, 0.47, 32)),
  bansuri: icon(bansuriArt(32, 32, 0.52, -38)),
  tabla: icon(put(TABLA, 32, 52, 0.62)),
  sitar: icon(put(SITAR, 12, 60, 0.48, 32)),
  plumes: icon(`${quill(26, 57, -27, '#58b368', '#357a43')}${quill(38, 57, 27, '#e8604f', '#a5362c')}${quill(32, 60, 0, '#3f9fd8', '#256a99')}`),
  guirlande: icon(`<path d="M8 12Q32 74 56 12" fill="none" stroke="#5f9a4f" stroke-width="3"/>${garland([8, 12], [32, 78], [56, 12], 9, 6.4)}<path d="M32 47L28 60M32 47V61M32 47L36 60" stroke="#d9455f" stroke-width="3" stroke-linecap="round"/>`),
};

// ---------- Musique (mélodies composées pour l'appli) ----------
/** Comme tune, avec « * » après une note : elle se balance lentement vers la note du dessus (andolan). */
function raga(text) {
  const names = text.trim().split(/[\s|]+/).filter((t) => t && !t.startsWith('-'));
  const notes = tune(text.replaceAll('*', ''));
  return Object.assign(notes.map((n, i) => (names[i].includes('*') ? { ...n, to: [n.midi + 0.8, n.midi, n.midi + 0.8, n.midi] } : n)), { beats: notes.beats });
}
/** Le tanpura : Pa, Sa, Sa, et Sa grave, sans fin. */
const tanpura = (beats, { step = 4, sa = 60, vel = 0.27 } = {}) => ({
  instrument: 'tanpura', vel,
  notes: Object.assign(Array.from({ length: Math.ceil(beats / step) }, (_, i) => ({ midi: sa + [-5, 0, 0, -12][i % 4], at: i * step, len: step })), { beats }),
});
const rest = (beats) => Object.assign([], { beats });
const shift = (notes, d) => Object.assign(notes.map((n) => ({ ...n, midi: n.midi + d, ...(typeof n.to === 'number' && { to: n.to + d }) })), { beats: notes.beats });
/** Une mélodie sur son bourdon, qui commence seul. */
const alone = (instrument, notes, { pulse = 0.3, lead = 4, step = 3, vel = 0.75, sa = 60 } = {}) => ({ pulse, parts: [{ instrument, notes: join(rest(lead), notes), vel }, tanpura(lead + notes.beats, { step, sa })] });

const AIR_SA = tune('C4:2 D4 E4:3 D4:2 | E4:2 G4 A4:3 G4:2 | A4 G4 E4 D4 E4:2 G4:2 | E4:2 D4 B3 C4:6');
const SARGAM = tune('C4:2 D4:2 E4:2 F4:2 G4:2 A4:2 B4:2 C5:4');

const BHAIRAV = raga('C4:3 E4 F4:2 G4:4 | Ab4*:6 G4:3 - | F4 E4 F4:2 Db4*:6 C4:4 - | G4:2 Ab4 B4 C5:5 | B4 C5 Ab4*:6 G4:2 | F4:2 E4 F4 Db4*:6 C4:6');
const SARANG = raga('B3 C4 D4:4 | F4:2 D4:2 F4 G4:4 | G4 B4 C5:4 Bb4 G4:3 | F4 G4 F4:2 D4:4 | F4 D4 B3 D4 C4:6');
const YAMAN = raga('B3:2 D4:2 E4:5 - | D4 E4 F#4 G4:4 F#4 E4:3 - | F#4 A4 B4:4 A4 G4:4 | F#4:2 E4:2 D4 E4:4 | B3:2 D4 C4:6');
/** Pour le défi : trois promenades par raga. */
const WALKS = {
  bhairav: ['C4:2 Db4*:6 C4:3 | E4:2 F4 G4:3 F4 E4 | F4:2 Db4*:6 C4:4', 'G4:2 Ab4*:6 G4:3 | F4:2 E4 F4 Db4*:6 C4:5', 'C5:3 B4 Ab4*:6 G4:2 | F4 G4 E4 F4 Db4*:6 C4:4'],
  sarang: ['B3 C4 D4:4 | F4:2 D4:3 | F4 G4:3 F4 D4:3 | B3 C4:5', 'D4 F4 G4 B4 C5:4 | Bb4:2 G4:3 | F4 G4 F4 D4:4 C4:4', 'G4:3 F4 D4:4 | F4 G4 Bb4 G4 F4 D4:3 | B3 D4 C4:5'],
  yaman: ['B3:2 D4:2 E4:5 | F#4 G4 F#4 E4:4 | D4:2 E4 D4 B3 D4 C4:5', 'E4 F#4 A4:2 B4:4 | A4 G4 F#4:2 E4:4 | D4:2 E4:2 D4 C4:5', 'C5:3 B4 A4 G4:3 | F#4:2 E4:3 | D4 E4 F#4 D4 E4:3 | D4 C4:5'],
};
const walks = Object.fromEntries(Object.entries(WALKS).map(([id, list]) => [id, list.map(raga)]));
const oneOf = (a) => a[Math.floor(Math.random() * a.length)];
const walk = (id, level, instrument = 'bansuri', which = oneOf(walks[id])) => alone(instrument, which, { pulse: [0.3, 0.27, 0.23][level], lead: 2, step: 3 });

const THEKA = theka('teental');
/** Des frappes choisies une par une : strokes('dha - na tin'). */
const strokes = (text) => { const t = text.split(' '); return Object.assign(t.flatMap((s, at) => (s === '-' ? [] : [{ midi: STROKES[s], at, len: 1 }])), { beats: t.length }); };
/** Les claquements de mains d'un tour de teental : au début des groupes 1, 2 et 4, et rien au groupe 3. */
const CLAPS = Object.assign(partStarts(TALAS.teental.parts).filter((_, i) => TALAS.teental.gestures[i] === 'frappe').map((at) => ({ midi: 45, at, len: 1 })), { beats: 16 });
const GAT = tune('G4 A4 C5 A4 G4 E4 G4:2 | E4 G4 A4 G4 E4 D4 C4:2');
const ANSWER = tune('E4 G4 A4 C5 D5 C5 A4:2 | G4 A4 G4 E4 D4 E4 C4:2');

const BHUPALI = tune('E4:4 D4 C4 A3:2 | C4 D4 E4:6 | E4 G4 A4:3 G4 E4:2 | G4~E4:3 D4 C4:4 | A3 C4 D4:2 E4~D4:4 | C4:7');
const BHUPALI_GAT = join(
  tune('E4 E4 D4 C4 D4 E4 G4:2 | E4:2 G4 A4 G4 E4 D4:2'), tune('A3 C4 D4:2 E4~D4:2 C4:2 | D4 E4 G4 E4 D4 E4 C4:2'));

/** Une phrase dite trois fois : period = sa longueur et son silence. */
const thrice = (midis, gap, from = 0) => Object.assign([0, 1, 2].flatMap((k) => midis.map((midi, j) => ({ midi, at: from + k * (midis.length + gap) + j, len: j === midis.length - 1 ? 1.6 : 0.95 }))), { beats: from + 3 * midis.length + 2 * gap + 2 });
const MOTIF = [67, 64, 62, 60]; // Pa Ga Re Sa
const START = tihaiStart({ words: MOTIF, gap: 1 });
const landing = (from) => ({ pulse: 0.3, parts: [
  { instrument: 'tabla', notes: join(THEKA, strokes('dha - - -')), vel: 0.36 },
  { instrument: 'sitar', notes: thrice(MOTIF, 1, from), vel: 0.9 },
  { instrument: 'manjira', notes: join(rest(16), hits('X---')), vel: 0.9 },
] });

/** Une phrase de la composition : seize temps écrits, dans une case de deux tours (trente-deux temps). */
const card = (text) => Object.assign(tune(text), { beats: 32 });
const firstTurn = (notes) => Object.assign([...notes], { beats: 16 });
/** L'alap : la même phrase, deux fois plus lente, avec des glissements entre les notes proches. */
const slowly = (notes) => Object.assign(notes.map((n, i) => {
  const next = notes[i + 1]?.midi;
  const near = n.len >= 2 && next != null && next !== n.midi && Math.abs(next - n.midi) <= 5;
  return { ...n, at: n.at * 2, len: n.len * 2, ...(near && { to: next }) };
}), { beats: 32 });
const COLORS = { tour: '#5f6fce', jardin: '#8a5cc4', cour: '#bd5a9a', mur: '#d9604f', banian: '#3f9455', cadran: '#cf8410' };
const COMPOSE = {
  type: 'compose', slots: 3, shape: [0, 1, 2], pulse: 0.22, tonic: 60, preview: 'sitar',
  start: 'Compose un lever de soleil !',
  slotNames: [['Alap', 'lent, sans tambour'], ['Gat', 'le tabla arrive'], ['Tihai', 'trois fois la fin']],
  ask: 'Choisis trois phrases du raga Deshkar : une pour l’alap, une pour le gat, et une dernière qui finira en tihai.',
  hint: 'Le soleil hésite… Ta dernière phrase reste en l’air ! Touche la case Tihai pour la vider, puis choisis une carte 🏠 : elle finit sur Sa, c’est-à-dire Do.',
  praise: 'Regarde ! Le soleil passe par-dessus la colline ! ☀️',
  cookLabel: '🌅 Jouer le lever du soleil', doneLabel: 'C’est mon raga ! ✨',
  layers: [['sitar', 'Sitar', '#c8702f'], ['bansuri', 'Bansuri', '#8a5cc4'], ['tabla', 'Tabla', '#bd5a9a'], ['tanpura', 'Tanpura', '#5f6fce'], ['manjira', 'Manjira', '#cf9a10']].map(([id, name, color]) => ({ id, name, color })),
  cards: [
    { id: 'rosee', name: 'Rosée', color: '#5cbdf0', home: true, notes: card('C5:2 A4 G4 A4:2 G4:2 | A4 G4 E4 G4 E4 D4 C4:2') },
    { id: 'lotus', name: 'Lotus', color: '#f08bb4', home: true, notes: card('C4 E4 G4 A4 G4:2 E4:2 | G4:2 E4 G4 A4 D5 C5:2') },
    { id: 'safran', name: 'Safran', color: '#f0a92e', home: true, notes: card('A4 A4 G4 A4 C5:2 A4:2 | G4:2 A4 G4 E4 D4 C4:2') },
    { id: 'mousson', name: 'Mousson', color: '#7d86d8', notes: card('A4 C5 D5 C5 A4:2 G4:2 | A4 C5 A4 G4 E4 G4 A4:2') },
    { id: 'paon', name: 'Paon', color: '#3fb596', notes: card('G4:2 A4 C5 D5 E5 D5 C5 | A4 C5 A4 G4 E4:2 G4:2') },
    { id: 'mangue', name: 'Mangue', color: '#ff8f5c', notes: card('C4 E4 G4:2 A4:2 G4:2 | A4 G4 E4 G4 A4 G4 E4:2') },
  ],
  // Le tihai naît tout seul des cinq dernières notes de l'enfant, dites trois fois : il part sur le 1 et retombe sur le 1.
  arrange(phrases, layers) {
    const [a, b, c] = phrases;
    const lead = layers.has('sitar') || !layers.has('bansuri') ? 'sitar' : 'bansuri';
    const end = c.slice(-5).map((n) => n.midi);
    const tihai = thrice(end, 1);
    Object.assign(tihai.at(-1), { len: 8 });
    tihai.beats = 24;
    const parts = [{ instrument: lead, notes: join(slowly(a), firstTurn(b), firstTurn(b), firstTurn(c), tihai), vel: 0.8 }];
    // La flûte répond au sitar, puis tout le monde joue ensemble.
    if (lead === 'sitar' && layers.has('bansuri')) parts.push({ instrument: 'bansuri', notes: join(rest(48), firstTurn(b), firstTurn(c), tihai), vel: 0.5 });
    const beat = Object.assign([0, 1, 2].flatMap((k) => ['na', 'na', 'te', 'na', 'dha'].map((s, j) => ({ midi: STROKES[s], at: k * 6 + j, len: 1 }))), { beats: 24 });
    if (layers.has('tabla')) parts.push({ instrument: 'tabla', notes: join(rest(32), loop(THEKA, 48), beat), vel: 0.6 });
    if (layers.has('manjira')) parts.push({ instrument: 'manjira', notes: join(rest(64), hits('X-x-x-x-X-x-x-x-'), rest(16), hits('X-------')), vel: 0.42 });
    if (layers.has('tanpura')) parts.push(tanpura(100, { vel: 0.26 }));
    return { pulse: 0.22, parts };
  },
};
const FINALE = COMPOSE.cards.slice(0, 3).map((c) => c.notes);

/** Notes de sitar : droites, ou qui glissent (option `to`). */
const PAIRS = [[60, 64], [62, 67], [64, 69], [67, 72], [64, 67], [69, 72], [62, 64], [67, 69]];
function slide(id, level) {
  const [low, high] = oneOf(level > 1 ? PAIRS.slice(2) : PAIRS.slice(0, 4));
  const way = id === 'glisse' ? oneOf(['haut', 'bas']) : id;
  const note = { droite: { midi: oneOf([low, high]) }, haut: { midi: low, to: high }, bas: { midi: high, to: low }, boucle: { midi: low, to: [high, low] } }[way];
  // Au niveau le plus haut, la note arrive au bout d'une petite phrase.
  const before = level > 1 ? tune(oneOf(['C4 D4', 'G4 E4', 'A4 G4', 'E4 D4'])) : rest(0);
  return { pulse: 0.32, parts: [{ instrument: 'sitar', notes: join(before, Object.assign([{ ...note, at: 0, len: way === 'boucle' ? 7 : 6 }], { beats: 7 })), vel: 0.95 }] };
}

export default {
  id: 'inde',
  title: 'Le palais des ragas',
  subtitle: 'Un sitar, des tambours qui parlent et une journée à remettre à l’heure',
  color: '#c94f7c',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><path d="M24 34Q15 20 24 5Q33 20 24 34Z"/><path d="M21 35Q7 29 9 12Q19 18 21 35ZM27 35Q41 29 39 12Q29 18 27 35Z"/><path d="M19 37Q4 38 1 24Q13 24 19 37ZM29 37Q44 38 47 24Q35 24 29 37Z"/></g><path d="M8 43q4 -4 8 0t8 0t8 0t8 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  intro: 'Au palais des ragas, chaque moment du jour a sa musique. Mais ce matin, quelqu’un a chanté un raga du soir… et le soleil ne sait plus l’heure qu’il est ! Il attend derrière la colline. {ami} et toi, vous allez remettre la journée en musique.',
  outro: 'Le soleil a retrouvé l’heure, et la journée avance de nouveau, du matin jusqu’aux étoiles. Tu peux rejouer chaque étape, et composer un autre lever de soleil quand tu veux.',
  // Le tanpura ne s'arrête pas ; la flûte ou le sitar s'y promènent, avec le raga du moment.
  music: {
    level: 0.8, mode: 'indeBhairav', tonic: 60, bar: 16, pulse: 0.3, steady: true, rest: [4, 9], leads: [['bansuri', 0.26], ['sitar', 0.4]], kinds: ['calme', 'seul', 'duo'],
    ostinato: [{ instrument: 'tanpura', vel: 0.2, octave: -12, cell: '5:4 8:4 8:4 1:4' }],
    cells: ['1:3 3 4:2 5:7', '6~5:7 5:5', '4 3 4:2 2~1:7 1:5', '5:2 6 7 8:8', '7 8 6~5:6 5:5', '4:2 3 4 2~1:6 1:6', '3:2 4 5:3 4 3:5', '0:2 2~1:6 1:6'],
    steps: {
      jardin: { mode: 'indeYaman', leads: [['bansuri', 0.28]], cells: ['0:2 2:2 3:8', '2 3 4 5:4 4 3:6', '4 6 7:5 6 5:4', '4:2 3:2 2 3:8', '0:2 2 1:8', '8:3 7 6 5:3 4:2 3:5', '3:2 2 0 2 1:8'] },
      cour: { leads: [['sitar', 0.4], ['bansuri', 0.24]], ostinato: [{ instrument: 'tanpura', vel: 0.2, octave: -12, cell: '5:4 8:4 8:4 1:4' }, { instrument: 'tabla', vel: 0.07, hits: 'X---x---X-----x-' }] },
      mur: { mode: 'indeBhupali', leads: [['sitar', 0.42]], ostinato: [{ instrument: 'tanpura', vel: 0.2, octave: -12, cell: '4:4 6:4 6:4 1:4' }], cells: ['3:4 2 1 0:4', '1 2 3:8', '3 4 5:4 4 3:5', '4~3:5 2 1:7', '0 1 2:3 3~2:4 1:6', '6:4 5 4 3:6', '5 6 7:4 6 5:5'] },
      banian: { mode: 'indeBhupali', leads: [['bansuri', 0.28], ['sitar', 0.4]], kinds: ['trois', 'seul', 'calme'], ostinato: [{ instrument: 'tanpura', vel: 0.2, octave: -12, cell: '4:4 6:4 6:4 1:4' }], cells: ['4 3 2 1:5', '3:2 2 3 4:6', '3 4 5:4 4 3:5', '6 5 4 3:2 1:5', '5 6 5:2 4:6', '0 1 2:2 1:6'] },
      cadran: { mode: 'indeBhupali', leads: [['sitar', 0.42], ['bansuri', 0.26], ['sarangi', 0.12]], kinds: ['seul', 'duo', 'calme'], ostinato: [{ instrument: 'tanpura', vel: 0.2, octave: -12, cell: '4:4 6:4 6:4 1:4' }], cells: ['5:4 4 5 6:5', '4:2 5 6 5~4:6', '6:3 5 4:2 3:5', '3 4 5:2 4 3 2 1:6', '7 6 5:4 4:5', '4 3 2:2 1:7'] },
    },
  },
  bag: 'Dans la malle aux ragas',
  replayLabel: '🎶 Écouter mon lever de soleil',
  reward: { accessory: 'indeGuirlande', name: 'Guirlande de fête', text: 'Une guirlande d’œillets d’Inde, comme aux fêtes et aux mariages en Inde. Et devine : malgré leur nom, ces fleurs viennent d’Amérique ! {ami} peut la porter aussi.' },

  // .map-before : la nuit qui n'en finit pas ; .map-after : la journée dorée.
  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="680" height="340" fill="#bfe8f3"/><path d="M0 70Q170 50 340 72T680 60V200H0Z" fill="#ffe9b8"/>
    <g class="map-before"><rect width="680" height="340" fill="#3f479f"/><path d="M0 84Q170 62 340 86T680 72V200H0Z" fill="#5c5bb4"/><circle cx="452" cy="128" r="66" fill="#ffd98a" opacity=".22"/><circle cx="452" cy="128" r="42" fill="#ffd98a" opacity=".5"/><circle cx="452" cy="128" r="26" fill="#ffcf6a"/></g>
    <g class="map-after">${sun(452, 62, 27)}</g>
    <path d="M0 148Q120 104 236 134T440 120T680 132V340H0Z" fill="#b9d08c"/>
    <path d="M0 186Q150 156 320 180T680 168V340H0Z" fill="#a5c877"/>
    <path d="M0 226Q170 200 350 222T680 212V340H0Z" fill="#c3d98a"/>
    <path d="M0 292Q170 262 350 288T680 274V340H0Z" fill="#8fbf6e"/>
    ${sundial(584, 190, 0.82)}
    <g transform="translate(336 214)"><path d="M-112 0V-46H112V0Z" fill="#f3b39d" stroke="#bf7560" stroke-width="2"/>${dome(0, -72, 25)}<path d="M-46 0V-72H46V0Z" fill="#f7c2ae" stroke="#bf7560" stroke-width="2"/><path d="M-116 -46H-46M46 -46H116M-50 -72H50" stroke="#fff3e4" stroke-width="5" stroke-linecap="round"/>${[-94, -74, -57, 57, 74, 94].map((x) => arch(x, -10, 11, 24, '#8f4f5c')).join('')}${arch(0, 0, 30, 46, '#7d4258', '#fff3e4')}${[-32, 32].map((x) => arch(x, -26, 12, 26, '#8f4f5c')).join('')}<path d="M-20 -56H20" stroke="#bf7560" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/>${kiosk(-98, -48, 0.42)}${kiosk(98, -48, 0.42)}${kiosk(-36, -74, 0.27)}${kiosk(36, -74, 0.27)}</g>
    <g transform="translate(40 240)"><path d="M-19 0L-15 -112H15L19 0Z" fill="#f7c2ae" stroke="#bf7560" stroke-width="2"/><path d="M-17 -34H17M-16.2 -72H16.2" stroke="#fff3e4" stroke-width="4"/>${arch(0, -80, 13, 26, '#7d4258')}${arch(0, -42, 13, 24, '#7d4258')}${arch(0, 0, 14, 27, '#7d4258')}${kiosk(0, -114, 0.6)}</g>
    <path d="M206 316Q212 296 272 296T338 316Q330 334 272 334T206 316Z" fill="#69bfe0" stroke="#e9dcae" stroke-width="4"/>${ripples([[228, 316], [292, 324], [300, 308]], 0.75)}${lotus(256, 314, 0.7)}${lotus(284, 322, 0.5, '#fff0f5')}${lotus(316, 314, 0.45)}
    ${banyan(466, 322, 0.84)}
    ${bush(18, 322, 0.9)}${bush(124, 330, 0.7)}${bush(386, 334, 0.7)}${bush(560, 326, 0.75)}${bush(660, 318, 1)}${bush(178, 226, 0.42, '#5aa468')}${bush(478, 214, 0.42, '#5aa468')}
    <rect class="map-before" width="680" height="340" fill="#8096ee" style="mix-blend-mode:multiply"/><g class="map-before">${stars([[34, 30], [92, 62, 1.3], [148, 26, 2], [206, 56, 1.3], [262, 24], [330, 40, 2], [400, 26, 1.3], [520, 40], [560, 22, 2], [620, 58, 1.3], [656, 26]])}<path d="M116 20a19 19 0 1 0 17 28a15 15 0 1 1 -17 -28Z" fill="#fff3c4"/><g fill="#ffe08a"><circle cx="40" cy="146" r="2.6"/><circle cx="336" cy="188" r="4"/><circle cx="304" cy="176" r="2"/><circle cx="368" cy="176" r="2"/></g></g>
    <g fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"><path d="M108 266Q144 280 186 275"/><path d="M228 266Q262 260 288 248"/><path d="M330 247Q352 264 380 269"/><path d="M422 262Q458 232 504 229"/><path d="M544 230Q576 232 602 224"/></g></svg>`,

  steps: [
    {
      id: 'tour', name: 'La tour d’avant l’aube', learn: 'le tanpura et la note Sa', pos: [13, 76], ambience: 'indeTour', color: COLORS.tour,
      scene: `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="#363c86"/><path d="M0 120Q170 92 340 118T680 110V240H0Z" fill="#4f50a4"/>${stars([[100, 96], [128, 70, 1.3], [232, 84, 1.3], [250, 118], [214, 128, 1.3], [322, 76, 2], [352, 104, 1.3], [372, 74], [334, 132, 1.3], [436, 88], [462, 122, 1.3], [424, 134, 1.3], [556, 80], [578, 112, 1.3]])}<path d="M462 62a17 17 0 1 0 15 25a13 13 0 1 1 -15 -25Z" fill="#fff3c4"/><path d="M0 172Q130 142 260 164T500 154T680 164V240H0Z" fill="#454a96"/>${arcade('', '#6b5a9c', '#4a3f78', [112, 226, 340, 454, 568], '')}<rect y="194" width="680" height="46" fill="#554783"/><path d="M0 196H680" stroke="#8f7cc0" stroke-width="5"/><ellipse cx="340" cy="222" rx="112" ry="14" fill="#a8476e"/><ellipse cx="340" cy="222" rx="96" ry="10.5" fill="none" stroke="#ffd98a" stroke-width="2.6" stroke-dasharray="2 7" stroke-linecap="round"/>${put(TANPURA, 346, 222, 1.12, 8)}<g><path d="M390 214H410L406 222H394Z" fill="#d99a4a" stroke="#8d5a1c" stroke-width="1.6"/><circle cx="400" cy="206" r="12" fill="#ffd98a" opacity=".35"/><path d="M400 214Q393 206 400 196Q407 206 400 214Z" fill="#ffcf5a"/></g></svg>`,
      who: { creature: mogra, role: 'la petite éléphante du tanpura' },
      story: [
        'Mmmmm… Oh, bonjour ! Enfin, bonne nuit ! Enfin… je ne sais plus. Je suis Mogra, et je fais « mmmm » toute la journée. C’est mon métier.',
        'D’habitude, je chante avant l’aube, et le soleil arrive tranquillement. Mais ce matin, quelqu’un a chanté un air du soir ! Le soleil s’est arrêté net.',
        'Pour remettre de l’ordre, commençons par une note qui ne bouge pas. On s’y pose comme sur un gros coussin. Tu l’entends ?',
      ],
      discover: {
        title: 'Le bourdon et le Sa',
        text: 'Le tanpura ne joue pas de mélodie : on pince ses quatre cordes l’une après l’autre, sans s’arrêter. C’est le bourdon. Il répète surtout une note, qu’on appelle « Sa ». C’est la maison : on part se promener, puis on revient. En Inde, on chante Sa, Re, Ga, Ma, Pa, Dha, Ni, comme nous Do, Ré, Mi, Fa, Sol, La, Si.',
        demos: [
          { label: 'Le tanpura', score: { pulse: 0.3, parts: [tanpura(24, { step: 3, vel: 0.85 })] } },
          { label: 'Sa Re Ga Ma…', score: alone('indeVoix', SARGAM, { pulse: 0.32, lead: 3 }) },
          { label: 'La mélodie toute seule', score: { pulse: 0.32, parts: [{ instrument: 'indeVoix', notes: AIR_SA }] } },
          { label: 'Avec le tanpura', score: alone('indeVoix', AIR_SA, { pulse: 0.32, lead: 6 }) },
          { label: 'Le Sa déménage !', score: alone('bansuri', shift(AIR_SA, 5), { pulse: 0.32, lead: 6, sa: 65 }) },
        ],
        pads: { instrument: 'indeVoix', midis: [60, 62, 64, 65, 67, 69, 71, 72], drone: [48, 55, 60], text: 'Allume le bourdon, et promène-toi. Sur quelle note te sens-tu à la maison ?' },
        truth: 'En Inde, le Sa n’a pas de hauteur fixe : chaque musicien le pose là où sa voix ou son instrument est à l’aise. Ici, nous l’avons posé sur Do. Le tanpura le répète du début à la fin, et tout le monde s’accorde sur lui.',
        legendTitle: '🪷 Dans la religion hindoue…',
        legend: 'Sarasvati est la déesse du savoir et de la musique. On la représente avec la vina, un instrument à cordes, et avec des livres. Chaque année, on lui dédie une fête : ce jour-là, certains petits apprennent à tracer leurs premières lettres.',
      },
      challenge: {
        type: 'echo', skill: 'listening', instrument: 'indeVoix',
        start: 'Mogra chante, et tu réponds !',
        hint: 'Presque ! Réécoute le nom que je chante : Sa, Re, Ga… Il est écrit sur la note.',
        pads: [[60, 62, 64], [60, 62, 64, 67], [60, 62, 64, 65, 67, 69]],
        lengths: [[2, 3, 3], [3, 3, 4, 4], [4, 4, 5, 5]],
      },
      win: 'Mmmmerveilleux ! Regarde, tout au bord du ciel : la nuit devient un petit peu moins noire.',
      souvenir: { id: 'tanpura', listen: 0, name: 'Le tanpura', icon: ICON.tanpura, text: 'Quatre cordes, et une seule idée : ne jamais quitter la maison.' },
    },
    {
      id: 'jardin', name: 'Le jardin aux lotus', learn: 'le raga, une musique pour chaque moment du jour', pos: [30.5, 80], ambience: 'indeLotus', color: COLORS.jardin,
      scene: scene('#54499a', '#7f62ad', '#5b5a92', '#4c7480', `<path d="M96 240Q120 200 340 198T584 240Z" fill="#6d8fcf"/>${ripples([[196, 226], [296, 214], [398, 224], [470, 230], [250, 234]], 0.5)}${kiosk(340, 200, 1.9, '#f3dfee', '#9a7ab5', '#fbeaf6')}${bansuriArt(340, 178, 0.72, -14)}${lotus(300, 226, 1.15)}${lotus(384, 232, 1.2, '#fff0f5')}${lotus(196, 218, 0.8)}${lotus(488, 218, 0.8)}${bush(40, 226, 1.3, '#3f7f6a')}${bush(642, 224, 1.3, '#3f7f6a')}${bush(140, 200, 0.7, '#3f7f6a')}${bush(548, 198, 0.7, '#3f7f6a')}`, stars(NIGHT, '#efe2ff')),
      who: { creature: nilam, role: 'le paon du jardin' },
      story: [
        'Attends, ne regarde pas encore… Voilà, toutes mes plumes sont bien en place. Tu peux admirer ! Je suis Nilam, et je joue de la bansuri, la flûte de bambou.',
        'Ici, chaque musique a son heure. Le raga Bhairav chante au lever du jour. Le raga Yaman, quand on allume les lampes.',
        'Et ce matin, j’ai tout entendu : quelqu’un a chanté un raga du soir. Trois fois de suite ! Qui ferait une chose pareille ? Rangeons déjà chaque raga à sa place.',
      ],
      discover: {
        title: 'Qu’est-ce qu’un raga ?',
        text: 'Une gamme, c’est une liste de notes. Un raga, c’est une façon de s’y promener : des notes préférées, de petits chemins, des notes qui tremblent doucement… et un moment du jour. Rien n’est écrit d’avance : les musiciens inventent la promenade en jouant. Cela s’appelle improviser.',
        demos: [
          { label: 'Les notes de Bhairav', score: alone('bansuri', modeTune('indeBhairav', 60, '1:2 2:2 3:2 4:2 5:2 6:2 7:2 8:4'), { pulse: 0.28, lead: 3 }) },
          { label: '🌅 Bhairav, à l’aube', score: alone('bansuri', BHAIRAV, { pulse: 0.27, lead: 3 }) },
          { label: '☀️ Sarang, vers midi', score: alone('bansuri', SARANG, { pulse: 0.27, lead: 3 }) },
          { label: '🌙 Yaman, quand vient la nuit', score: alone('bansuri', YAMAN, { pulse: 0.3, lead: 3 }) },
        ],
        pads: { instrument: 'bansuri', midis: [60, 62, 64, 66, 67, 69, 71, 72], drone: [48, 55, 60], text: 'Voici les notes de Yaman. Allume le bourdon, et cherche celle qui brille autrement que dans la gamme de Do : c’est Fa♯ !' },
        truth: 'Dans la musique classique de l’Inde du Nord, la tradition donne à chaque raga son moment : Bhairav à l’aube, Yaman au début de la nuit. L’Inde est immense, et on y prie de bien des façons. Dans cette musique, des hindous ont appris avec des maîtres musulmans, et des musulmans avec des maîtres hindous.',
        legendTitle: '🪷 Dans la religion hindoue…',
        legend: 'Krishna est un dieu très aimé. On raconte qu’il gardait les vaches en jouant de la flûte. Sa musique était si belle que tout le monde s’approchait : les gardiennes de troupeaux, les animaux, et même les oiseaux.',
      },
      challenge: {
        type: 'quiz', skill: 'listening', icon: ICON.bansuri, goal: 4,
        start: 'À chaque raga son moment !',
        ask: 'À quel moment du jour va cette musique ?',
        hint: 'À l’aube, des notes tremblent, juste au-dessus de la maison. Le soir, la mélodie s’ouvre et brille. Réécoute les exemples !',
        choices: (level) => [
          { id: 'bhairav', label: 'L’aube 🌅', sub: 'raga Bhairav', color: '#f0a92e' },
          ...(level > 0 ? [{ id: 'sarang', label: 'Midi ☀️', sub: 'raga Sarang', color: '#6fbf73' }] : []),
          { id: 'yaman', label: 'Le soir 🌙', sub: 'raga Yaman', color: '#7d86d8' },
        ],
        compare: (level) => [
          { label: '🌅 Aube', score: walk('bhairav', 1, 'bansuri', walks.bhairav[0]) },
          ...(level > 0 ? [{ label: '☀️ Midi', score: walk('sarang', 1, 'bansuri', walks.sarang[0]) }] : []),
          { label: '🌙 Soir', score: walk('yaman', 1, 'bansuri', walks.yaman[0]) },
        ],
        question(level) {
          const answer = oneOf(level > 0 ? ['bhairav', 'sarang', 'yaman'] : ['bhairav', 'yaman']);
          return { answer, score: walk(answer, level, level > 1 ? oneOf(['bansuri', 'sarangi', 'sitar']) : 'bansuri') };
        },
      },
      win: 'Magnifique ! Presque autant que moi. Et regarde le ciel : il devient violet !',
      souvenir: { id: 'bansuri', listen: 3, name: 'La bansuri', icon: ICON.bansuri, text: 'Un simple bambou percé de trous, et beaucoup de souffle.' },
    },
    {
      id: 'cour', name: 'La cour des tambours', learn: 'le tabla et le tala, un rythme qui tourne', pos: [45.5, 70], ambience: 'indeCour', color: COLORS.cour,
      scene: `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="#9a6cb0"/><path d="M0 120Q170 100 340 124T680 116V240H0Z" fill="#c98bb4"/><path d="M0 164Q170 140 340 162T680 154V240H0Z" fill="#8f6ea6"/>${kiosk(340, 170, 0.8, '#e3b8d4', '#9a6596', '#efcfe2')}${arcade('', '#d98a9c', '#a3546f', [112, 226, 340, 454, 568], '')}${[55, 169, 283, 397, 511, 625].map((x) => `<circle cx="${x}" cy="58" r="8" fill="#ffe3c4" stroke="#a3546f" stroke-width="1.8"/><circle cx="${x}" cy="58" r="3" fill="#a3546f"/>`).join('')}${swag(283, 397, 30, 9, 9, 6)}${swag(169, 283, 30, 9, 9, 6)}${swag(397, 511, 30, 9, 9, 6)}<rect y="194" width="680" height="46" fill="#b8647c"/><path d="M0 196H680" stroke="#f3b9bd" stroke-width="5"/><g fill="none" stroke="#f3b9bd" stroke-width="2.2" opacity=".7"><ellipse cx="340" cy="219" rx="150" ry="17"/><ellipse cx="340" cy="219" rx="128" ry="13" stroke-dasharray="3 8" stroke-linecap="round"/></g><ellipse cx="340" cy="220" rx="86" ry="11" fill="#5a4f9c"/><ellipse cx="340" cy="220" rx="74" ry="8" fill="none" stroke="#ffd98a" stroke-width="2.2" stroke-dasharray="2 6" stroke-linecap="round"/>${put(TABLA, 341, 219, 1.22)}</svg>`,
      who: { creature: gili, role: 'l’écureuil du tabla' },
      story: [
        'Dha dhin dhin dha ! Pardon, je parle tabla. Moi, c’est Gili ! J’ai deux tambours, dix doigts, et beaucoup trop d’énergie !',
        'Chaque frappe a un nom : dha, dhin, na, tin… On les récite avant de les jouer. Quand ta bouche sait le rythme, tes mains le savent presque !',
        'Et mon rythme tourne comme une roue : seize temps, et hop, on revient au premier. Bats des mains avec moi, pour que la roue du jour redémarre !',
      ],
      discover: {
        title: 'Le tala, un rythme qui tourne',
        text: 'Un tala est un rythme qui revient en boucle. Le plus connu, teental, compte seize temps : quatre groupes de quatre. On le suit avec les mains. On frappe au début des groupes 1, 2 et 4. Au début du groupe 3, on retourne la main ouverte, sans bruit : c’est le geste vide. Juste après, le gros tambour se repose !',
        demos: [
          { label: 'Petit tambour, gros tambour', score: { pulse: 0.3, parts: [{ instrument: 'tabla', notes: strokes('na - na - tin - tin - - ge - ge - - dha - - dhin - -'), vel: 0.95 }] } },
          { label: 'Dha dhin dhin dha…', score: { pulse: 0.36, parts: [{ instrument: 'tabla', notes: join(THEKA, THEKA, strokes('dha - -')), vel: 0.9 }] } },
          { label: 'Avec les mains', score: { pulse: 0.36, parts: [{ instrument: 'tabla', notes: join(THEKA, THEKA, strokes('dha - -')), vel: 0.6 }, { instrument: 'indeMains', notes: join(CLAPS, CLAPS, hits('X--')), vel: 0.8 }] } },
          { label: 'Avec le sitar', score: { pulse: 0.26, parts: [{ instrument: 'sitar', notes: join(GAT, GAT, ANSWER, GAT, tune('C4:4')), vel: 0.85 }, { instrument: 'tabla', notes: join(loop(THEKA, 64), strokes('dha - - -')), vel: 0.55 }, tanpura(66, { vel: 0.24 })] } },
        ],
        pads: { instrument: 'tabla', midis: [STROKES.ge, STROKES.na, STROKES.tin, STROKES.dha, STROKES.dhin], text: 'Ge : la main gauche, sur le gros tambour. Na et Tin : la main droite, sur le petit. Et les deux ensemble ? Ge + Na = Dha, Ge + Tin = Dhin !' },
        truth: 'Sur chacun des deux tambours du tabla, il y a une pastille noire et épaisse. Le savant indien C. V. Raman, prix Nobel de physique, a montré que ces tambours pouvaient chanter de vraies notes, presque comme une corde. La pastille y est pour beaucoup !',
        legendTitle: '🪷 Dans la religion hindoue…',
        legend: 'On représente souvent le dieu Shiva en train de danser dans un cercle de flammes. Dans une de ses mains, il tient le damaru, un petit tambour en forme de sablier : c’est le son qui fait naître le monde.',
      },
      challenge: {
        type: 'indeTala', skill: 'reading',
        start: 'Deux gestes : je frappe, ou geste vide !',
        hint: 'Tu y es presque ! Fais ton geste juste quand la lumière arrive sur la main.',
        rounds: [
          [{ tala: 'teental', pulse: 0.46, turns: 1 }, { tala: 'teental', pulse: 0.42, turns: 2 }, { tala: 'teental', pulse: 0.38, turns: 2, tune: GAT }],
          [{ tala: 'teental', pulse: 0.42, turns: 1, hide: true }, { tala: 'teental', pulse: 0.36, turns: 2, hide: true, tune: GAT }, { tala: 'jhaptal', pulse: 0.42, turns: 2 }],
          [{ tala: 'teental', pulse: 0.32, turns: 2, hide: true, tune: GAT }, { tala: 'jhaptal', pulse: 0.38, turns: 2, hide: true }, { tala: 'rupak', pulse: 0.42, turns: 3, hide: true }],
        ],
      },
      win: 'Dha ! Dha ! DHA ! Elle tourne, la roue tourne ! Et le ciel est tout rose !',
      souvenir: { id: 'tabla', listen: 1, name: 'Le tabla', icon: ICON.tabla, text: 'Deux tambours qui savent parler : dha dhin dhin dha !' },
    },
    {
      id: 'mur', name: 'Le mur tout chaud', learn: 'le sitar et les notes qui glissent', pos: [59, 79.5], ambience: 'indeMur', color: COLORS.mur,
      scene: `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="#e894a4"/><path d="M0 60Q170 40 340 62T680 54V240H0Z" fill="#f3b1a6"/><path d="M0 46H680V200H0Z" fill="#ef9f7c"/><path d="M0 46H680" stroke="#fff0dc" stroke-width="8"/><g fill="#fff0dc" stroke="#c06b50" stroke-width="1.6">${Array.from({ length: 18 }, (_, i) => `<path d="M${i * 40 - 12} 44V30Q${i * 40 - 12} 20 ${i * 40} 14Q${i * 40 + 12} 20 ${i * 40 + 12} 30V44Z"/>`).join('')}</g><g stroke="#c06b50" stroke-width="2" opacity=".28"><path d="M0 84H680M0 122H680M0 160H680M40 48V84M120 48V84M560 48V84M640 48V84M80 84V122M600 84V122M40 122V160M640 122V160M80 160V198M600 160V198"/></g>${[188, 492].map((x) => `${arch(x, 176, 84, 112, '#c96a55', '#fff0dc')}<g stroke="#fff0dc" stroke-width="3.4" opacity=".92"><path d="M${x - 36} 116L${x + 24} 176M${x - 36} 142L${x - 2} 176M${x - 20} 100L${x + 36} 156M${x} 90L${x + 36} 126M${x + 36} 116L${x - 24} 176M${x + 36} 142L${x + 2} 176M${x + 20} 100L${x - 36} 156M${x} 90L${x - 36} 126"/></g>`).join('')}<ellipse cx="352" cy="136" rx="62" ry="66" fill="#ffd3a0" opacity=".55"/><rect y="198" width="680" height="42" fill="#c96f57"/><path d="M0 200H680" stroke="#ffd9b8" stroke-width="5"/>${put(SITAR, 344, 221, 1.3, 7)}${bush(262, 226, 0.7)}${bush(428, 228, 0.7)}${bush(36, 230, 1.2)}${bush(646, 230, 1.2)}</svg>`,
      who: { creature: chipi, role: 'le gecko du sitar' },
      story: [
        'Pssst… En haut ! Non, plus haut. Ne bouge pas, je descends… Voilà ! Je suis Chipi, et j’habite sur ce mur. Il garde encore la chaleur d’hier.',
        'Un gecko ne glisse jamais. Jamais ! Mes doigts collent partout. Alors, quand j’ai envie de glisser… je prends mon sitar.',
        'On pince la corde, on la tire sur le côté, et la note s’étire comme un chat au réveil. Écoute bien !',
      ],
      discover: {
        title: 'Le meend, un toboggan entre deux notes',
        text: 'Au piano, on passe d’une note à l’autre comme sur des marches. Au sitar, on tire la corde sur le côté, et la note glisse sans marche, comme sur un toboggan. Ce glissement s’appelle le meend. D’autres cordes, cachées dessous, se mettent à vibrer toutes seules : c’est pour cela que le sitar brille !',
        demos: [
          { label: 'Deux notes, deux marches', score: { pulse: 0.32, parts: [{ instrument: 'sitar', notes: tune('E4:3 G4:4 - | A4:3 G4:5'), vel: 0.95 }] } },
          { label: 'Les mêmes, en glissant', score: { pulse: 0.32, parts: [{ instrument: 'sitar', notes: tune('E4~G4:7 - | A4~G4:8'), vel: 0.95 }] } },
          { label: 'Bhupali, un raga du soir', score: alone('sitar', BHUPALI, { pulse: 0.28, lead: 4, vel: 0.9 }) },
          { label: 'Avec le tabla', score: { pulse: 0.27, parts: [{ instrument: 'sitar', notes: join(BHUPALI_GAT, BHUPALI_GAT, tune('C4:4')), vel: 0.78 }, { instrument: 'tabla', notes: join(loop(THEKA, 64), strokes('dha - - -')), vel: 0.5 }, tanpura(66, { vel: 0.24 })] } },
        ],
        pads: { instrument: 'sitar', midis: [60, 62, 64, 67, 69, 72], drone: [48, 55, 60], text: 'Cinq notes seulement, puis Do revient : c’est Bhupali. Avec ces notes-là, toutes les promenades sont jolies. Essaie !' },
        truth: 'Un sitar a une vingtaine de cordes ! On en joue six ou sept, et les autres leur répondent toutes seules. Sa caisse est une grosse courge séchée. Ravi Shankar l’a fait aimer dans le monde entier, et les Beatles en ont joué aussi.',
        legend: 'Tansen était le grand musicien de l’empereur Akbar. Un soir, dit-on, il chanta le raga Dipak, et toutes les lampes du palais s’allumèrent ! Il fallut vite chanter un raga de la pluie pour rafraîchir tout le monde.',
      },
      challenge: {
        type: 'quiz', skill: 'intervals', icon: ICON.sitar, goal: 4,
        start: 'Suis la note sur le toboggan !',
        ask: 'Que fait la dernière note du sitar ?',
        hint: 'Suis la note avec ton doigt dans l’air, jusqu’au bout : est-ce qu’il bouge ?',
        choices: (level) => (level === 0 ? [
          { id: 'droite', label: 'Elle reste droite ➡', color: '#5cbdf0' },
          { id: 'glisse', label: 'Elle glisse 〰', color: '#f0a92e' },
        ] : [
          { id: 'haut', label: 'Elle glisse vers l’aigu ⤴', color: '#f0a92e' },
          { id: 'droite', label: 'Elle reste droite ➡', color: '#5cbdf0' },
          { id: 'bas', label: 'Elle glisse vers le grave ⤵', color: '#6fbf73' },
          ...(level > 1 ? [{ id: 'boucle', label: 'Elle va et revient 🔄', color: '#b197fc' }] : []),
        ]),
        question(level) {
          const answer = oneOf([['droite', 'glisse'], ['haut', 'droite', 'bas'], ['haut', 'droite', 'bas', 'boucle']][level]);
          return { answer, score: slide(answer, level) };
        },
      },
      win: 'Quelle glissade ! Au fait… celui qui a chanté le raga du soir, ce matin, est passé par ici. Il était vert. Et très bavard.',
      souvenir: { id: 'sitar', listen: 2, name: 'Le sitar', icon: ICON.sitar, text: 'Un long manche, une grosse courge, et des cordes qui brillent.' },
    },
    {
      id: 'banian', name: 'Le grand banian', learn: 'le tihai, une phrase dite trois fois', pos: [77, 67], ambience: 'indeBanian', color: COLORS.banian,
      scene: scene('#f7b08e', '#ffd0a0', '#c9a07e', '#a9b06c', `${banyan(340, 214, 1.62, '#6aa862', '#548f53')}${swag(262, 340, 116, 10, 8, 6)}${swag(340, 418, 116, 10, 8, 6)}<g><path d="M300 98V176M380 98V176" stroke="#c98a3a" stroke-width="3"/><path d="M294 176H386V184H294Z" fill="#d9455f" stroke="#8f2f48" stroke-width="2" stroke-linejoin="round"/></g>${['#58b368', '#3f9fd8', '#e8604f'].map((c, i) => `<g transform="translate(${316 + i * 24} 172) scale(.78)">${quill(0, 6, (i - 1) * 8, c, '#4a5a4a')}</g>`).join('')}${bush(46, 228, 1.2, '#6a9a4f')}${bush(636, 228, 1.2, '#6a9a4f')}${bush(196, 230, 0.8, '#6a9a4f')}${bush(486, 230, 0.8, '#6a9a4f')}`),
      who: { creature: mitou, role: 'la perruche qui répète tout' },
      story: [
        'Bonjour ! Bonjour ! Bonjour ! Moi, c’est Mitou, Mitou, Mitou ! Je répète tout trois fois. C’est plus fort que moi, que moi, que moi !',
        'Bon… je t’avoue tout. Hier soir, j’ai entendu Bhupali. C’était si beau ! Alors ce matin, je l’ai répété. Très fort. Oups, oups, oups…',
        'Pour me faire pardonner, je prépare un tihai : la même phrase trois fois, et la toute dernière note tombe pile sur le premier temps. Tu m’aides à trouver où commencer ?',
      ],
      discover: {
        title: 'Le tihai',
        text: 'Pour bien finir un morceau, on joue une petite phrase trois fois, avec le même silence entre chaque fois. Le secret : la toute dernière note doit tomber pile sur le temps 1 du tour suivant. Ce temps 1 s’appelle le sam. C’est comme faire trois bonds… et atterrir juste sur l’étoile !',
        demos: [
          { label: 'La phrase', score: { pulse: 0.3, parts: [{ instrument: 'sitar', notes: tune('G4 E4 D4 C4:3'), vel: 0.9 }] } },
          { label: 'Trois fois', score: { pulse: 0.3, parts: [{ instrument: 'sitar', notes: thrice(MOTIF, 1), vel: 0.9 }] } },
          { label: 'Pile sur l’étoile ! ⭐', score: landing(START) },
          { label: 'Raté, un temps trop tard…', score: landing(START + 1) },
        ],
        truth: 'Le sam est le rendez-vous de tous les musiciens : après avoir improvisé chacun de leur côté, ils s’y retrouvent. On peut même faire un tihai de tihais : la phrase revient alors neuf fois ! Cela s’appelle un chakradar.',
        legendTitle: '🪷 Dans la religion hindoue…',
        legend: 'La déesse Parvati façonna un jour un petit garçon, qu’elle aima aussitôt comme son fils. Après un malentendu avec le dieu Shiva, l’enfant reçut une tête d’éléphant : c’est Ganesh. Beaucoup d’hindous le prient avant de commencer quelque chose, car il écarte les obstacles.',
      },
      challenge: {
        type: 'indeTihai', skill: 'intervals', pulse: 0.3,
        start: 'Trois fois, et pile sur l’étoile !',
        rounds: [
          [{ words: ['ta', 'DHA'], midis: [62, 60], gap: 1, show: 'tout' }, { words: ['ti', 'ra', 'DHA'], midis: [64, 62, 60], gap: 1, show: 'tout' }, { words: ['ta', 'ki', 'DHA'], midis: [67, 64, 60], gap: 2, show: 'une' }],
          [{ words: ['ta', 'ka', 'ti', 'DHA'], midis: [67, 64, 62, 60], gap: 1, show: 'une' }, { words: ['ti', 'ra', 'DHA'], midis: [57, 62, 60], gap: 0, show: 'une' }, { words: ['na', 'DHA'], midis: [67, 60], gap: 3, show: 'une' }],
          [{ words: ['ta', 'ka', 'ti', 'DHA'], midis: [69, 67, 64, 60], gap: 0, show: 'rien' }, { words: ['ti', 'ra', 'DHA'], midis: [69, 74, 72], gap: 3, show: 'rien' }, { words: ['ta', 'ka', 'di', 'mi', 'DHA'], midis: [69, 67, 64, 62, 60], gap: 1, show: 'rien' }],
        ],
      },
      win: 'Pile ! Pile ! PILE ! Le soleil a cligné de l’œil, de l’œil, de l’œil !',
      souvenir: { id: 'plumes', listen: 2, name: 'Les trois plumes', icon: ICON.plumes, text: 'Une fois, deux fois, trois fois… et pile sur l’étoile !' },
    },
    {
      id: 'cadran', name: 'Le grand cadran solaire', learn: 'l’alap, le gat et le tihai d’un raga du matin', pos: [91, 65], ambience: 'indeCadran', color: COLORS.cadran,
      scene: scene('#ffd58a', '#ffe9b4', '#e9b478', '#c3b968', `${sundial(340, 214, 1.36, '#f9cda6', '#e3a27c')}${bush(48, 228, 1.3, '#7fa652')}${bush(632, 228, 1.3, '#7fa652')}${bush(214, 232, 0.8, '#7fa652')}${bush(470, 232, 0.8, '#7fa652')}`, sun(378, 122, 40)),
      who: { creature: kesar, role: 'le tigreau, gardien des heures' },
      story: [
        'Grrr ! Pardon : « grrr », en tigre, ça veut dire bonjour. Je suis Kesar, et je garde le grand cadran solaire. Sans soleil, il ne sert pas à grand-chose…',
        'Mitou t’a tout raconté ? Ce n’est pas grave. Bhupali, le soir, et Deshkar, le matin, ont exactement les mêmes cinq notes. Moi aussi, je les confonds !',
        'Mais Deshkar se promène plus haut, vers la lumière. Compose-moi un raga du matin, et le soleil saura enfin l’heure qu’il est.',
      ],
      discover: {
        title: 'Alap, gat, tihai',
        text: 'D’abord l’alap : le sitar se promène seul, lentement, sans tambour, pour présenter le raga. Puis le gat : un air bien rythmé, et le tabla entre dans la danse. Pour finir, le tihai : trois fois la même phrase, et tout le monde atterrit ensemble sur le Sa.',
        demos: [
          { label: 'L’alap', score: { pulse: 0.25, parts: [{ instrument: 'sitar', notes: slowly(FINALE[0]), vel: 0.9 }, tanpura(34, { vel: 0.3 })] } },
          { label: 'Le gat', score: { pulse: 0.22, parts: [{ instrument: 'sitar', notes: join(firstTurn(FINALE[1]), firstTurn(FINALE[1]), tune('C5:4')), vel: 0.9 }, { instrument: 'tabla', notes: join(THEKA, THEKA, strokes('dha - - -')), vel: 0.6 }, tanpura(34, { vel: 0.24 })] } },
          { label: 'Le tihai', score: { pulse: 0.22, parts: [{ instrument: 'sitar', notes: thrice(FINALE[2].slice(-5).map((n) => n.midi), 1), vel: 0.9 }, { instrument: 'tabla', notes: strokes('na na te na dha - na na te na dha - na na te na dha - -'), vel: 0.6 }, { instrument: 'manjira', notes: join(rest(16), hits('X--')), vel: 0.6 }] } },
          { label: 'Le morceau entier', score: COMPOSE.arrange(FINALE, new Set(COMPOSE.layers.map((l) => l.id))) },
        ],
        truth: 'À Jaipur, l’observatoire Jantar Mantar abrite un cadran solaire en pierre de 27 mètres de haut ! Et Bhupali et Deshkar ont vraiment les mêmes cinq notes. Le premier aime le soir et la note Ga (Mi) ; le second, le matin et la note Dha (La). Un raga, c’est bien plus qu’une gamme !',
        legendTitle: '🪷 Dans la religion hindoue…',
        legend: 'On dit que Shiva dansait le tandava, une danse pleine de force. La déesse Parvati, son épouse, inventa le lasya, une danse douce et gracieuse. Comme en musique : il faut les deux, le lent et le vif.',
      },
      challenge: COMPOSE,
      win: 'GRRRAOU ! Pardon : merci ! Le soleil s’est levé, et mon cadran marque enfin l’heure. Pile l’heure !',
      souvenir: { id: 'guirlande', listen: 3, name: 'La guirlande de fête', icon: ICON.guirlande, text: 'Des œillets d’Inde enfilés un par un, pour accueillir le matin.' },
    },
  ],
};
