// Aventure « La nuit des lanternes » : la veille d'un matsuri d'été, un coup de vent a éparpillé la musique de la fête.
// Personnages, dessins et mélodies sont inventés pour l'appli. Seul air ancien : « Sakura Sakura » (traditionnel,
// époque d'Edo), nommé là où on l'entend. Les gammes et les faits viennent des sources de docs/aventures/japon.md.
import { FOX_MASK, donkaSyllables } from './kits/japon.js';
import { tune, modeTune, hits, join, loop } from './score.js';

// ---------- Petits dessins ----------
/** Un chōchin éteint ; la lanterne allumée est dessinée dessus (classe japon-lit : elle apparaît quand l'étape est réussie). */
const chochin = (x, y, s = 1, n = '', kana = '') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -30V-20" stroke="#5a4a5e" stroke-width="2"/><path d="M-12 -15Q-21 0 -12 15H12Q21 0 12 -15Z" fill="#cdc5dc" stroke="#857a9e" stroke-width="1.8"/><path d="M-15.5 -7.5H15.5M-16.5 0H16.5M-15.5 7.5H15.5" stroke="#857a9e" stroke-width="1.1" opacity=".6"/><g class="japon-lit${n && ` japon-l${n}`}"><circle r="32" fill="#ffd76a" opacity=".38"/><path d="M-12 -15Q-21 0 -12 15H12Q21 0 12 -15Z" fill="#fff0b8" stroke="#d9483b" stroke-width="1.8"/><path d="M-12 -15Q-15 -11 -16 -7H16Q15 -11 12 -15ZM-12 15Q-15 11 -16 7H16Q15 11 12 15Z" fill="#f0604d"/><path d="M-16.5 0H16.5" stroke="#e5a94a" stroke-width="1.1"/></g><path d="M-9 -20H9V-15H-9ZM-9 15H9V20H-9Z" fill="#4a3b52"/>${kana && `<text y="4.6" text-anchor="middle" font-size="12" font-weight="800" fill="#4a3b52">${kana}</text>`}</g>`;
const pine = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0Q-14 -22 0 -40Q10 -54 0 -72" fill="none" stroke="#7a5138" stroke-width="8" stroke-linecap="round"/><path d="M0 -40Q14 -48 28 -46M-4 -32Q-18 -44 -24 -52" fill="none" stroke="#7a5138" stroke-width="4.4" stroke-linecap="round"/><g fill="#4a946b" stroke="#2f6d4c" stroke-width="1.8"><path d="M-28 -72Q-26 -86 -10 -86Q0 -96 12 -86Q28 -86 28 -72Q0 -66 -28 -72Z"/><path d="M-46 -50Q-44 -62 -30 -62Q-18 -66 -10 -52Q-28 -46 -46 -50Z"/><path d="M12 -44Q14 -56 28 -56Q42 -60 50 -45Q32 -39 12 -44Z"/></g><path d="M-16 -78Q-4 -84 8 -80M-36 -55Q-28 -58 -22 -56M24 -50Q32 -53 40 -49" fill="none" stroke="#8cc79b" stroke-width="2.4" stroke-linecap="round"/></g>`;
const leaves = (x, y, s = 1, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})" fill="#6fb35a" stroke="#447a3a" stroke-width="1"><path d="M0 0Q16 -8 30 0Q14 6 0 0Z"/><path d="M0 0Q14 4 22 16Q6 14 0 0Z"/><path d="M0 0Q8 -14 22 -18Q16 -4 0 0Z"/></g>`;
const bamboo = (x, y, tall, w = 10, tone = '#8cc46c', edge = '#4f8a45') => `<g><path d="M${x} ${y}V${y - tall}" stroke="${edge}" stroke-width="${w + 3}"/><path d="M${x} ${y}V${y - tall}" stroke="${tone}" stroke-width="${w}"/><path d="M${x - w * 0.2} ${y}V${y - tall}" stroke="#d3efb8" stroke-width="${w * 0.16}" opacity=".8"/>${Array.from({ length: Math.floor(tall / 34) }, (_, i) => `<path d="M${x - w / 2 - 1.5} ${y - 26 - i * 34}h${w + 3}" stroke="${edge}" stroke-width="2.6"/>`).join('')}</g>`;
const toro = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#6d7084" stroke-width="1.6" stroke-linejoin="round"><path d="M-16 0L-12 -8H12L16 0Z" fill="#989cae"/><path d="M-6 -8H6V-32H-6Z" fill="#b2b6c6"/><path d="M-14 -32H14L11 -38H-11Z" fill="#989cae"/><path d="M-10 -38H10V-54H-10Z" fill="#c3c6d4"/><path d="M-5 -41H5V-51H-5Z" fill="#6a6680"/><path class="japon-lit" d="M-5 -41H5V-51H-5Z" fill="#ffd76a"/><path d="M-22 -52Q-12 -58 -8 -66H8Q12 -58 22 -52Z" fill="#989cae"/><circle cy="-70" r="4.6" fill="#b2b6c6"/></g>`;
const bridge = (x, y, s = 1) => {
  const arc = (t) => -124 * t * (1 - t);
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-90 6Q0 -56 90 6" fill="none" stroke="#8f2f33" stroke-width="16"/><path d="M-90 0Q0 -62 90 0" fill="none" stroke="#e0b07a" stroke-width="9"/><path d="M-90 0Q0 -62 90 0" fill="none" stroke="#a5673f" stroke-width="9" stroke-dasharray="1.4 9"/>${[0.02, 0.18, 0.34, 0.5, 0.66, 0.82, 0.98].map((t) => { const px = (-90 + 180 * t).toFixed(1); const py = arc(t); return `<path d="M${px} ${(py + 2).toFixed(1)}V${(py - 25).toFixed(1)}" stroke="#c23b40" stroke-width="5"/><circle cx="${px}" cy="${(py - 28).toFixed(1)}" r="3.6" fill="#ffcf5a" stroke="#a87400" stroke-width="1"/>`; }).join('')}<path d="M-90 -18Q0 -80 90 -18" fill="none" stroke="#d64550" stroke-width="4.6"/><path d="M-90 -9Q0 -71 90 -9" fill="none" stroke="#d64550" stroke-width="3"/></g>`;
};
/** Un grand taiko (nagadō-daiko) vu de face, posé sur son support. */
const drum = (x, y, s = 1, stand = true) => `<g transform="translate(${x} ${y}) scale(${s})">${stand ? '<path d="M-30 42L-18 -6M30 42L18 -6M-36 42H36" stroke="#6b4630" stroke-width="7" stroke-linecap="round"/>' : ''}<circle r="36" fill="#9c3d2c" stroke="#66241a" stroke-width="2.4"/>${Array.from({ length: 16 }, (_, i) => { const a = (Math.PI / 8) * i; return `<circle cx="${(Math.cos(a) * 31.6).toFixed(1)}" cy="${(Math.sin(a) * 31.6).toFixed(1)}" r="1.9" fill="#2f2a3c"/>`; }).join('')}<circle r="26.5" fill="#fbf0d9" stroke="#d9c29a" stroke-width="1.6"/><path d="M-15 -9Q-8 -18 3 -18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;
/** Koto couché : treize cordes, et un chevalet blanc sous chacune, en diagonale. */
const koto = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-104 22V36M104 22V36" stroke="#7a4b2b" stroke-width="9" stroke-linecap="round"/><path d="M-122 -20Q0 -32 122 -20Q128 0 122 20Q0 28 -122 20Q-128 0 -122 -20Z" fill="#dba766" stroke="#8d5a2e" stroke-width="2.6"/><path d="M-120 14Q0 22 120 14L122 20Q0 28 -122 20Z" fill="#b97a40"/><path d="M-106 -21V20M106 -21V20" stroke="#6b3f22" stroke-width="5"/><path d="${Array.from({ length: 13 }, (_, i) => `M-106 ${(-16 + i * 2.35).toFixed(1)}H106`).join('')}" stroke="#fffaf0" stroke-width=".95"/><g fill="#fffdf6" stroke="#8f8674" stroke-width=".7" stroke-linejoin="round">${Array.from({ length: 13 }, (_, i) => `<path d="M${(-74 + i * 11.6).toFixed(1)} ${(-12 + i * 2.35).toFixed(1)}l4 -9l4 9h-2.4l-1.6 -4l-1.6 4Z"/>`).join('')}</g></g>`;
/** Shamisen debout : caisse carrée aux coins ronds, long manche, trois cordes, trois chevilles. */
const shamisen = (inner = '') => `<path d="M-3.4 -86H3.4V22H-3.4Z" fill="#4a2a2c" stroke="#2f191b" stroke-width="1.2"/><path d="M-5 -100Q0 -108 5 -100L4 -84H-4Z" fill="#4a2a2c" stroke="#2f191b" stroke-width="1.2"/><path d="M-16 -98H-4M16 -94H4M-16 -89H-4" stroke="#e9dcc0" stroke-width="4" stroke-linecap="round"/><path d="M-22 18Q-24 4 -14 3Q0 0 14 3Q24 4 22 18Q24 38 18 44Q0 50 -18 44Q-24 38 -22 18Z" fill="#fbf0dc" stroke="#6d3326" stroke-width="4.4" stroke-linejoin="round"/><path d="M-10 37H10" stroke="#e9dcc0" stroke-width="4.6"/><path d="M-9 34H9" stroke="#8a7a5e" stroke-width="2.6" stroke-linecap="round"/><path d="M-2.2 -98V44M0 -98V44M2.2 -98V44" stroke="#e8b93e" stroke-width=".95"/>${inner}`;
const bachi = '<path d="M-3 0H3L4 26Q14 34 18 44Q0 40 -18 44Q-14 34 -4 26Z" fill="#fff6e0" stroke="#b39a6b" stroke-width="1.8" stroke-linejoin="round"/>';
const koi = (x, y, s = 1, a = '#f2703f') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M22 0Q38 -14 44 -10Q38 0 44 10Q38 14 22 0Z" fill="${a}" opacity=".9"/><path d="M-4 -8Q4 -18 12 -7ZM-4 8Q4 18 12 7Z" fill="#ffe3d2"/><path d="M-30 0Q-22 -11 -2 -10Q16 -8 28 0Q16 8 -2 10Q-22 11 -30 0Z" fill="#fffaf3" stroke="#d9a58c" stroke-width="1.2"/><path d="M-26 -5Q-18 -11 -8 -10Q-10 2 -20 4Q-27 3 -26 -5ZM2 -9.6Q14 -8 20 -4Q14 5 6 3Q0 -2 2 -9.6Z" fill="${a}"/><circle cx="-23" cy="-4.4" r="1.3" fill="#3b3355"/><circle cx="-23" cy="4.4" r="1.3" fill="#3b3355"/></g>`;
const lily = (x, y, s = 1, flower = false) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0L18 -5A20 8 0 1 0 17 5Z" fill="#6fb87a" stroke="#3f8552" stroke-width="1.4"/>${flower ? '<g stroke="#d98aa8" stroke-width="1" stroke-linejoin="round"><path d="M-4 -2Q-18 -4 -18 -13Q-8 -12 -4 -2ZM-4 -2Q10 -4 10 -13Q0 -12 -4 -2Z" fill="#ffc8dc"/><path d="M-4 -2Q-12 -10 -4 -19Q4 -10 -4 -2Z" fill="#ffe3ee"/></g>' : ''}</g>`;
const steam = (pts) => `<path d="${pts.map(([x, y, k = 1]) => `M${x} ${y}q${-9 * k} ${-12 * k} 0 ${-24 * k}t0 ${-24 * k}`).join('')}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".62"/>`;
const rock = (x, y, s = 1, c = '#9a9db0') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-28 6Q-30 -16 -8 -20Q18 -22 27 -4Q32 8 24 10H-22Z" fill="${c}" stroke="#6d7084" stroke-width="2"/><path d="M-16 -8Q-10 -14 0 -14" fill="none" stroke="#d3d6e2" stroke-width="3.4" stroke-linecap="round"/></g>`;
/** Une petite tête de macaque qui dépasse de l'eau, avec sa serviette. */
const bather = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-16" cy="-12" r="5" fill="#f3a89c" stroke="#8f7f71" stroke-width="1.6"/><circle cx="16" cy="-12" r="5" fill="#f3a89c" stroke="#8f7f71" stroke-width="1.6"/><path d="M-17 4Q-20 -28 0 -29Q20 -28 17 4Z" fill="#cbbcab" stroke="#8f7f71" stroke-width="1.8"/><path d="M0 -16Q-6 -21 -11 -16Q-14 -8 -8 -2Q0 3 8 -2Q14 -8 11 -16Q6 -21 0 -16Z" fill="#f3a89c"/><path d="M-8 -10q2.4 2.6 4.8 0M3.2 -10q2.4 2.6 4.8 0M-3 -4q3 2.4 6 0" fill="none" stroke="#3b3355" stroke-width="1.7" stroke-linecap="round"/><path d="M-11 -27Q0 -35 11 -27L10 -33Q0 -40 -10 -33Z" fill="#fff" stroke="#9fb6d8" stroke-width="1.4"/><path d="M-22 5Q0 -2 22 5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`;
const mountain = (x, y, w, hh, c, snow = '') => `<path d="M${x - w / 2} ${y}Q${x - w * 0.16} ${y - hh * 0.62} ${x - w * 0.07} ${y - hh}Q${x} ${y - hh * 1.05} ${x + w * 0.07} ${y - hh}Q${x + w * 0.16} ${y - hh * 0.62} ${x + w / 2} ${y}Z" fill="${c}"/>${snow}`;
const firework = (x, y, r, c, c2) => { const ray = (n, a, b, w, col) => `<g stroke="${col}" stroke-width="${w}" stroke-linecap="round">${Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * i) / n; const p = (k) => `${(x + Math.cos(t) * r * k).toFixed(1)} ${(y + Math.sin(t) * r * k).toFixed(1)}`; return `<path d="M${p(a)}L${p(b)}"/>`; }).join('')}</g>`; return `<g class="japon-bloom"><circle cx="${x}" cy="${y}" r="${r * 1.05}" fill="${c}" opacity=".16"/>${ray(16, 0.62, 0.98, 2.6, c)}${ray(12, 0.26, 0.5, 2.2, c2)}<circle cx="${x}" cy="${y}" r="${r * 0.1}" fill="#fff"/></g>`; };
const stars = (pts, c = '#fff6cf') => pts.map(([x, y, r = 1.7]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const ripples = (pts, c = '#fff') => `<path d="${pts.map(([x, y]) => `M${x} ${y}q6 -5 12 0t12 0`).join('')}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" opacity=".65"/>`;
/** Une guirlande de chōchin entre deux points. */
const garland = (x0, y0, x1, y1, sag, n, s = 0.55, l = '') => {
  const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t)];
  return `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + 2 * sag} ${x1} ${y1}" fill="none" stroke="#5a4a5e" stroke-width="2"/>${Array.from({ length: n }, (_, i) => { const [x, y] = at((i + 0.5) / n); return chochin(x.toFixed(1), (y + 26 * s).toFixed(1), s, l); }).join('')}`;
};
/** Scène de nô : quatre piliers, un toit, un grand pin peint au fond, et la passerelle avec ses trois petits pins. */
const stage = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-250 -10H-92V8H-250Z" fill="#d9a868" stroke="#8d5a2e" stroke-width="1.6"/><path d="M-250 -30H-92M-236 -30V-10M-190 -30V-10M-144 -30V-10" stroke="#a5673f" stroke-width="4"/><path d="M-112 -10H112V12H-112Z" fill="#e3b678" stroke="#8d5a2e" stroke-width="2"/><path d="M-112 2H112" stroke="#b98146" stroke-width="1.6"/><path d="M-84 -108H84V-10H-84Z" fill="#f0d6a0" stroke="#a5743f" stroke-width="2"/><path d="M-84 -78H84M-84 -46H84" stroke="#dcb877" stroke-width="1.4"/><path d="M-6 -10Q-22 -34 -4 -52Q12 -66 0 -88" fill="none" stroke="#8a5f3d" stroke-width="8" stroke-linecap="round"/><path d="M-4 -50Q22 -58 38 -54M-8 -38Q-30 -48 -40 -58" fill="none" stroke="#8a5f3d" stroke-width="4.6" stroke-linecap="round"/><g fill="#3f8f63" stroke="#2c6a48" stroke-width="1.5"><path d="M-34 -88Q-30 -103 -12 -101Q0 -108 14 -101Q32 -102 34 -88Q0 -81 -34 -88Z"/><path d="M-68 -58Q-64 -72 -46 -72Q-30 -74 -22 -59Q-44 -52 -68 -58Z"/><path d="M20 -53Q22 -67 40 -67Q60 -69 68 -53Q44 -46 20 -53Z"/></g><path d="M-104 -10V-112M104 -10V-112" stroke="#a5743f" stroke-width="9"/><path d="M-146 -106Q-96 -118 -58 -152H58Q96 -118 146 -106Q0 -122 -146 -106Z" fill="#6f6178" stroke="#4a3b52" stroke-width="2.4" stroke-linejoin="round"/><path d="M-52 -156H52" stroke="#4a3b52" stroke-width="8" stroke-linecap="round"/><path d="M-70 -138Q0 -148 70 -138M-100 -122Q0 -138 100 -122" fill="none" stroke="#8f8098" stroke-width="2"/></g>`;
const torch = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0L0 -34L10 0" fill="none" stroke="#5a4a5e" stroke-width="3.4"/><path d="M-14 -50L-9 -34H9L14 -50Z" fill="none" stroke="#5a4a5e" stroke-width="3" stroke-linejoin="round"/><path d="M-12 -46Q-16 -62 -4 -70Q-4 -80 2 -86Q4 -74 11 -66Q15 -54 10 -46Z" fill="#ff9a4d"/><path d="M-6 -46Q-8 -56 0 -66Q7 -56 5 -46Z" fill="#ffe28a"/></g>`;
/** La tour de la fête (yagura), avec son taiko en haut et son tissu rouge et blanc. */
const yagura = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-44 0L-36 -128M44 0L36 -128M-42 -30L38 -66M42 -30L-38 -66" stroke="#8d5a2e" stroke-width="7" stroke-linecap="round"/><path d="M-54 -98H54V-72H-54Z" fill="#fff" stroke="#8f2f33" stroke-width="2"/><path d="M-54 -98H-40.5V-72H-54ZM-27 -98H-13.5V-72H-27ZM0 -98H13.5V-72H0ZM27 -98H40.5V-72H27Z" fill="#e5484d"/><path d="M-58 -100H58" stroke="#8d5a2e" stroke-width="6" stroke-linecap="round"/>${drum(0, -118, 0.5, false)}<path d="M-38 -100V-146M38 -100V-146" stroke="#8d5a2e" stroke-width="6"/><path d="M-58 -142Q-26 -150 0 -172Q26 -150 58 -142Q0 -152 -58 -142Z" fill="#6f6178" stroke="#4a3b52" stroke-width="2.4" stroke-linejoin="round"/></g>`;
const stall = (x, y, s = 1, c = '#4aa3df', kana = '') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 0V-74M46 0V-74" stroke="#8d5a2e" stroke-width="5"/><path d="M-50 -34H50V0H-50Z" fill="#f3e0bd" stroke="#a5743f" stroke-width="2"/><path d="M-58 -78H58L50 -100H-50Z" fill="#fff" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M-50 -100H-33L-38 -78H-58ZM-16 -100H0V-78H-19ZM16 -100H33L38 -78H19Z" fill="${c}"/><path d="M-58 -78q9.7 12 19.4 0t19.4 0t19.2 0t19.4 0t19.4 0t19.2 0" fill="#fff" stroke="${c}" stroke-width="2"/><text y="-11" text-anchor="middle" font-size="19" font-weight="800" fill="${c}">${kana}</text></g>`;
const torii = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24 0L-21 -46M24 0L21 -46" stroke="#d64550" stroke-width="6"/><path d="M-28 -36H28" stroke="#d64550" stroke-width="5"/><path d="M-38 -54Q0 -46 38 -54L36 -46Q0 -40 -36 -46Z" fill="#c23b40" stroke="#4a3b52" stroke-width="1.6" stroke-linejoin="round"/></g>`;

const scene = ({ sky: [top, low], far, near, extra = '' }, props) => { const id = `japonSky${top.slice(1)}`; return `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".72" stop-color="${low}"/></linearGradient></defs><rect width="680" height="240" fill="url(#${id})"/>${extra}<path d="M0 128Q80 92 180 122T360 104T540 122T680 100V240H0Z" fill="${far}"/><path d="M0 182Q170 156 350 178T680 170V240H0Z" fill="${near}"/>${props}</svg>`; };
const DUSK_STARS = stars([[58, 34], [142, 58, 1.3], [226, 26], [300, 50, 1.3], [394, 24, 1.9], [466, 54, 1.3], [548, 30], [628, 60, 1.3]]);

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
const sarasa = {
  name: 'Sarasa', body: '#fffaf3',
  back: '<path d="M86 84Q104 74 112 52Q124 60 118 78Q129 88 122 106Q106 104 88 96Z" fill="#f5794a" stroke="#c2502a" stroke-width="2.2" stroke-linejoin="round"/><path d="M98 82Q108 74 113 62M100 87Q110 84 117 80M99 92Q110 96 118 99" fill="none" stroke="#ffd3bd" stroke-width="2.2" stroke-linecap="round"/><path d="M36 42Q38 18 58 10Q56 18 64 20Q72 12 80 18Q82 32 86 42Z" fill="#f5794a" stroke="#c2502a" stroke-width="2.2" stroke-linejoin="round"/><path d="M50 32Q50 24 56 17M62 30Q62 26 64 22M74 32Q75 26 77 21" fill="none" stroke="#ffd3bd" stroke-width="2.2" stroke-linecap="round"/><path d="M24 78Q6 66 -2 76Q0 92 22 92Z" fill="#ffd9c6" stroke="#c2502a" stroke-width="2" stroke-linejoin="round"/><path d="M16 80Q8 76 3 78M17 86Q9 86 5 85" fill="none" stroke="#f5794a" stroke-width="1.8" stroke-linecap="round"/>',
  extra: '<path d="M27 48Q38 32 58 31.4Q70 34 62 46Q56 56 42 55Q32 58 25 60Q22 56 27 48Z" fill="#f5794a"/><path d="M81 37Q98 47 102.6 68Q94 72 86 62Q76 50 81 37Z" fill="#f5794a"/><g fill="none" stroke="#e9c3ae" stroke-width="2" stroke-linecap="round"><path d="M42 97q5 5 10 0M55 97q5 5 10 0M68 97q5 5 10 0M48.5 103q5 5 10 0M61.5 103q5 5 10 0"/></g>',
  front: '<path d="M47 85Q35 83 32 95M73 85Q85 83 88 95" fill="none" stroke="#c2502a" stroke-width="2.8" stroke-linecap="round"/>',
};
const pochan = {
  name: 'Pochan', body: '#72c0a4', belly: '#f7e8b8',
  back: '<ellipse cx="60" cy="74" rx="55" ry="40" fill="#b98a4e" stroke="#7f5a2c" stroke-width="2.6"/><path d="M10 60L19 64M5 76H16M10 92L20 88M110 60L101 64M115 76H104M110 92L100 88" stroke="#7f5a2c" stroke-width="2.4" stroke-linecap="round"/>',
  front: '<path d="M21 62Q15 46 26 34L33 41L38 28L46 37L52 25L60 35L68 25L74 37L82 28L87 41L94 34Q105 46 99 62Q93 50 84 52Q74 45 60 46Q46 45 36 52Q27 50 21 62Z" fill="#2f6b5a" stroke="#1f4b40" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="60" cy="30" rx="27" ry="9.5" fill="#fffdf6" stroke="#8a7a5e" stroke-width="2"/><ellipse cx="60" cy="29" rx="21" ry="6.2" fill="#6cc3ee"/><path d="M48 28q5 -3.4 10 0t10 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M44 81Q60 70 76 81Q73 94 60 95Q47 94 44 81Z" fill="#f9c74a" stroke="#b9811c" stroke-width="2" stroke-linejoin="round"/><path d="M46 82Q60 90 74 82" fill="none" stroke="#b9811c" stroke-width="2" stroke-linecap="round"/><path d="M56.5 77.5v1M63.5 77.5v1" stroke="#b9811c" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(98 94) rotate(28)"><path d="M-7 -22Q0 -29 7 -22V14Q0 21 -7 14Z" fill="#4f9a4a" stroke="#2f6b34" stroke-width="2"/><path d="M-2.6 -18V10M2.8 -16V8" stroke="#93cf7f" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 5"/><path d="M-6 -22Q-1 -32 3 -27Q9 -28 6 -21Z" fill="#ffe06a" stroke="#c79a1c" stroke-width="1.3"/></g>',
};
const chizuru = {
  name: 'Chizuru', body: '#fdfcff',
  back: '<g stroke-linejoin="round" stroke-width="2.2"><path d="M34 80Q8 78 -1 52Q-6 30 2 6Q8 17 17 19Q15 28 25 31Q25 40 36 44Z" fill="#fdfcff" stroke="#a9a4bd"/><path d="M86 80Q112 78 121 52Q126 30 118 6Q112 17 103 19Q105 28 95 31Q95 40 84 44Z" fill="#fdfcff" stroke="#a9a4bd"/><path d="M36 98Q26 104 20 96Q12 97 10 88Q2 86 3 77Q-4 70 -1 52Q9 76 36 78Z" fill="#3f3a52" stroke="#28243a"/><path d="M84 98Q94 104 100 96Q108 97 110 88Q118 86 117 77Q124 70 121 52Q111 76 84 78Z" fill="#3f3a52" stroke="#28243a"/></g><path d="M7 24Q10 40 22 54M113 24Q110 40 98 54" fill="none" stroke="#cfcadd" stroke-width="2.2" stroke-linecap="round"/><path d="M12 86Q16 82 18 77M22 94Q26 88 27 81M108 86Q104 82 102 77M98 94Q94 88 93 81" fill="none" stroke="#7d7691" stroke-width="1.8" stroke-linecap="round"/>',
  extra: '<path d="M43 37.5Q50 30.6 60 30.6Q70 30.6 77 37.5Q70 44 60 42.5Q50 44 43 37.5Z" fill="#e5484d"/><path d="M17 82Q32 84 42 93Q51 85 60 85Q69 85 78 93Q88 84 103 82Q103 98 86 104Q74 108 60 108Q46 108 34 104Q17 98 17 82Z" fill="#3f3a52"/>',
  front: '<path d="M54.6 77.5Q60 73.5 65.4 77.5L61 112Q60 114.5 59 112Z" fill="#cbb866" stroke="#857131" stroke-width="1.8" stroke-linejoin="round"/><path d="M60 80V106" stroke="#857131" stroke-width="1.3" stroke-linecap="round"/>',
};
const poka = {
  name: 'Poka', body: '#d3c4b3',
  back: '<circle cx="11" cy="64" r="10" fill="#f3a89c" stroke="#8f7f71" stroke-width="2.2"/><circle cx="109" cy="64" r="10" fill="#f3a89c" stroke="#8f7f71" stroke-width="2.2"/><path d="M60 24Q70 18 78 26Q91 24 94 36Q106 40 104 52Q112 60 107 68Q115 80 107 89Q108 102 95 104Q60 114 25 104Q12 102 13 89Q5 80 13 68Q8 60 16 52Q14 40 26 36Q29 24 42 26Q50 18 60 24Z" fill="#d3c4b3" stroke="#8f7f71" stroke-width="2.4" stroke-linejoin="round"/>',
  extra: '<path d="M60 58Q50 47 37 54Q26 62 31 79Q39 96 60 97Q81 96 89 79Q94 62 83 54Q70 47 60 58Z" fill="#f3a397" stroke="#d17d72" stroke-width="1.6"/><path d="M22 92q3 5 8 5M98 92q-3 5 -8 5M46 101q4 4 9 2M74 101q-4 4 -9 2" fill="none" stroke="#a89887" stroke-width="2.2" stroke-linecap="round"/><path d="M33 80q5 -3 9 0M78 80q5 -3 9 0" fill="none" stroke="#e5786e" stroke-width="2.4" stroke-linecap="round"/>',
  front: '<path d="M57 77.6v.8M63 77.6v.8" stroke="#a5524a" stroke-width="2.6" stroke-linecap="round"/><path d="M31 41Q60 25 89 41L86 26Q60 11 34 26Z" fill="#fff" stroke="#8fa9d2" stroke-width="2" stroke-linejoin="round"/><path d="M43 34L44 20.6M50 31.4L50.6 18.6M70 31.4L69.4 18.6M77 34L76 20.6" stroke="#6f9ad8" stroke-width="2.6"/><path d="M34 26Q60 11 86 26" fill="none" stroke="#c7d6ef" stroke-width="2.4"/><path d="M17 26q-5 -6 0 -12t0 -12M104 24q-5 -6 0 -12t0 -12" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" opacity=".85"/>',
};
const chunta = {
  name: 'Chunta', body: '#f7ead6',
  back: '<path d="M26 74Q2 74 -2 98Q14 104 32 98Z" fill="#a9683f" stroke="#6f3f22" stroke-width="2.2" stroke-linejoin="round"/><path d="M94 74Q118 74 122 98Q106 104 88 98Z" fill="#a9683f" stroke="#6f3f22" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 92Q14 94 26 90M9 85Q18 87 27 83M116 92Q106 94 94 90M111 85Q102 87 93 83" fill="none" stroke="#f3d9b8" stroke-width="2.4" stroke-linecap="round"/><path d="M50 34Q49 25 43 22Q52 20 57 28Q60 20 69 20Q64 26 70 34Z" fill="#8f5231" stroke="#6f3f22" stroke-width="2" stroke-linejoin="round"/>',
  extra: '<path d="M16.6 70C18 46 35 31 60 31C85 31 102 46 103.4 70Q94 58 78 59Q66 59 60 68Q54 59 42 59Q26 58 16.6 70Z" fill="#a9623a"/>',
  front: '<ellipse cx="25" cy="87" rx="6" ry="5" fill="#4a3b45"/><ellipse cx="95" cy="87" rx="6" ry="5" fill="#4a3b45"/><path d="M48 90Q60 83 72 90Q72 102 60 105Q48 102 48 90Z" fill="#4a3b45"/><path d="M50 79Q60 71 70 79L60 93Z" fill="#ffc64a" stroke="#4a3b45" stroke-width="2.2" stroke-linejoin="round"/><path d="M51.6 80Q60 84 68.4 80" fill="none" stroke="#4a3b45" stroke-width="1.8"/><g transform="translate(99 108) rotate(14)"><path d="M0 0L-24 -29A37 37 0 0 1 24 -29Z" fill="#ffd76a" stroke="#b9811c" stroke-width="2" stroke-linejoin="round"/><path d="M0 0L-15 -33M0 0L-5 -36.6M0 0L5 -36.6M0 0L15 -33" stroke="#b9811c" stroke-width="1.5"/><circle cx="-1" cy="-25" r="6.4" fill="#e5484d"/></g>',
};
const akari = {
  name: 'Akari', body: '#645f96',
  back: '<ellipse cx="60" cy="90" rx="58" ry="24" fill="#efff8a" opacity=".35"/><ellipse cx="60" cy="93" rx="51" ry="19" fill="#efff8a" opacity=".6"/><path d="M34 44Q4 22 -2 48Q-2 72 28 78Z" fill="#dfe9ff" stroke="#8f9cc9" stroke-width="2" opacity=".92"/><path d="M86 44Q116 22 122 48Q122 72 92 78Z" fill="#dfe9ff" stroke="#8f9cc9" stroke-width="2" opacity=".92"/><path d="M8 48Q18 54 28 62M112 48Q102 54 92 62" fill="none" stroke="#a9b6dd" stroke-width="2"/><path d="M48 34Q44 18 32 12M72 34Q76 18 88 12" fill="none" stroke="#3f3a66" stroke-width="3.4" stroke-linecap="round"/><circle cx="31" cy="11" r="4.4" fill="#ff8f9e" stroke="#c75868" stroke-width="1.6"/><circle cx="89" cy="11" r="4.4" fill="#ff8f9e" stroke="#c75868" stroke-width="1.6"/>',
  extra: '<path d="M25 52Q36 30.6 60 30.6Q84 30.6 95 52Q78 46 60 46Q42 46 25 52Z" fill="#ff8f9e"/><path d="M60 31V46" stroke="#c75868" stroke-width="3.4"/><ellipse cx="60" cy="73" rx="37" ry="20" fill="#fff0da"/><path d="M23 95Q60 88 97 95Q88 107.4 60 107.4Q32 107.4 23 95Z" fill="#eaff7a"/><path d="M31 101Q60 95 89 101" fill="none" stroke="#bcd843" stroke-width="2.2" stroke-linecap="round"/>',
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const ICON = {
  koto: icon(`<g transform="translate(4 4) scale(.875) rotate(-32 32 32)"><path d="M-1 19Q32 15 65 19Q68 32 65 45Q32 48 -1 45Q-4 32 -1 19Z" fill="#dba766" stroke="#8d5a2e" stroke-width="2.4"/><path d="M5 18.6V45.6M59 18.6V45.6" stroke="#6b3f22" stroke-width="3"/><path d="${Array.from({ length: 13 }, (_, i) => `M5 ${(21 + i * 1.85).toFixed(2)}H59`).join('')}" stroke="#fffaf0" stroke-width=".8"/><g fill="#fffdf6" stroke="#8f8674" stroke-width=".5">${Array.from({ length: 13 }, (_, i) => `<path d="M${(13 + i * 2.9).toFixed(1)} ${(22.4 + i * 1.85).toFixed(1)}l1.6 -3.8l1.6 3.8Z"/>`).join('')}</g></g>`),
  taiko: icon(`${drum(32, 28, 0.68)}<path d="M8 60L26 42M56 60L38 42" stroke="#b98146" stroke-width="5" stroke-linecap="round"/><path d="M8 60L26 42M56 60L38 42" stroke="#f3d9a8" stroke-width="2.6" stroke-linecap="round"/>`),
  shakuhachi: icon('<g transform="rotate(38 32 32)"><path d="M27 -4H37L36 48Q42 58 39 64H25Q22 58 28 48Z" fill="#d9b55c" stroke="#8f6b22" stroke-width="2" stroke-linejoin="round"/><path d="M29.4 -2V56" stroke="#f8e9bd" stroke-width="2.2" stroke-linecap="round"/><path d="M27 8H37M27.4 24H36.6M27.8 40H36.4M25.6 54H38.4" stroke="#8f6b22" stroke-width="2"/><path d="M28 -4L37 1V-4Z" fill="#fff6e0" stroke="#8f6b22" stroke-width="1.2"/><g fill="#4a3320"><circle cx="32.6" cy="15" r="2.2"/><circle cx="32.6" cy="21" r="2.2"/><circle cx="32.6" cy="30" r="2.2"/><circle cx="32.6" cy="36" r="2.2"/></g></g>'),
  shamisen: icon(`<g transform="translate(21 44) rotate(38) scale(.42)">${shamisen()}</g><g transform="translate(50 33) rotate(-24) scale(.52)">${bachi}</g>`),
  tsuzumi: icon('<g transform="rotate(-24 32 32)"><ellipse cx="32" cy="50" rx="23" ry="7" fill="#fbf0d9" stroke="#8d5a2e" stroke-width="2.4"/><path d="M14 16Q28 32 14 48H50Q36 32 50 16Z" fill="#4a3558" stroke="#2f2038" stroke-width="1.8"/><path d="M12 16L30 32L12 48M22 16L32 32L22 48M42 16L32 32L42 48M52 16L34 32L52 48" fill="none" stroke="#f0762f" stroke-width="2.6" stroke-linejoin="round"/><path d="M27 32H37" stroke="#f0762f" stroke-width="5" stroke-linecap="round"/><ellipse cx="32" cy="14" rx="23" ry="7" fill="#fbf0d9" stroke="#8d5a2e" stroke-width="2.4"/><ellipse cx="32" cy="14" rx="13" ry="3.6" fill="none" stroke="#c98d52" stroke-width="1.6"/></g>'),
  masque: icon(`<path d="M12 30Q4 42 9 58M52 30Q60 42 55 58" fill="none" stroke="#e5484d" stroke-width="2.6" stroke-linecap="round"/><g transform="translate(32 36) scale(1.42)">${FOX_MASK}</g>`),
};

// ---------- Musique (mélodies composées pour l'appli, sauf « Sakura Sakura ») ----------
const MI = 64;
const RE = 62;
const miya = (text) => modeTune('japonMiyako', MI, text); // Mi Fa La Si Do
const minyo = (text) => modeTune('japonMinyo', MI, text); // Mi Sol La Si Ré
const bambou = (text) => modeTune('japonMinyo', RE, text); // Ré Fa Sol La Do : les notes du shakuhachi, trou après trou
/** Taiko : D = don au milieu, d = don plus doux, K = ka sur le bord, k = ka plus doux. */
const donka = (pattern) => Object.assign([...pattern].flatMap((ch, at) => (ch === '-' ? [] : [{ midi: ch.toLowerCase() === 'd' ? 45 : 60, at, len: 1, vel: ch < 'a' ? 1 : 0.6 }])), { beats: pattern.length });
const rest = (beats) => Object.assign([], { beats });
const louder = (notes, from, to) => Object.assign(notes.map((n) => ({ ...n, vel: (n.vel ?? 1) * (from + ((to - from) * n.at) / notes.beats) })), { beats: notes.beats });

/**
 * Change la vitesse en route : v0 au début, v1 à la fin (en temps par pulsation), sans à-coup. C'est ça, jo-ha-kyū !
 * @returns la même musique, avec des instants recalculés
 */
export function ride(notes, v0, v1) {
  const total = (2 * notes.beats) / (v0 + v1);
  const a = (v1 - v0) / total;
  const time = (b) => (Math.abs(a) < 1e-9 ? b / v0 : (Math.sqrt(v0 * v0 + 2 * a * b) - v0) / a);
  return Object.assign(notes.map((n) => { const at = time(n.at); return { ...n, at, len: time(Math.min(notes.beats, n.at + n.len)) - at }; }), { beats: total });
}

const KOTO_AIR = miya('4:2 5 4 | 3:2 4:2 | 3 2 1 2 | 3:2.75 1:.25 2:.25 3:.25 4:.25 5:.25 | 6:2 5 4 | 5:2 4 3 | 3 2 3 2 | 1:4');
const KOTO_BASS = tune('E3:2 B3:2 | A3:2 B3:2 | F3:2 C4:2 | A3:4 | E3:2 C4:2 | A3:2 B3:2 | F3:2 A3:2 | E3:4');
const PILLARS = tune('E3:4 B3:4 A3:4 A3:4 B3:4 E3:4 A3:4 E3:4'); // seulement les notes communes aux deux gammes
const CONTOUR = '1:2 2 3 | 4:2 5 4 | 3 2 3 4 | 3:4 | 4:2 5 6 | 5:2 4 3 | 2 3 2 0 | 1:4';
const SAKURA = tune('A4 A4 B4:2 | A4 A4 B4:2 | A4 B4 C5 B4 | A4 B4:.5 A4:.5 F4:2 | E4 C4 E4 F4 | E4 E4:.5 C4:.5 B3:2 | A4 B4 C5 B4 | A4 B4:.5 A4:.5 F4:2 | E4 C4 E4 F4 | E4 E4:.5 C4:.5 B3:2 | A4 A4 B4:2 | A4 A4 B4:2 | E4 F4 B4:.5 A4:.5 F4 | E4:4');
const SAKURA_BASS = tune('A3:2 E3:2 | A3:2 E3:2 | A3:2 E4:2 | A3:2 F3:2 | A3:2 C4:2 | A3:2 E3:2 | A3:2 E4:2 | A3:2 F3:2 | A3:2 C4:2 | A3:2 E3:2 | A3:2 E3:2 | A3:2 E3:2 | A3:2 F3:2 | E3:4');
const FUE = minyo('8:2 9 8 | 7 8 6:2 | 7:2 8 7 | 6:4 | 8:2 9 8 | 7 8 9:2 | 9 8 7 8 | 6:4 | 11:2 10 9 | 8 9 10:2 | 9 8 7 8 | 9:4 | 8:2 9 8 | 7 8 6:2 | 7 8 7 5 | 6:4');
const MATSURI = 'D---K-DDD-D-K---';
const BATH = miya('1 - 3 4 | 5 4 3:2 | 4 3 2 3 | 1:4 | 6 - 5 4 | 5 6 4:2 | 3 4 3 2 | 1:4');
const BATH_BASS = tune('E3:2 -:2 | A3:2 -:2 | F3:2 -:2 | E3:4 | E3:2 -:2 | B3:2 -:2 | A3:2 F3:2 | E3:4');
const DANCE = minyo('1 1 4 4 3 4 5 4 | 3 3 4 3 2 3 1:2 | 4 4 5 6 5 4 3 4 | 3 4 3 2 1:4');
const LOW_STRINGS = tune('E3:2 B3:2 E4:2 B3:2 | E3 F3 A3 B3 E3:4');
const FLUTE = bambou('1:3 2~3:3 - | 4:4 -:2 | 5 4 3~4:3 -:2 | 3 2 1:5');
const TRILL = '6:.25 7:.25 6:.25 7:.25 6:.25 7:.25 6:.25 7:.25 6:1.5 -:.5';
const LOW_TRILL = '3:.25 4:.25 3:.25 4:.25 3:.25 4:.25 3:.25 4:.25 3:1.5 -:.5';

const oneOf = (a) => a[Math.floor(Math.random() * a.length)];
const COLORS = { etang: '#d9563f', pont: '#3f9e82', bambous: '#5b9a3f', onsen: '#c9628a', no: '#8a6be0', fete: '#e0892e' };

/** Les gammes à reconnaître : les mêmes degrés, seules la 2e et la 5e note changent de place. */
const CONTOURS = [
  ['1:2 2 3 | 4:2 5 4 | 3 2 3 2 | 1:4', '4:2 5 4 | 3 2 3:2 | 4 5 6 5 | 4:4', '6:2 5 4 | 5 4 3:2 | 3 2 1 2 | 1:4', '1 2 3 2 | 1 2 3:2 | 4 5 4 3 | 2 1 1:2'],
  ['1 2 3 2 | 4 5 4:2', '6 5 4 5 | 3 2 1:2', '1:2 2 3 | 5 4 4:2', '4 5 6:2 | 3 2 1:2'],
  ['1 2 3 2 | 4 5 4:2', '6 5 4 5 | 3 2 1:2', '1:2 2 3 | 5 4 4:2', '4 5 6:2 | 3 2 1:2'],
];
const SCALES = [
  { id: 'japonMiyako', label: 'Miyako-bushi', sub: 'comme « Sakura »', color: '#d9563f' },
  { id: 'japonMinyo', label: 'Min’yō', sub: 'les chants populaires', color: '#3f9e82' },
  { id: 'japonRyukyu', label: 'Okinawa', sub: 'les îles du Sud', color: '#3f8fd8' },
];
const scaleScore = (mode, text, pulse = 0.36) => { const notes = modeTune(mode, MI, text); return { pulse, parts: [{ instrument: 'koto', notes, vel: 0.9 }, { instrument: 'koto', notes: loop(tune('E3:4 B3:4'), notes.beats), vel: 0.45 }] }; };

const beat = (pattern) => ({ hits: pattern, name: donkaSyllables(pattern).map((s, i, all) => (s ? `${all[i - 1] && ['ko', 'ra'].includes(s.say) ? '' : ' '}${s.say}` : '')).join('').trim() });

const lead = (text, last) => ({ lead: bambou(text).map(({ midi }) => ({ midi })), last: bambou(last)[0].midi });

// ---------- La musique de la fête : jo, ha, kyū ----------
const CARDS = [
  { id: 'lune', name: 'Lune', color: '#e8b93e', home: true, notes: miya('6:2 5 4 | 3 2 1:2') },
  { id: 'luciole', name: 'Luciole', color: '#8fc93a', home: true, notes: minyo('4 5 4 3 | 2 3 1:2') },
  { id: 'carpe', name: 'Carpe', color: '#f2703f', home: true, notes: minyo('1 2 3 4 | 3 2 1:2') },
  { id: 'cigale', name: 'Cigale', color: '#3fcf9c', notes: minyo('3 3 4:2 | 5 4 3:2') },
  { id: 'vent', name: 'Vent', color: '#5cbdf0', notes: miya('3 4 5 4 | 6 5 4:2') },
  { id: 'fusee', name: 'Fusée', color: '#b197fc', notes: minyo('3 4 5 6 | 7 6 5:2') },
];
const card = (id) => CARDS.find((c) => c.id === id).notes;

/**
 * Trois phrases, trois vitesses : jo la joue une fois, ha deux fois, kyū trois fois, et chaque partie dure pareil.
 * La vitesse grandit tout du long, sans marche : 1 temps au début, 7 à la fin.
 */
function matsuri([jo, ha, kyu], layers) {
  const eight = jo.beats;
  const whole = join(jo, ha, ha, kyu, kyu, kyu);
  const end = 3 * eight; // en pulsations
  const parts = [];
  const add = (instrument, notes, vel, last) => {
    const ridden = ride(louder(notes, 0.68, 1), 0.5, 3.5);
    if (last) ridden.push({ midi: last, at: end, len: 3, vel: 1 });
    ridden.beats = end + 3;
    parts.push({ instrument, notes: ridden, vel });
  };
  const later = (n, notes) => join(rest(n), notes);
  const shift = (notes, by) => Object.assign(notes.map((n) => ({ ...n, midi: n.midi + by })), { beats: notes.beats });
  const singers = ['koto', 'shakuhachi', 'shamisen', 'japonFue'].some((l) => layers.has(l));
  if (layers.has('koto') || !singers) add('koto', whole, 0.8, 64);
  if (layers.has('koto')) add('koto', join(tune('E3:4 A3:4'), loop(tune('E3:4 B3:4'), 5 * eight)), 0.42, 52);
  // Le shakuhachi tient une longue note par demi-phrase ; seul, il chante tout l'air.
  if (layers.has('shakuhachi')) add('shakuhachi', layers.size === 1 ? whole : Object.assign(whole.filter((n) => n.at % 4 === 0).map((n) => ({ ...n, len: 3.6 })), { beats: whole.beats }), 0.5, 76);
  if (layers.has('shamisen')) add('shamisen', layers.has('koto') || layers.has('shakuhachi') ? later(eight, shift(join(ha, ha, kyu, kyu, kyu), -12)) : whole, 0.85, 52);
  if (layers.has('taiko')) add('taiko', join(donka('D-----k-'), loop(donka('D--kD-k-'), 2 * eight), loop(donka('D-dkD-kk'), 3 * eight)), 0.68, 45);
  if (layers.has('kane')) add('kane', later(eight, loop(hits('X-xxX-xx'), 5 * eight)), 0.5, 45);
  if (layers.has('japonFue')) add('japonFue', later(3 * eight, shift(join(kyu, kyu, kyu), 12)), 0.6, 88);
  return { pulse: 0.5, parts };
}
const COMPOSE = {
  type: 'compose', slots: 3, shape: [0, 1, 2], pulse: 0.5, tonic: MI, preview: 'koto',
  start: 'La grande lanterne attend ta musique !',
  slotNames: [['Jo', 'じょ · tout doux'], ['Ha', 'は · ça s’anime'], ['Kyū', 'きゅう · vite !']],
  ask: 'Choisis une phrase pour jo, une pour ha, une pour kyū. La musique accélérera toute seule !',
  hint: 'La lanterne clignote… Ta fête s’arrête en l’air ! Touche la case Kyū pour la vider, puis choisis une carte 🏠 qui finit sur Mi.',
  praise: 'Don ! La grande lanterne s’allume, et tout le village danse ! 🏮',
  cookLabel: '🏮 Lancer la fête', doneLabel: 'C’est ma musique ! ✨',
  layers: [['koto', 'Koto', '#d9563f'], ['shakuhachi', 'Shakuhachi', '#5b9a3f'], ['shamisen', 'Shamisen', '#c9628a'], ['taiko', 'Taiko', '#a8442f'], ['kane', 'Kane', '#c99a1c'], ['japonFue', 'Petite flûte', '#3f8fd8']].map(([id, name, color]) => ({ id, name, color })),
  cards: CARDS,
  arrange: matsuri,
};
const ALL = new Set(COMPOSE.layers.map((l) => l.id));

/** Pour le défi du moineau : le même air, à la même vitesse moyenne, avec quatre façons d'avancer. */
const AIRS = [['lune', 'vent', 'lune'], ['luciole', 'cigale', 'luciole'], ['carpe', 'fusee', 'carpe']].map((ids) => join(...ids.map(card)));
const TEMPOS = {
  jhk: (n, slow, fast) => ride(n, slow, fast),
  egal: (n, slow, fast) => ride(n, (slow + fast) / 2, (slow + fast) / 2),
  envers: (n, slow, fast) => ride(n, fast, slow),
  vague: (n, slow, fast) => {
    const half = n.beats / 2;
    const cut = (from) => Object.assign(n.filter((x) => x.at >= from && x.at < from + half).map((x) => ({ ...x, at: x.at - from })), { beats: half });
    return join(ride(cut(0), slow, fast), ride(cut(half), fast, slow));
  },
};
function tempoScore(id, notes, ratio, instrument = 'koto') {
  const slow = 6.4 / (1 + ratio);
  const go = (n) => TEMPOS[id](n, slow, slow * ratio);
  return { pulse: 1, parts: [{ instrument, notes: go(notes), vel: 0.9 }, { instrument: 'japonTsuzumi', notes: go(loop(donka('D-k-'), notes.beats)), vel: 0.75 }] };
}

/** Un mot japonais (ou un mot à trait d'union) ne se coupe pas en fin de ligne : des liaisons invisibles le tiennent. */
const solid = (text) => text.replace(/[ぁ-ヿ]{2,}/g, (w) => [...w].join('\u2060')).replace(/(?<=\p{L})-(?=\p{L})/gu, '-\u2060');
const tidy = (x) => (typeof x === 'string' ? (/^<|^#/.test(x) ? x : solid(x)) : Array.isArray(x) && !('beats' in x) ? x.map(tidy) : x);
const TEXTS = ['learn', 'story', 'title', 'text', 'label', 'truth', 'legend', 'legendTitle', 'win', 'intro', 'outro', 'sub', 'slotNames', 'hint', 'ask'];
function tidyAll(node) {
  for (const [key, value] of Object.entries(node)) {
    if (TEXTS.includes(key)) node[key] = tidy(value);
    else if (value && typeof value === 'object' && !['score', 'cards', 'creature', 'patterns', 'phrases'].includes(key)) tidyAll(value);
  }
  return node;
}

export default tidyAll({
  id: 'japon',
  title: 'La nuit des lanternes',
  subtitle: 'Un kappa très poli, un singe au bain et une fête à rallumer',
  color: '#d9563f',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2V9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M14 8H34V13H14ZM14 35H34V40H14Z" fill="currentColor"/><path d="M13 14.6H35Q37.6 17 39 20H9Q10.4 17 13 14.6ZM8 22H40Q40.6 24 40 26H8Q7.4 24 8 22ZM9 28H39Q37.6 31 35 33.4H13Q10.4 31 9 28Z" fill="currentColor"/><path d="M24 40V46" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  intro: 'Demain, c’est le grand matsuri (まつり), la fête de l’été ! Mais un coup de vent a éparpillé la musique dans toute la vallée, et les lanternes se sont éteintes : elles ne brillent qu’en musique. {ami} et toi, vous partez les rallumer, une par une.',
  outro: 'たまや～！ かぎや～！ Toute la vallée brille, et le ciel aussi ! Tu peux revenir voir tes amis, et inventer une nouvelle musique de fête quand tu veux.',
  // Très peu de notes, et beaucoup de « ma » : le silence entre les sons fait partie de la musique.
  music: {
    mode: 'japonMiyako', tonic: 64, pulse: 0.6, rest: [9, 18], leads: [['koto', 0.45], ['shakuhachi', 0.28]], kinds: ['calme', 'seul', 'echo', 'duo'],
    pad: { kind: 'souffle', chords: [[1, 4], [1], [3, 6]], vel: 0.7 },
    cells: ['5:3 4 3:4', '4:3 5 4:4', '3:2 2:2 1:4', '6:4 5 4 3:4', '4 3 2:2 1:4', '1:2 3:2 4:4', '4 5 6:4', '3:3 4 3 2 1:4', '6 5 4:2 3 2 1:4'],
    steps: {
      pont: { mode: 'japonMinyo', pulse: 0.46, rest: [7, 13], leads: [['koto', 0.45], ['shamisen', 0.3]], kinds: ['berce', 'seul', 'calme'], ostinato: [{ instrument: 'taiko', vel: 0.09, hits: 'X-----x-X---x---' }], cells: ['3 4 3:2 2:2 1:4', '4:2 5 4 3:4', '1 2 3:2 4:4', '6:3 5 4:4', '5 4 3 2:2 1:4', '4:3 3 2 3:4', '2:2 3:2 1:4'] },
      bambous: { mode: 'japonMinyo', tonic: 62, pulse: 0.75, rest: [11, 22], leads: [['shakuhachi', 0.34]], kinds: ['calme', 'seul', 'calme', 'echo'], cells: ['3:3 4 3:4', '1:3 2 3:5', '5:2 4 3:2 2 1:5', '2~1:3 0 1:5', '6:5 5 4:4', '4:3 3 2:2 1:5'] },
      onsen: { mode: 'japonMinyo', pulse: 0.42, leads: [['shamisen', 0.34], ['koto', 0.42]], kinds: ['seul', 'berce', 'duo', 'calme'], ostinato: [{ instrument: 'koto', vel: 0.2, octave: -12, cell: '1:2 4:2 6:2 4:2' }], pad: { kind: 'voix', chords: [[1, 4], [3, 6]], vel: 0.6 }, cells: ['3 4 3:2 2:2 1:4', '4 5 4 3 4:4', '6:2 5 4 3 4 3:2', '1 2 3 4:2 3 2 1:4', '5 4 3 2:2 1:4', '3:2 2 3 4:4'] },
      theatre: { pulse: 0.66, leads: [['shakuhachi', 0.26], ['koto', 0.45, -12]], kinds: ['berce', 'calme', 'seul'], ostinato: [{ instrument: 'japonTsuzumi', vel: 0.1, hits: 'X-------x-----x-' }] },
      fete: { mode: 'japonRyukyu', pulse: 0.36, rest: [6, 12], leads: [['shamisen', 0.32], ['koto', 0.45]], kinds: ['berce', 'duo', 'seul'], ostinato: [{ instrument: 'koto', vel: 0.2, octave: -12, cell: '1 4 6 4 3 4 6 4' }, { instrument: 'taiko', vel: 0.06, hits: 'X---x-x-' }], pad: { kind: 'voix', chords: [[1, 4], [3, 6]], vel: 0.6 }, cells: ['1 2 3 4:2 3 2 1:2', '4:2 5 6 5 4 3:2', '3 4 3 2 1:4', '6 5 4:2 3 4 5:2', '2 3 4:2 3 2 1:4', '5:2 4 3 4:4'] },
    },
  },
  bag: 'Dans ton furoshiki',
  replayLabel: '🏮 Écouter ma musique de fête',
  reward: { accessory: 'japonRenard', name: 'Masque de renard', text: 'Un masque de renard (きつねの おめん), comme on en porte sur le côté de la tête les soirs de fête. {ami} peut danser jusqu’au bout de la nuit !' },

  // Avant : le crépuscule, lanternes éteintes (chacune s'allume quand son étape est réussie). Après : la nuit de la fête.
  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="japonDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f6bb0"/><stop offset=".34" stop-color="#e79c98"/><stop offset=".5" stop-color="#ffd0a0"/></linearGradient><linearGradient id="japonNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2456"/><stop offset=".5" stop-color="#4a4f96"/></linearGradient></defs>
    <rect class="map-before" width="680" height="340" fill="url(#japonDusk)"/>
    <g class="map-after"><rect width="680" height="340" fill="url(#japonNight)"/>${stars([[30, 60], [92, 22], [196, 78], [258, 20], [330, 92, 1.3], [402, 26], [470, 88, 1.3], [556, 14], [640, 76]])}</g>
    ${mountain(150, 158, 300, 74, '#9a93c4')}${mountain(430, 158, 340, 92, '#8b86bb')}${mountain(640, 158, 240, 66, '#9a93c4')}
    <path d="M0 150Q90 118 200 138T410 128T680 134V340H0Z" fill="#8fb58d"/>
    <path d="M0 190Q150 160 320 184T680 172V340H0Z" fill="#9cc684"/>
    <path d="M0 252Q170 226 360 250T680 238V340H0Z" fill="#b1d48c"/>
    <path d="M352 178Q330 206 292 216Q250 228 236 252Q222 282 170 292Q130 300 126 318L122 340H0V278Q40 262 92 270Q140 268 168 250Q196 232 230 212Q286 200 322 176Z" fill="#74bfe4"/>
    ${ripples([[24, 300], [84, 322], [36, 326], [150, 280], [216, 236], [266, 210]])}
    ${koi(58, 302, 0.62)}${koi(98, 296, 0.5, '#e8b93e')}${lily(24, 318, 0.7)}${lily(108, 326, 0.7, true)}${toro(136, 262, 0.55)}
    ${bridge(214, 262, 0.62)}
    ${bamboo(256, 176, 92, 6)}${bamboo(270, 182, 108, 7, '#7fb862')}${bamboo(284, 178, 84, 6)}${bamboo(342, 178, 98, 7, '#7fb862')}${bamboo(356, 184, 110, 6)}${bamboo(370, 180, 80, 6)}${leaves(256, 96, 0.7, -1)}${leaves(270, 84, 0.75)}${leaves(284, 104, 0.7, -1)}${leaves(342, 90, 0.75, -1)}${leaves(356, 84, 0.7)}${leaves(370, 108, 0.7)}
    <ellipse cx="404" cy="292" rx="62" ry="24" fill="#8fd6e6" stroke="#6d7084" stroke-width="2"/>${bather(386, 292, 0.62)}${bather(420, 298, 0.54)}${rock(344, 298, 0.62)}${rock(366, 314, 0.5, '#aeb1c2')}${rock(462, 300, 0.66)}${rock(440, 316, 0.5, '#aeb1c2')}${steam([[376, 270, 0.7], [410, 262, 0.8], [440, 272, 0.7]])}
    ${stage(518, 148, 0.42)}${pine(446, 162, 0.42)}${torii(206, 176, 0.5)}
    ${stall(516, 292, 0.44, '#4aa3df', 'わたあめ')}${yagura(630, 250, 0.72)}${stall(648, 312, 0.44, '#e5484d', 'たこやき')}
    ${pine(22, 214, 0.6)}${pine(476, 246, 0.4)}
    <rect class="map-before" width="680" height="340" fill="#ded0f0" style="mix-blend-mode:multiply"/><rect class="map-after" width="680" height="340" fill="#a3a5ea" style="mix-blend-mode:multiply"/><g class="map-after">${firework(116, 50, 42, '#ffd76a', '#ff9eac')}${firework(236, 34, 27, '#ff9ec2', '#ffd76a')}${firework(394, 44, 38, '#8fe0ff', '#fff2a8')}${firework(626, 44, 38, '#c9f27a', '#8fe0ff')}</g>
    ${chochin(110, 226, 0.66, 1)}${chochin(162, 226, 0.66, 2)}${chochin(313, 112, 0.66, 3)}${chochin(452, 250, 0.66, 4)}${chochin(462, 128, 0.6, 5)}${garland(548, 214, 606, 146, 8, 3, 0.44, 6)}${chochin(630, 222, 0.6, 6)}
    <g fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"><path d="M92 238Q130 232 160 214"/><path d="M232 200Q264 178 286 164"/><path d="M330 172Q356 196 378 222"/><path d="M430 222Q462 208 486 192"/><path d="M524 186Q556 206 578 238"/></g></svg>`,

  steps: [
    {
      id: 'etang', name: 'L’étang des carpes', learn: 'le koto et deux gammes de cinq notes', pos: [10, 72], ambience: 'japonEtang', color: COLORS.etang,
      scene: scene({ sky: ['#6f6bb0', '#f0b3a0'], far: '#8a87b8', near: '#8fb98a', extra: DUSK_STARS }, `${pine(222, 182, 1)}${pine(640, 178, 1.2)}<path d="M0 196Q170 178 350 188T680 184V240H0Z" fill="#74bfe4"/>${ripples([[60, 226], [214, 206], [470, 212], [600, 226]])}<path d="M226 176H454L470 194H210Z" fill="#c98d52" stroke="#8d5a2e" stroke-width="2"/><path d="M228 194V212M340 194V214M452 194V212" stroke="#8d5a2e" stroke-width="7"/>${koto(340, 152, 0.88)}${koi(300, 222, 0.8)}${koi(396, 226, 0.7, '#e8b93e')}${lily(244, 226, 0.8, true)}${lily(446, 226, 0.8)}${toro(470, 182, 0.9)}<path d="M242 96H440" stroke="#5a4a5e" stroke-width="2"/>${chochin(290, 122, 0.8)}${chochin(390, 122, 0.8)}`),
      who: { creature: sarasa, role: 'la carpe koï' },
      story: [
        'Sara sara… さらさら… Oh, bonsoir ! Je m’appelle Sarasa, comme le bruit de l’eau qui coule. J’habite l’étang depuis très, très longtemps.',
        'Quand le vent a soufflé, pfff ! ma lanterne s’est éteinte. Mon koto est resté sur le ponton, mais mes nageoires sont trop courtes pour ses treize cordes…',
        'Tu m’aides ? Ce soir, on joue avec cinq notes seulement. Et avec cinq notes, on peut déjà changer toute la couleur du ciel !',
      ],
      discover: {
        title: 'Cinq notes, deux couleurs',
        text: 'Le koto (こと) a 13 cordes. Voici un air joué avec deux gammes de cinq notes. Trois notes ne bougent pas : Mi, La et Si, les piliers. En miyako-bushi (みやこぶし), on ajoute Fa et Do. En min’yō (みんよう), on ajoute Sol et Ré. Tu entends la lumière changer ?',
        demos: [
          { label: 'Le koto au bord de l’eau', score: { pulse: 0.42, parts: [{ instrument: 'koto', notes: KOTO_AIR, vel: 0.95 }, { instrument: 'koto', notes: KOTO_BASS, vel: 0.55 }] } },
          { label: 'L’air en miyako-bushi', score: { pulse: 0.34, parts: [{ instrument: 'koto', notes: miya(CONTOUR), vel: 0.95 }, { instrument: 'koto', notes: PILLARS, vel: 0.5 }] } },
          { label: 'Le même air en min’yō', score: { pulse: 0.34, parts: [{ instrument: 'koto', notes: minyo(CONTOUR), vel: 0.95 }, { instrument: 'koto', notes: PILLARS, vel: 0.5 }] } },
          { label: '« Sakura Sakura » (さくら さくら), un air traditionnel', score: { pulse: 0.46, parts: [{ instrument: 'koto', notes: SAKURA, vel: 0.95 }, { instrument: 'koto', notes: SAKURA_BASS, vel: 0.5 }] } },
        ],
        pads: { instrument: 'koto', midis: [64, 65, 69, 71, 72, 76], text: 'Pince les cordes : Mi, Fa, La, Si, Do, Mi. C’est la gamme miyako-bushi. Essaie La, La, Si : ça ne te rappelle rien ?' },
        truth: 'Le koto est venu de Chine à l’époque de Nara, il y a environ 1 300 ans. Chaque corde passe sur un petit chevalet : on le déplace, et la note change ! Miyako-bushi est fréquente dans la musique de koto et de shamisen, et min’yō dans les chants populaires.',
        legend: 'On raconte que la carpe qui remonte une immense cascade devient un dragon. L’histoire vient de Chine, et c’est elle qui a inspiré les koinobori (こいのぼり), les carpes en tissu du 5 mai. Et le koto ? On dit qu’il ressemble à un dragon couché : un bout s’appelle la tête, l’autre la queue !',
      },
      challenge: {
        type: 'quiz', goal: 4, emoji: '🎐', skill: 'listening',
        ask: 'Écoute l’air du koto : c’est quelle gamme ?',
        hint: 'Touche les boutons 🎶 pour comparer les gammes. Miyako-bushi fait un tout petit pas après le Mi (Mi, Fa). Min’yō fait un pas plus large (Mi, Sol).',
        choices: (level) => SCALES.slice(0, level > 1 ? 3 : 2),
        question(level) { const s = oneOf(this.choices(level)); return { answer: s.id, score: scaleScore(s.id, oneOf(CONTOURS[level])) }; },
        compare(level) { return this.choices(level).map((s) => ({ label: `🎶 ${s.label}`, score: scaleScore(s.id, '1 2 3 4 5 6:3') })); },
      },
      win: 'Sara sara ! Ma lanterne brille jusqu’au fond de l’étang ! La musique descend la rivière… Suis-la, et salue Pochan de ma part. Mais ne t’incline surtout pas !',
      souvenir: { id: 'koto', name: 'Petit koto', icon: ICON.koto, text: '13 cordes et 13 petits chevalets.', listen: 0 },
    },
    {
      id: 'pont', name: 'Le pont du kappa', learn: 'le taiko et ses rythmes chantés', pos: [29, 63], ambience: 'japonRiviere', color: COLORS.pont,
      scene: scene({ sky: ['#6560a8', '#ee9f98'], far: '#8480b5', near: '#86b285', extra: DUSK_STARS }, `<path d="M0 206Q170 188 350 202T680 194V240H0Z" fill="#68b4de"/>${ripples([[70, 226], [226, 226], [320, 216], [410, 228], [590, 218]])}<path d="M150 214Q190 178 232 190L240 214ZM530 214Q490 178 448 190L440 214Z" fill="#9a9db0" stroke="#6d7084" stroke-width="2"/>${bridge(340, 200, 1.18)}${drum(340, 118, 0.92)}${chochin(236, 142, 0.72)}${chochin(444, 142, 0.72)}<path d="M236 124V120M444 124V120" stroke="#5a4a5e" stroke-width="2"/>${leaves(36, 60, 1.5)}${leaves(644, 50, 1.5, -1)}`),
      who: { creature: pochan, role: 'le kappa de la rivière' },
      story: [
        'Pochan ! ぽちゃん ! Ça, c’est le bruit que je fais en plongeant. Et c’est aussi mon nom ! Un concombre ? Non ? Tant pis, je le garde.',
        'Oh, tu allais t’incliner pour me dire bonjour ? Arrête ! Je suis si poli que je m’incline aussi, et toute l’eau de ma tête se renverse. Un coucou de la main, c’est parfait.',
        'Le taiko de la fête est là, sur le pont. Ici, on ne lit pas la musique : on la chante d’abord, et les mains suivent !',
      ],
      discover: {
        title: 'Une musique qui se chante',
        text: 'Au milieu de la peau, le taiko (たいこ) fait « don » (ドン). Sur le bord en bois, il fait « ka » (カッ). Deux coups serrés, c’est « doko » ou « kara ». Apprendre un rythme en le chantant, ça s’appelle le kuchi-shōga (くちしょうが).',
        demos: [
          { label: 'Don ! Au milieu', score: { pulse: 0.24, parts: [{ instrument: 'taiko', notes: donka('D---D---D-DDD---'), vel: 0.9 }] } },
          { label: 'Ka ! Sur le bord', score: { pulse: 0.24, parts: [{ instrument: 'taiko', notes: donka('K---K---K-KKK---'), vel: 0.9 }] } },
          { label: '« Don doko don ka »', score: { pulse: 0.24, parts: [{ instrument: 'taiko', notes: loop(donka('D-DDD-K-D-DDD-K-D-K-D-K-D-DDD---'), 32), vel: 0.9 }] } },
          { label: 'L’orchestre de la fête', score: { pulse: 0.2, parts: [{ instrument: 'japonFue', notes: FUE, vel: 0.95 }, { instrument: 'taiko', notes: loop(donka(MATSURI), 64), vel: 0.75 }, { instrument: 'japonShime', notes: loop(hits('X-xxX-xx'), 64), vel: 0.7 }, { instrument: 'kane', notes: loop(hits('X-xxx-xx'), 64), vel: 0.42 }] } },
        ],
        truth: 'Le taiko fait danser les fêtes depuis longtemps, avec la flûte et de petites percussions en métal. Mais jouer à beaucoup, avec plein de tambours, c’est récent ! L’idée vient d’Oguchi Daihachi, un batteur de jazz de Nagano, dans les années 1950. On appelle ça le kumi-daiko (くみだいこ).',
        legend: 'On raconte que le kappa (かっぱ) vit dans les rivières. Il a une carapace de tortue, il adore les concombres, et sa force est dans l’eau de sa coupelle. Il est si poli qu’il rend toujours les saluts… On dit même que le kappa-maki, le maki au concombre, porte son nom !',
      },
      challenge: {
        type: 'japonDonka', skill: 'reading', pulse: [0.32, 0.27, 0.235],
        hint: 'Presque ! Chante le rythme à voix haute, et laisse tes mains suivre ta voix.',
        patterns: [
          ['D---D---', 'D-D-K---', 'D-K-D-K-'].map(beat),
          ['D-DDD---', 'D-D-K-KK', 'D-DDD-K-', 'DDD-K-K-'].map(beat),
          ['D-DDD-KK', 'DDDDD-K-', 'D-KKD-K-', 'D--D--K-'].map(beat),
        ],
      },
      win: 'Don doko don ! Ma lanterne danse, et je n’ai pas renversé une goutte ! Écoute… Le vent a porté la suite dans les bambous. Là-bas, chut : même le silence est de la musique.',
      souvenir: { id: 'taiko', name: 'Petit taiko', icon: ICON.taiko, text: 'Avec ses deux baguettes, les bachi (ばち).', listen: 3 },
    },
    {
      id: 'bambous', name: 'La bambouseraie', learn: 'le shakuhachi et le « ma », le silence', pos: [45.4, 47], ambience: 'japonBambous', color: COLORS.bambous,
      scene: scene({ sky: ['#4f5a96', '#b9b7c8'], far: '#7f94a0', near: '#8fbb80', extra: `<circle cx="392" cy="52" r="34" fill="#fff6d0" opacity=".35"/><circle cx="392" cy="52" r="23" fill="#fff3c4"/>` }, `${bamboo(196, 188, 200, 13, '#7fb06a')}${bamboo(236, 184, 190, 10, '#93bf80')}${bamboo(456, 186, 200, 13, '#7fb06a')}${bamboo(492, 184, 190, 10, '#93bf80')}${bamboo(30, 200, 210, 18)}${bamboo(78, 196, 210, 13)}${bamboo(130, 200, 210, 16)}${bamboo(560, 200, 210, 16)}${bamboo(608, 196, 210, 13)}${bamboo(654, 202, 210, 18)}${leaves(196, 36, 1.4)}${leaves(236, 70, 1.1, -1)}${leaves(456, 40, 1.4, -1)}${leaves(492, 82, 1.1)}${leaves(130, 60, 1.6)}${leaves(560, 54, 1.6, -1)}${leaves(236, 24, 1.2)}<ellipse cx="350" cy="222" rx="104" ry="16" fill="#74bfe4" stroke="#6d7084" stroke-width="3"/>${rock(262, 214, 0.7)}${rock(440, 216, 0.8)}<path d="M412 210V104" stroke="#5f9a4c" stroke-width="10" stroke-linecap="round"/><path d="M412 116L372 122" stroke="#5f9a4c" stroke-width="9" stroke-linecap="round"/><path d="M370 124Q364 130 364 146" fill="none" stroke="#5fb4e6" stroke-width="4.4" stroke-linecap="round"/><path d="M314 210V158M332 210V158" stroke="#6d8f4b" stroke-width="6" stroke-linecap="round"/><g transform="rotate(-9 323 164)"><path d="M258 155H372L382 173H258Z" fill="#a5d380" stroke="#4f8a3e" stroke-width="2.6" stroke-linejoin="round"/><path d="M290 155V173M350 155V173" stroke="#4f8a3e" stroke-width="2.6"/></g><circle cx="323" cy="164" r="4.4" fill="#4f6d34"/>${rock(270, 196, 0.56, '#aeb1c2')}${chochin(300, 74, 0.8)}<path d="M236 46H456" stroke="#5a4a5e" stroke-width="2"/>`),
      who: { creature: chizuru, role: 'la grue' },
      story: [
        '…',
        'Tu as entendu ? Non, je n’avais pas oublié mon texte ! C’était un silence, et je l’ai bien choisi. Je suis Chizuru (ちづる) : « mille grues ». Je ne parle pas beaucoup, mais j’écoute très bien.',
        'Mon ami le bambou se remplit d’eau, bascule, et fait « kon ! » (コン). Entre deux « kon », il ne se passe rien… et pourtant, on attend, on écoute. C’est là que la lanterne s’allume.',
      ],
      discover: {
        title: 'Le ma, un silence bien vivant',
        text: 'Le shakuhachi (しゃくはち) est une flûte de bambou : on y entend le souffle, et même le vent. Entre les phrases, il y a le « ma » (ま), un silence qui fait partie de la musique. Il ne s’arrête pas n’importe quand : on le sent grandir, puis la note arrive, juste au bon moment.',
        demos: [
          { label: 'La voix du bambou', score: { pulse: 0.56, parts: [{ instrument: 'shakuhachi', notes: FLUTE, vel: 0.95 }] } },
          { label: 'Un air pressé, sans ma', score: { pulse: 0.42, parts: [{ instrument: 'shakuhachi', notes: bambou('4 5 6 4 3 4 2 3 1:2'), vel: 0.95 }] } },
          { label: 'Le même air, avec le ma', score: { pulse: 0.42, parts: [{ instrument: 'shakuhachi', notes: bambou('4 5 6:2 -:4 | 4 3 4:2 -:4 | 2 3 1:5'), vel: 0.95 }, { instrument: 'japonBambou', notes: Object.assign([{ midi: 60, at: 6, len: 1 }, { midi: 60, at: 14, len: 1 }], { beats: 22 }), vel: 0.6 }] } },
          { label: 'Deux grues se répondent', score: { pulse: 0.48, parts: [{ instrument: 'shakuhachi', notes: bambou(`${TRILL} -:4 | 6:2 5 4 6:3 -`), vel: 0.85 }, { instrument: 'shakuhachi', notes: bambou(`-:4 ${LOW_TRILL} | 4:2 3 2 1:4`), vel: 0.8 }] } },
        ],
        pads: { instrument: 'shakuhachi', midis: [62, 65, 67, 69, 72, 74], text: 'Ouvre les trous un par un : Ré, Fa, Sol, La, Do, Ré. Essaie de laisser un beau silence entre deux notes…' },
        truth: 'Le shakuhachi a cinq trous, et son nom donne sa taille : un shaku (しゃく) et huit, はち, soit environ 55 centimètres. Des moines musiciens, les komusō, en jouaient pour méditer. Et le bambou qui fait « kon ! » s’appelle shishi-odoshi (ししおどし) : son bruit éloignait les sangliers et les cerfs des jardins.',
        legend: 'On raconte qu’un homme aida une grue blessée. Un soir de neige, une jeune fille frappa à sa porte. Elle tissa pour lui une étoffe merveilleuse, en demandant qu’on ne la regarde pas. Mais il regarda… C’était la grue, qui tissait avec ses propres plumes. Alors elle s’envola. C’est つるの おんがえし, « le merci de la grue ».',
      },
      challenge: {
        type: 'japonMa', skill: 'listening', instrument: 'shakuhachi', pulse: [0.78, 0.74, 0.7],
        phrases: [lead('4 5 6', '4'), lead('1 2 3', '4'), lead('6 5 4', '3'), lead('4 3 2', '1'), lead('3 4 5', '6')],
        // beats : la longueur du silence ; help : combien de temps on voit encore l'eau monter avant la brume.
        rounds: [
          [{ beats: 2, help: 2 }, { beats: 3, help: 3 }, { beats: 4, help: 4 }],
          [{ beats: 3, help: 2 }, { beats: 4, help: 2 }, { beats: 4, help: 1 }, { beats: 5, help: 1 }],
          [{ beats: 4, help: 1 }, { beats: 5, help: 1 }, { beats: 6, help: 1 }, { beats: 7, help: 1 }],
        ],
        praise: ['Kon ! Quel beau silence…', 'Tu l’as senti arriver !', 'Même le vent t’a écouté.', 'Voilà : ça, c’est le ma.'],
      },
      win: '…  Ce silence-là voulait dire « merci ». La lanterne s’est allumée toute seule, tu as vu ? Va te réchauffer à la source : un certain singe y chante sous sa serviette.',
      souvenir: { id: 'shakuhachi', name: 'Shakuhachi', icon: ICON.shakuhachi, text: 'Quatre trous devant, et un caché derrière.', listen: 0 },
    },
    {
      id: 'onsen', name: 'La source chaude', learn: 'le shamisen et son bourdonnement', pos: [59.4, 69], ambience: 'japonOnsen', color: COLORS.onsen,
      scene: scene({ sky: ['#5f5aa0', '#e8a3a8'], far: '#8a84b4', near: '#8db489', extra: DUSK_STARS }, `${pine(60, 184, 1.3)}${pine(626, 180, 1.3)}<path d="M232 176V72M448 176V72" stroke="#8d5a2e" stroke-width="11"/><path d="M214 70Q340 48 466 70L456 52Q340 32 224 52Z" fill="#6f6178" stroke="#4a3b52" stroke-width="2.4" stroke-linejoin="round"/><path d="M238 80H442V126H376V120H372V126H308V120H304V126H238Z" fill="#c9455a" stroke="#8f2f40" stroke-width="2"/><path d="M306 80V122M374 80V122" stroke="#8f2f40" stroke-width="2"/><circle cx="340" cy="101" r="21" fill="#fff6e8"/><text x="340" y="112" text-anchor="middle" font-size="31" font-weight="800" fill="#c9455a">ゆ</text><ellipse cx="340" cy="206" rx="172" ry="34" fill="#8fd6e6" stroke="#5f9fb4" stroke-width="3"/><ellipse cx="340" cy="200" rx="140" ry="20" fill="#b2e6f0" opacity=".7"/>${bather(278, 202, 1)}${bather(326, 214, 1.15)}${rock(188, 200, 1)}${rock(170, 226, 0.8, '#aeb1c2')}${rock(498, 200, 1.05)}${rock(516, 228, 0.8, '#aeb1c2')}<g transform="translate(386 158) rotate(4) scale(.74)">${shamisen()}</g><path d="M366 192L406 188L414 206Q386 214 368 206Z" fill="#aeb1c2" stroke="#6d7084" stroke-width="2"/>${steam([[250, 170, 1], [318, 160, 1.1], [376, 168, 1], [452, 164, 0.9]])}${chochin(214, 100, 0.72)}${chochin(466, 100, 0.72)}`),
      who: { creature: poka, role: 'le macaque de la source' },
      story: [
        'Poka poka… ぽかぽか… Aaah, bien au chaud ! Moi, c’est Poka. Entre donc ! Enfin… lave-toi d’abord, c’est la règle.',
        'J’ai chanté si fort dans mon bain que j’ai soufflé ma propre lanterne. Bravo, Poka. Et mon shamisen boude : il dit que je ne l’écoute jamais jusqu’au bout.',
        'Toi, tu sais écouter. Tends l’oreille : quand la grosse corde vibre, elle continue à faire « biiin », comme une abeille dans un tambour !',
      ],
      discover: {
        title: 'Trois cordes qui claquent',
        text: 'Le shamisen (しゃみせん) a trois cordes, et un long manche sans cases. On le joue avec un grand plectre, le bachi (ばち), qui frappe aussi la caisse : c’est une guitare et un tambour à la fois ! Et son bourdonnement, le sawari (さわり), est fait exprès.',
        demos: [
          { label: 'La chanson du bain', score: { pulse: 0.3, parts: [{ instrument: 'shamisen', notes: loop(BATH, 64), vel: 0.95 }, { instrument: 'shamisen', notes: loop(BATH_BASS, 64), vel: 0.6 }] } },
          { label: 'Sans sawari…', score: { pulse: 0.34, parts: [{ instrument: 'japonShamiSec', notes: LOW_STRINGS, vel: 0.95 }] } },
          { label: '… et avec : biiin !', score: { pulse: 0.34, parts: [{ instrument: 'shamisen', notes: LOW_STRINGS, vel: 0.95 }] } },
          { label: 'Poka danse', score: { pulse: 0.19, parts: [{ instrument: 'shamisen', notes: loop(DANCE, 64), vel: 0.95 }, { instrument: 'taiko', notes: loop(donka('D--kD-k-'), 64), vel: 0.6 }, { instrument: 'kane', notes: join(rest(32), loop(hits('X-xx'), 32)), vel: 0.4 }] } },
        ],
        pads: { instrument: 'shamisen', midis: [52, 53, 57, 59, 60, 64], text: 'Glisse le long du manche : tout en bas, les notes graves bourdonnent bien plus que les aiguës !' },
        truth: 'L’ancêtre du shamisen vient de Chine et il est passé par Okinawa. Sur le shamisen, la corde la plus grave frôle le bois du manche : c’est ça qui la fait bourdonner. Et des singes au bain, ça existe : à Jigokudani, dans la région de Nagano, une jeune femelle a essayé la source chaude en 1963, et les autres l’ont imitée !',
        legend: 'À Dōgo Onsen, une des plus vieilles sources du Japon, on raconte l’histoire d’un héron blanc à la patte blessée. Chaque jour, il la trempait dans l’eau chaude qui sortait des rochers. Et un jour, il s’envola, guéri ! Les gens du village ont essayé à leur tour… et ils y vont encore.',
      },
      challenge: {
        type: 'echo', instrument: 'shamisen', skill: 'listening',
        hint: 'Réécoute la phrase de Poka, et chante-la dans ta tête avant de jouer.',
        pads: [[64, 65, 69], [64, 65, 69, 71], [64, 65, 69, 71, 72]], lengths: [[2, 3, 3], [3, 4, 4], [4, 5, 5]],
      },
      win: 'Poka poka ! Mon shamisen ne boude plus, et ma lanterne fait de la buée ! Tiens, prends le petit chemin du théâtre. Et sèche-toi les oreilles, Chunta parle très vite.',
      souvenir: { id: 'shamisen', name: 'Shamisen', icon: ICON.shamisen, text: 'Trois cordes, et son grand plectre : le bachi.', listen: 0 },
    },
    {
      id: 'theatre', name: 'Le théâtre de nô', learn: 'jo-ha-kyū, l’art d’accélérer', pos: [74.4, 51], ambience: 'japonNo', color: COLORS.no,
      scene: scene({ sky: ['#454a8c', '#a88fb4'], far: '#6f6f9f', near: '#7fa484', extra: DUSK_STARS }, `<path d="M0 206Q170 192 350 198T680 194V240H0Z" fill="#e6e2da"/><path d="M90 220h8M170 226h8M250 218h8M330 228h8M420 220h8M500 226h8M590 218h8" stroke="#bdb7ad" stroke-width="3" stroke-linecap="round"/>${pine(108, 200, 0.62)}${pine(166, 202, 0.52)}${stage(340, 200, 1.05)}<g transform="translate(362 158) scale(.6)">${ICON.tsuzumi.replace(/<\/?svg[^>]*>/g, '')}</g>${torch(214, 226, 0.9)}${torch(466, 226, 0.9)}${chochin(228, 116, 0.6)}${chochin(452, 116, 0.6)}`),
      who: { creature: chunta, role: 'le moineau du théâtre' },
      story: [
        'Chun, chun ! チュン ! Je suis Chunta, et je répète mon grand rôle : je joue… un moineau ! C’est très difficile. Il faut avoir l’air naturel.',
        'Mais le vent a emmêlé les vitesses de ma musique : elle part à toute allure et elle finit en bâillant. Le public dort. Même la lanterne dort !',
        'Le secret, c’est jo, ha, kyū. On ouvre doucement… ça s’anime… et vite, vite, vite, hop, c’est fini ! Comme moi quand je m’envole.',
      ],
      discover: {
        title: 'Jo, ha, kyū',
        text: 'Jo (じょ) : on commence lentement. Ha (は) : ça s’ouvre et ça s’anime. Kyū (きゅう) : on finit vite ! La vitesse grandit petit à petit, sans marche d’escalier. Écoute d’abord un petit tambour du nô, le kotsuzumi (こつづみ), qui fait « pon ! ».',
        demos: [
          { label: 'Pon… pon, pon, ponponpon !', score: { pulse: 1, parts: [{ instrument: 'japonTsuzumi', notes: join(ride(loop(donka('D'), 26), 0.9, 7), rest(0.7), donka('D')), vel: 0.95 }] } },
          { label: 'Un air en jo-ha-kyū', score: { pulse: 0.55, parts: matsuri([card('lune'), card('vent'), card('luciole')], new Set(['koto', 'taiko'])).parts } },
          { label: 'Le même, toujours pareil', score: { pulse: 0.55, parts: [{ instrument: 'koto', notes: ride(join(card('lune'), card('vent'), card('vent'), card('luciole'), card('luciole'), card('luciole')), 2, 2), vel: 0.9 }, { instrument: 'taiko', notes: ride(loop(donka('D--kD-k-'), 48), 2, 2), vel: 0.7 }] } },
        ],
        truth: 'Le nô (のう), un théâtre chanté et dansé avec des masques, se joue depuis plus de 600 ans. Son grand maître Zeami a écrit que tout, dans la nature, suit jo-ha-kyū : même le gazouillis des oiseaux et le chant des insectes ! L’idée vient du gagaku (ががく), la musique de la cour.',
        legend: 'Au fond d’une scène de nô, il y a toujours un grand pin. On raconte qu’à Nara, des divinités sont descendues sur terre par un pin du sanctuaire de Kasuga. Ce serait lui, le modèle de tous les pins peints dans les théâtres.',
      },
      challenge: {
        type: 'quiz', goal: 4, emoji: '🪭', skill: 'listening',
        ask: 'Ferme les yeux et écoute la vitesse. Comment avance la musique ?',
        hint: 'Tape doucement dans tes mains avec le petit tambour. Est-ce que tes mains vont de plus en plus vite ?',
        choices: (level) => [
          { id: 'jhk', label: 'Jo-ha-kyū !', sub: 'ça accélère', color: '#8a6be0' },
          { id: 'egal', label: 'Toujours pareil', sub: 'comme une horloge', color: '#3f9e82' },
          { id: 'envers', label: 'À l’envers', sub: 'ça ralentit', color: '#d9563f' },
          { id: 'vague', label: 'Comme une vague', sub: 'vite au milieu', color: '#3f8fd8' },
        ].slice(0, level > 1 ? 4 : 3),
        question(level) { const { id } = oneOf(this.choices(level)); return { answer: id, score: tempoScore(id, oneOf(AIRS), [4.6, 3.2, 2.4][level]) }; },
      },
      win: 'Chun ! Le public s’est réveillé, et la lanterne aussi ! Il n’en reste qu’une, la plus grande. Vite, à la place de la fête ! Jo… ha… KYŪ !',
      souvenir: { id: 'tsuzumi', name: 'Kotsuzumi', icon: ICON.tsuzumi, text: 'Un tambour en forme de sablier. Il fait « pon ! ».', listen: 0 },
    },
    {
      id: 'fete', name: 'La place de la fête', learn: 'ta musique en jo-ha-kyū', pos: [87.4, 77], ambience: 'japonFete', color: COLORS.fete,
      scene: scene({ sky: ['#3f3f86', '#b887ac'], far: '#67649c', near: '#83a57f', extra: DUSK_STARS }, `<path d="M0 200Q170 188 350 192T680 190V240H0Z" fill="#e2c79a"/>${stall(212, 206, 0.86, '#4aa3df')}${stall(472, 206, 0.86, '#e5484d')}<g stroke="#d98aa8" stroke-width="1.4">${[222, 242].map((x, i) => `<path d="M${x} 190V174" stroke="#b98146" stroke-width="2.6"/><path d="M${x - 9} 170q-3 -9 6 -10q3 -7 9 -2q9 1 5 10q-2 8 -10 7q-8 2 -10 -5Z" fill="${i ? '#fff' : '#ffc8dc'}"/>`).join('')}</g>${koi(444, 191, 0.34, '#e5484d')}${koi(466, 197, 0.34, '#f0762f')}${stall(74, 210, 1, '#3f9e82', 'やきそば')}${stall(612, 210, 1, '#e0892e', 'たこやき')}${yagura(340, 212, 1.02)}${garland(154, 78, 300, 52, 14, 4, 0.56)}${garland(380, 52, 526, 78, 14, 4, 0.56)}${chochin(340, 196, 0.9, '', 'まつり').replace('font-size="12"', 'font-size="9.4"')}`),
      who: { creature: akari, role: 'la luciole' },
      story: [
        'Te voilà ! Je suis Akari (あかり), ça veut dire « lumière ». Depuis que les lanternes sont éteintes, je clignote toute seule pour toute la fête. Ouf, je suis fatiguée !',
        'Regarde le chemin derrière toi : l’étang, le pont, les bambous, la source, le théâtre… Tout brille ! Grâce à toi, le koto, le taiko, la flûte et le shamisen sont tous revenus.',
        'Il manque la musique de la fête, et personne ne l’a encore inventée. C’est à toi ! Elle commence tout doux, elle s’anime, et à la fin… don !',
      ],
      discover: {
        title: 'Une fête en trois élans',
        text: 'Ta musique va suivre jo-ha-kyū. La première phrase s’entend une fois, lentement. La deuxième s’entend deux fois, la troisième trois fois, de plus en plus vite. Et pour que la fête finisse bien, la dernière phrase rentre à la maison : sur Mi.',
        demos: [
          { label: 'Une fête en jo-ha-kyū', score: matsuri([card('luciole'), card('fusee'), card('carpe')], ALL) },
          { label: 'La cloche de verre de l’été, le fūrin (ふうりん)', score: { pulse: 0.5, parts: [{ instrument: 'furin', notes: tune('E6 - B5 - - D6 - A5 - - E6 B5 - - -'), vel: 0.9 }] } },
          { label: 'Un feu d’artifice : hanabi (はなび) !', score: { pulse: 1, parts: [{ instrument: 'japonHanabi', notes: Object.assign([0, 1.5, 2.6].map((at) => ({ midi: 60, at, len: 1 })), { beats: 5 }), vel: 0.95 }] } },
        ],
        truth: 'En été, à Obon (おぼん), on danse le bon odori (ぼんおどり) sous les lanternes. Et devant les feux d’artifice, on crie « Tamaya ! Kagiya ! » (たまや！ かぎや！) : ce sont les noms de deux maisons d’artificiers d’Edo, l’ancienne Tokyo. On les applaudit encore !',
        legendTitle: '🎎 Ce que l’on se transmet',
        legend: 'À Obon, on pense aux ancêtres de la famille : on dit qu’ils reviennent passer quelques jours à la maison. On allume des lumières pour les guider, on danse pour leur faire plaisir, puis on leur dit au revoir. Et les renards ? On les appelle les messagers d’Inari (いなり) : ils gardent souvent l’entrée de ses sanctuaires.',
      },
      challenge: COMPOSE,
      win: 'DON ! La plus grande lanterne s’est allumée ! Regarde le ciel… はなび ! Cette fête, c’est toi qui l’as rallumée. Tu danses ?',
      souvenir: { id: 'masque', name: 'Masque de renard', icon: ICON.masque, text: 'Pour danser les soirs de fête.', listen: 0 },
    },
  ],
});
