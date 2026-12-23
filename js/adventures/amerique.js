// Aventure « Les voix du sentier » : d'un océan à l'autre, en Amérique du Nord, un vent d'automne a emporté toutes les voix.
// L'histoire du vent, les animaux, les dessins et les mélodies sont inventés pour l'appli, et l'aventure le dit.
// Les musiques dont on parle (`truth`) appartiennent à des peuples bien vivants : on les nomme, on n'imite pas leurs chants,
// et rien ne vient d'une cérémonie. À la place des « on raconte que… », des mots, des habitudes et des idées que ces peuples
// ont eux-mêmes publiés. Sources et choix : docs/aventures/amerique.md.
import { drumSVG } from './kits/amerique.js';
import { tune, modeTune, hits, join, loop, swell } from './score.js';

// ---------- Petits dessins ----------
const DARK = '#3b3355';
const cedar = (x, y, s = 1, c = '#3f7f6c', d = '#2f6355') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3.500 0H3.500V-14H-3.500Z" fill="#7a5238"/><path d="M0 -78Q8 -58 18 -50Q11 -50 9 -48Q17 -34 25 -29Q17 -28 14 -27Q21 -14 31 -9Q0 -2 -31 -9Q-21 -14 -14 -27Q-17 -28 -25 -29Q-17 -34 -9 -48Q-11 -50 -18 -50Q-8 -58 0 -78Z" fill="${c}" stroke="${d}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-8 -40Q0 -36 8 -40M-13 -20Q0 -15 13 -20" fill="none" stroke="${d}" stroke-width="1.8" stroke-linecap="round" opacity=".7"/></g>`;
const maple = (x, y, s = 1, c = '#e2603f', d = '#b8432a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0Q-2 -18 -5 -30H5Q3 -16 5 0Z" fill="#8a5f42"/><path d="M0 -28L-10 -40M1 -26L12 -40" stroke="#8a5f42" stroke-width="3.4" stroke-linecap="round"/><path d="M-20 -30Q-36 -34 -30 -50Q-36 -66 -18 -70Q-10 -88 6 -80Q24 -84 27 -66Q40 -54 28 -42Q22 -26 4 -32Q-8 -24 -20 -30Z" fill="${c}" stroke="${d}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-17 -52Q-14 -62 -4 -64M7 -44Q18 -44 20 -54" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/></g>`;
const peak = (x, y, w, hh, c = '#8fa9bf', d = '#7690a8') => `<g><path d="M${x - w / 2} ${y}L${x} ${y - hh}L${x + w / 2} ${y}Z" fill="${c}"/><path d="M${x} ${y - hh}L${x + w / 2} ${y}H${x + w * 0.1}Z" fill="${d}"/><path d="M${x - w * 0.17} ${y - hh * 0.66}L${x} ${y - hh}L${x + w * 0.17} ${y - hh * 0.66}L${x + w * 0.07} ${y - hh * 0.72}L${x} ${y - hh * 0.6}L${x - w * 0.08} ${y - hh * 0.71}Z" fill="#fff"/></g>`;
const cloud = (x, y, s = 1, c = '#fff', o = 0.9) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-34 8Q-46 8 -44 -3Q-42 -12 -31 -10Q-27 -24 -11 -21Q0 -31 13 -20Q28 -23 31 -10Q45 -11 45 0Q45 8 34 8Z" fill="${c}" opacity="${o}"/>`;
const waves = (pts, c = '#fff', o = 0.7) => `<path d="${pts.map(([x, y]) => `M${x} ${y}q6 -6 12 0t12 0`).join('')}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" opacity="${o}"/>`;
const tuft = (x, y, s = 1, c = '#8fae4e') => `<path transform="translate(${x} ${y}) scale(${s})" d="M-9 0Q-12 -12 -18 -20M-4 0Q-5 -16 -8 -30M1 0Q2 -18 3 -34M6 0Q9 -14 14 -26M10 0Q15 -9 22 -15" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
const daisy = (x, y, c = '#b48be0', s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V16" stroke="#6f9a4a" stroke-width="2.4" stroke-linecap="round"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cy="-5.500" rx="2.900" ry="4.800" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="3" fill="#ffd84d"/></g>`;
const goldenrod = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q2 -20 0 -40" fill="none" stroke="#6f9a4a" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -40Q12 -46 18 -40M0 -32Q-12 -40 -18 -32M0 -24Q12 -32 19 -25M0 -42Q-6 -52 2 -58" fill="none" stroke="#f3bd3a" stroke-width="6" stroke-linecap="round" stroke-dasharray=".1 5"/><path d="M0 -40Q12 -46 18 -40M0 -32Q-12 -40 -18 -32M0 -24Q12 -32 19 -25M0 -42Q-6 -52 2 -58" fill="none" stroke="#f3bd3a" stroke-width="2.4" stroke-linecap="round"/></g>`;
const pebbles = (pts) => pts.map(([x, y, r = 7, c = '#a9aebb']) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="${c}" stroke="#7e8496" stroke-width="1.4"/>`).join('');
const stars = (pts, c = '#fff6cf') => pts.map(([x, y, r = 1.8]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const bird = (x, y, s = 1, c = DARK) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-13 -3Q-6 -9 0 0Q6 -9 13 -3" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
const note = (x, y, s = 1, c = '#7c6cf0') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M4 0V-17Q11 -15 12 -8" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round"/><ellipse rx="5" ry="3.900" transform="rotate(-20)" fill="${c}"/></g>`;
const monarch = (x, y, s = 1, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><g fill="#ff9a3d" stroke="${DARK}" stroke-width="1.8" stroke-linejoin="round"><path d="M0 0Q-15 -15 -17 -4Q-17 5 0 2ZM0 0Q15 -15 17 -4Q17 5 0 2Z"/><path d="M0 2Q-12 4 -10 11Q-4 14 0 4ZM0 2Q12 4 10 11Q4 14 0 4Z"/></g><path d="M0 -5V8" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/></g>`;
const butte = (x, y, w, hh, c = '#d9774a', d = '#b85a34') => `<g><path d="M${x - w / 2 - hh * 0.3} ${y}L${x - w / 2} ${y - hh * 0.45}L${x - w * 0.42} ${y - hh}H${x + w * 0.42}L${x + w / 2} ${y - hh * 0.45}L${x + w / 2 + hh * 0.3} ${y}Z" fill="${c}" stroke="${d}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${x - w * 0.44} ${y - hh * 0.8}H${x + w * 0.44}M${x - w * 0.48} ${y - hh * 0.55}H${x + w * 0.48}" stroke="#f2b07a" stroke-width="3" opacity=".8"/><path d="M${x - w / 2 - hh * 0.1} ${y - hh * 0.26}H${x + w / 2 + hh * 0.1}" stroke="${d}" stroke-width="2.4" opacity=".5"/></g>`;
const pear = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#7fae68" stroke="#567f49" stroke-width="1.8"><ellipse cy="-13" rx="11" ry="14"/><ellipse cx="-13" cy="-28" rx="8.500" ry="11" transform="rotate(-28 -13 -28)"/><ellipse cx="12" cy="-32" rx="9" ry="12" transform="rotate(20 12 -32)"/><g fill="#f06a8f" stroke="#b8436a"><circle cx="-18" cy="-39" r="3.600"/><circle cx="14" cy="-45" r="4"/><circle cx="21" cy="-38" r="3.200"/></g></g>`;
/** Pirogue de cèdre toute simple, sans décor peint : cet art-là n’est pas à nous. */
const canoe = (x, y, s = 1, crew = '') => `<g transform="translate(${x} ${y}) scale(${s})">${crew}<path d="M-118 -25Q-100 -9 -72 -8H74Q98 -10 112 -38L124 -42Q120 -4 88 11H-84Q-110 6 -118 -25Z" fill="#b5713f" stroke="#7f4a24" stroke-width="2.6" stroke-linejoin="round"/><path d="M-104 -9Q-84 0 -70 0H78Q98 -2 112 -22" fill="none" stroke="#d99a62" stroke-width="3.600" stroke-linecap="round"/></g>`;
const pup = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-12 8Q-12 -8 0 -8T12 8V24H-12Z" fill="#8d6748" stroke="#5e4330" stroke-width="1.800"/><circle cx="-10" cy="-19" r="4" fill="#75523a"/><circle cx="10" cy="-19" r="4" fill="#75523a"/><circle cy="-13" r="12.500" fill="#ecd8bb" stroke="#5e4330" stroke-width="1.800"/><circle cx="-4.800" cy="-14" r="1.900" fill="${DARK}"/><circle cx="4.800" cy="-14" r="1.900" fill="${DARK}"/><path d="M-2.600 -10.500Q0 -12.500 2.600 -10.500Q0 -7.500 -2.600 -10.500Z" fill="#4a3528"/><path d="M-3 -6.500Q0 -4 3 -6.500" fill="none" stroke="${DARK}" stroke-width="1.500" stroke-linecap="round"/></g>`;
const paddle = (x, y) => `<g transform="translate(${x} ${y}) rotate(18)"><path d="M0 -34V16" stroke="#e2b277" stroke-width="4.400" stroke-linecap="round"/><path d="M-6 14Q0 8 6 14Q7 32 0 40Q-7 32 -6 14Z" fill="#e2b277" stroke="#9c6b38" stroke-width="1.600"/></g>`;
const bison = (x, y, s = 1, c = '#7a4f35') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0V-14M-20 0V-12M14 0V-12M23 0V-13" stroke="#4f3223" stroke-width="5" stroke-linecap="round"/><path d="M-36 -20Q-34 -42 -12 -46Q6 -46 28 -32Q36 -24 30 -10Q0 -4 -22 -9Q-38 -6 -42 -18Q-44 -28 -36 -20Z" fill="${c}"/><path d="M-46 -14Q-50 -36 -30 -44Q-14 -48 -8 -34Q-10 -14 -28 -8Q-42 -2 -46 -14Z" fill="#4f3223"/><path d="M-36 -36Q-46 -40 -44 -48" fill="none" stroke="#f0e2c4" stroke-width="3" stroke-linecap="round"/><circle cx="-38" cy="-24" r="1.800" fill="#fff"/></g>`;
/** Un grand tambour posé sur son pied, ses baguettes au repos. */
const bigDrum = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-52 2L-44 34M52 2L44 34M-12 12V38M12 12V38" stroke="#8a5f42" stroke-width="7" stroke-linecap="round"/><path d="M-72 -26V4Q-72 24 0 24T72 4V-26Z" fill="#b5713f" stroke="#7f4a24" stroke-width="2.600"/><path d="M-66 -16L-50 14L-34 -8L-16 20L0 -4L16 20L34 -8L50 14L66 -16" fill="none" stroke="#f3e3c2" stroke-width="2.600" stroke-linejoin="round"/><ellipse cy="-26" rx="72" ry="22" fill="#f6e8cb" stroke="#7f4a24" stroke-width="2.600"/><ellipse cy="-26" rx="50" ry="14" fill="none" stroke="#e2cda2" stroke-width="2.600"/><g stroke="#8a5f42" stroke-width="4" stroke-linecap="round"><path d="M-104 -22L-46 -32M104 -22L46 -32M-60 -52L-24 -34M60 -52L24 -34"/></g><g fill="#fff" stroke="#c9b48c" stroke-width="1.600"><ellipse cx="-41" cy="-33" rx="10" ry="6" transform="rotate(-10 -41 -33)"/><ellipse cx="41" cy="-33" rx="10" ry="6" transform="rotate(10 41 -33)"/><ellipse cx="-20" cy="-32" rx="9" ry="6" transform="rotate(26 -20 -32)"/><ellipse cx="20" cy="-32" rx="9" ry="6" transform="rotate(-26 20 -32)"/></g></g>`;
const lodge = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-52 0Q-44 -34 -12 -42Q20 -44 36 -22Q48 -10 52 0Z" fill="#a87a50" stroke="#6f4c30" stroke-width="2.200"/><path d="M-46 -6L-18 -28M-34 -2L6 -36M-12 -2L30 -28M12 -2L44 -14M-30 -30L10 -14M-6 -42L34 -8M-44 -14L-14 -4" stroke="#6f4c30" stroke-width="3.400" stroke-linecap="round"/><path d="M-26 -22L-2 -30M4 -10L26 -16M-22 -10L-4 -14" stroke="#d9b083" stroke-width="3" stroke-linecap="round"/></g>`;
const cattail = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke-linecap="round"><path d="M-10 0Q-12 -26 -18 -42M-2 0V-52M8 0Q10 -24 16 -38" stroke="#5f9a5a" stroke-width="3.200"/><path d="M-2 -50V-36M-17.500 -40L-14.500 -28" stroke="#8a5a34" stroke-width="7"/></g>`;
const house = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0V-13H14V0Z" fill="${c}"/><path d="M-17 -12L-10 -21H10L17 -12Z" fill="#fff" stroke="#a9b8da" stroke-width="1.200"/><path d="M-8 -9H-2V-3H-8ZM3 -9H9V-3H3Z" fill="#ffe08a"/></g>`;
const berg = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0L-30 -30L-12 -44L4 -34L18 -40L38 0Z" fill="#f7fbff" stroke="#a9c4e6" stroke-width="2" stroke-linejoin="round"/><path d="M-12 -44L-6 -14L6 0H38L18 -40L4 -34Z" fill="#cfe2f6"/></g>`;
/** Le vent d'automne, avec son écharpe. sulk : boudeur, il attend sa chanson ; sinon, il chante. */
const wind = (x, y, s = 1, sulk = true) => `<g transform="translate(${x} ${y}) scale(${s})"><g fill="none" stroke-linecap="round"><path d="M34 26Q70 40 104 22Q118 12 108 4Q98 0 96 10M30 34Q66 58 98 44" stroke="#b9cfe8" stroke-width="7"/><path d="M34 26Q70 40 104 22Q118 12 108 4Q98 0 96 10M30 34Q66 58 98 44" stroke="#f1f7fe" stroke-width="3.600"/></g><path d="M-44 14Q-52 -8 -34 -20Q-32 -42 -8 -42Q0 -56 16 -48Q22 -38 12 -36Q38 -34 40 -12Q54 4 40 22Q30 40 0 38Q-34 40 -44 14Z" fill="#eaf3fd" stroke="#9db8d8" stroke-width="2.600" stroke-linejoin="round"/>${sulk ? `<path d="M-24 -8Q-18 -3 -12 -8M8 -8Q14 -3 20 -8" fill="none" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/><path d="M-7 10Q-2 5 3 10" fill="none" stroke="${DARK}" stroke-width="2.600" stroke-linecap="round"/>` : `<path d="M-24 -6Q-18 -14 -12 -6M8 -6Q14 -14 20 -6" fill="none" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-2" cy="8" rx="6" ry="7.500" fill="#ff7d96" stroke="${DARK}" stroke-width="2.400"/>`}<ellipse cx="-29" cy="4" rx="6" ry="3.600" fill="#ff8fab" opacity=".5"/><ellipse cx="25" cy="4" rx="6" ry="3.600" fill="#ff8fab" opacity=".5"/><g fill="none" stroke-linecap="round"><path d="M-40 23Q-4 44 38 23Q62 32 88 58" stroke="#a8475f" stroke-width="15"/><path d="M-40 23Q-4 44 38 23Q62 32 88 58" stroke="#ffb35c" stroke-width="11.500"/><path d="M-41 20Q-4 41 38 20Q64 29 90 55" stroke="#ff7f8e" stroke-width="3.600"/><path d="M-39 27Q-4 48 37 27Q60 36 85 61" stroke="#ffe08a" stroke-width="3"/></g></g>`;
const swirl = (x, y, s = 1, c = '#fff', o = 0.85) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-60 0Q-20 -16 14 -4Q34 4 30 -14Q22 -28 8 -18M-52 12Q-6 2 34 12Q58 18 60 2Q56 -10 44 -4" fill="none" stroke="${c}" stroke-width="4.500" stroke-linecap="round" opacity="${o}"/>`;

const frame = (inner) => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
const flip = (inner) => `<g transform="translate(120 0) scale(-1 1)">${inner}</g>`;
const twice = (inner) => inner + flip(inner);
const galette = {
  name: 'Galette', body: '#8d6748', whiskers: true,
  back: twice('<circle cx="21" cy="47" r="8.500" fill="#75523a" stroke="#573d2b" stroke-width="2.200"/>'),
  extra: '<path d="M17.600 72C20 46 36 31.200 60 31.200C84 31.200 100 46 102.400 72Q96 93 60 94Q24 93 17.600 72Z" fill="#ecd8bb"/><ellipse cx="51.500" cy="83" rx="10.500" ry="7.500" fill="#fbf1e0"/><ellipse cx="68.500" cy="83" rx="10.500" ry="7.500" fill="#fbf1e0"/>',
  front: '<path d="M50 73Q60 68.500 70 73Q69.500 80.500 60 82Q50.500 80.500 50 73Z" fill="#4a3528"/><path d="M54.500 74Q58 72.300 61 73" fill="none" stroke="#a58a78" stroke-width="1.800" stroke-linecap="round"/><path d="M48 102Q46 91 60 90Q74 91 72 102Q60 109 48 102Z" fill="#b4b9c9" stroke="#7e8496" stroke-width="2"/><path d="M53 96Q57 93.500 62 94" fill="none" stroke="#e3e7f0" stroke-width="2.400" stroke-linecap="round"/><ellipse cx="44.500" cy="99" rx="7.500" ry="6.200" transform="rotate(-24 44.500 99)" fill="#75523a" stroke="#573d2b" stroke-width="2"/><ellipse cx="75.500" cy="99" rx="7.500" ry="6.200" transform="rotate(24 75.500 99)" fill="#75523a" stroke="#573d2b" stroke-width="2"/>',
};
const fissa = {
  name: 'Fissa', body: '#cfb088', belly: '#f7ead3',
  back: '<g stroke="#2f2a3a" stroke-width="1.800" stroke-linejoin="round"><path d="M86 98L116 26L124 30L104 100Z" fill="#4f4a60"/><path d="M84 94L104 18L113 20L98 98Z" fill="#655f7a"/></g><path d="M116 26L124 30L121 38L113 34ZM104 18L113 20L111 28L102 26Z" fill="#fff"/><path d="M44 42Q40 24 25 15Q43 15 52 25Q52 8 42 -3Q60 2 64 19Q68 5 80 -2Q79 13 75 24Q86 13 101 14Q91 26 81 44Z" fill="#5a463c" stroke="#3d2f28" stroke-width="2" stroke-linejoin="round"/><path d="M39 21Q47 27 50 36M52 9Q58 20 58 32M73 9Q67 20 66 32M89 20Q79 27 75 36" stroke="#a88a68" stroke-width="2.400" stroke-linecap="round"/>',
  extra: '<g stroke="#7a5f48" stroke-width="2.800" stroke-linecap="round"><path d="M39 46L36 52M50 43L49 49M70 43L71 49M81 46L84 52M22 88L25 94M29 96L33 101M98 88L95 94M91 96L87 101M47 100L48 105M60 101V106M73 100L72 105"/></g><path d="M36 71Q28 60 17.500 65Q19 76 35 77Z" fill="#5aa7e0"/><path d="M84 71Q92 60 102.500 65Q101 76 85 77Z" fill="#5aa7e0"/><path d="M27 63.500Q21 62 17.500 65Q18 71 23 74Q28 70 27 63.500ZM93 63.500Q99 62 102.500 65Q102 71 97 74Q92 70 93 63.500Z" fill="#f0743f"/>',
  front: '<path d="M71 79.500Q60 75.500 36 84.500Q22 89.500 12 91.500Q8.500 94 11 99.500Q14.500 95 26 95.500Q55 95.500 69 89.500Q75 84.500 71 79.500Z" fill="#8c879b" stroke="#47425a" stroke-width="2" stroke-linejoin="round"/><path d="M66 82Q52 81 36 87.500" fill="none" stroke="#b9b5c6" stroke-width="2.200" stroke-linecap="round"/><path d="M71 88Q50 91 24 93.500" fill="none" stroke="#47425a" stroke-width="1.800" stroke-linecap="round"/><circle cx="60" cy="83" r="1.400" fill="#47425a"/>',
};
const moufle = {
  name: 'Moufle', body: '#94613f',
  back: twice('<path d="M36 50Q6 52 5 24Q6 17 11 21Q15 37 42 38Z" fill="#f3e6ca" stroke="#a58a5c" stroke-width="2" stroke-linejoin="round"/>'),
  extra: '<path d="M13 84Q7 76 14 68Q9 57 20 51Q20 38 33 37Q39 25 51 29Q60 20 70 28Q82 25 87 37Q100 38 100 51Q111 57 106 68Q113 76 107 84Q101 91 96 84Q99 76 94 70Q95 62 86 61Q80 52 71 57Q60 48 49 57Q40 52 34 61Q25 62 26 70Q21 76 24 84Q19 91 13 84Z" fill="#5c3b28" stroke="#432a1c" stroke-width="2" stroke-linejoin="round"/><path d="M40 40Q44 34 51 38M58 33Q64 29 70 36M78 40Q84 38 88 45M26 53Q29 47 35 49" fill="none" stroke="#8a5f42" stroke-width="2.600" stroke-linecap="round"/>',
  front: '<path d="M42 100Q46 114 52 108Q56 121 61 110Q67 120 69 108Q76 113 78 99Z" fill="#5c3b28" stroke="#432a1c" stroke-width="1.800" stroke-linejoin="round"/><ellipse cx="60" cy="90" rx="22.500" ry="13" fill="#d3ab86" stroke="#8a5f42" stroke-width="2"/><ellipse cx="52" cy="85.500" rx="3" ry="3.800" fill="#5c3b28"/><ellipse cx="68" cy="85.500" rx="3" ry="3.800" fill="#5c3b28"/><path d="M50 94Q60 101 70 94" fill="none" stroke="#3b3355" stroke-width="2.400" stroke-linecap="round"/><g transform="translate(66 13)"><path d="M-14 4L-25 1L-24 8L-12 9Z" fill="#8a7468" stroke="#4d3f3a" stroke-width="1.600" stroke-linejoin="round"/><path d="M-14 6Q-12 -5 2 -5Q4 -13 11 -11Q18 -8 14 0Q12 13 -2 13Q-12 13 -14 6Z" fill="#a08a7c" stroke="#4d3f3a" stroke-width="1.800"/><path d="M15 -7L22 -4L15 -2Z" fill="#f3bd3a" stroke="#a87400" stroke-width="1.200" stroke-linejoin="round"/><circle cx="10.500" cy="-6" r="1.700" fill="#2f2a3a"/><path d="M-8 4Q-2 9 5 3" fill="none" stroke="#4d3f3a" stroke-width="1.600" stroke-linecap="round"/></g>',
};
const clapotis = {
  name: 'Clapotis', body: '#b8743f', whiskers: true,
  back: `<path d="M84 100Q112 112 122 92Q128 70 119 50Q112 44 105 52Q97 74 90 84Z" fill="#6e4f45" stroke="#49332c" stroke-width="2.200" stroke-linejoin="round"/><path d="M103 60L124 76M99 72L123 88M95 84L116 100M122 58L97 78M124.500 72L95 92M121 90L104 104" stroke="#9a7a6d" stroke-width="1.800" stroke-linecap="round"/>${twice('<circle cx="27" cy="39" r="9.500" fill="#96592c" stroke="#6b3d1c" stroke-width="2.200"/><circle cx="27" cy="39.500" r="4.600" fill="#dba877"/>')}`,
  extra: '<ellipse cx="60" cy="86" rx="23" ry="13.500" fill="#e4b98b"/>',
  front: '<path d="M52.500 85.500H59.600V96Q56 98.300 52.500 96ZM60.400 85.500H67.500V96Q64 98.300 60.400 96Z" fill="#fff" stroke="#8a6a4c" stroke-width="1.500" stroke-linejoin="round"/><path d="M49.500 74Q60 68.500 70.500 74Q70 82.500 60 83.500Q50 82.500 49.500 74Z" fill="#3f2a22"/><path d="M54 74.800Q58 72.800 61 73.600" fill="none" stroke="#a58a78" stroke-width="1.800" stroke-linecap="round"/><g transform="rotate(24 88 34)"><path d="M72 30H100V37H72Z" fill="#ffd23f" stroke="#a87400" stroke-width="1.600"/><path d="M72 30L62 33.500L72 37Z" fill="#f6e3c0" stroke="#a87400" stroke-width="1.600" stroke-linejoin="round"/><path d="M65 32.400L62 33.500L65 34.600Z" fill="#3b3355"/><path d="M96 30H103V37H96Z" fill="#ff8fa0" stroke="#a87400" stroke-width="1.600"/></g><path d="M20 105Q40 97 62 103T101 98" fill="none" stroke="#6b4a30" stroke-width="5.500" stroke-linecap="round"/><path d="M20 105Q40 97 62 103T101 98" fill="none" stroke="#c99a68" stroke-width="2.600" stroke-linecap="round"/><path d="M80 101Q82 90 92 89Q92 99 80 101ZM38 100Q32 91 23 92Q25 101 38 100Z" fill="#86bf6b" stroke="#4f8a45" stroke-width="1.500" stroke-linejoin="round"/>',
};
const pouffine = {
  name: 'Pouffine', body: '#f3f6fe',
  back: twice('<path d="M22 66Q0 84 12 108Q26 106 32 86Z" fill="#e6ecfa" stroke="#93a0c0" stroke-width="2.200" stroke-linejoin="round"/><path d="M12 84L20 86M10 94L19 95" stroke="#93a0c0" stroke-width="3" stroke-linecap="round"/>'),
  extra: `<path d="M60 58Q50 48 37 50Q22 55 23 71Q26 89 46 89Q56 88 60 80Q64 88 74 89Q94 89 97 71Q98 55 83 50Q70 48 60 58Z" fill="#fff" stroke="#cdd7ee" stroke-width="2.200"/>${twice('<circle cx="44" cy="70" r="12.500" fill="#ffe28a" stroke="#eebb3c" stroke-width="1.800"/>')}<g fill="none" stroke="#a3afcf" stroke-width="2.800" stroke-linecap="round"><path d="M42 38Q45 41 48 38M56 35Q60 38 64 35M72 38Q75 41 78 38M50 45Q53 48 56 45M65 45Q68 48 71 45M34 97Q38 100 42 97M48 100Q52 103 56 100M64 100Q68 103 72 100M78 97Q82 100 86 97M27 90Q30 93 34 91M86 91Q90 93 93 90M41 104Q45 106 49 104M71 104Q75 106 79 104"/></g>`,
  front: '<path d="M54.500 73Q60 68.500 65.500 73Q65 80 60 83Q55 80 54.500 73Z" fill="#4a4458" stroke="#332e42" stroke-width="1.600" stroke-linejoin="round"/><path d="M58 73.500Q60 72 62 73" fill="none" stroke="#9a94ac" stroke-width="1.600" stroke-linecap="round"/>',
};
const mirabelle = {
  name: 'Mirabelle', body: '#7d678c',
  back: `${twice('<path d="M42 58Q10 66 -1 44Q-10 16 2 1Q12 -7 26 8Q40 24 50 44Z" fill="#3f3448" stroke="#2b2333" stroke-width="1.600" stroke-linejoin="round"/><path d="M40 53Q14 58 5 40Q-2 18 6 8Q13 3 23 14Q34 26 45 45Z" fill="#ff9a3d"/><path d="M42 50Q22 36 7 12M38 52Q18 46 5 34M43 46Q32 28 20 12" fill="none" stroke="#3f3448" stroke-width="2.600" stroke-linecap="round"/><g fill="#fff"><circle cx="1" cy="9" r="1.900"/><circle cx="-1" cy="18" r="1.900"/><circle cx="-1" cy="27" r="1.900"/><circle cx="1" cy="36" r="1.900"/><circle cx="5" cy="45" r="1.900"/><circle cx="13" cy="51.500" r="1.900"/><circle cx="8" cy="1.500" r="1.900"/><circle cx="18" cy="2.500" r="1.900"/></g><path d="M30 82Q4 74 -2 92Q-2 114 18 118Q32 116 36 100Z" fill="#3f3448" stroke="#2b2333" stroke-width="1.600" stroke-linejoin="round"/><path d="M30 86Q8 79 4 93Q5 109 18 112Q29 110 32 100Z" fill="#ffab52"/><path d="M30 92L6 92M30 96L13 109" stroke="#3f3448" stroke-width="2.400" stroke-linecap="round"/>')}<path d="M52 34Q50 14 41 4M68 34Q70 14 79 4" fill="none" stroke="#2b2333" stroke-width="3" stroke-linecap="round"/><circle cx="40.500" cy="3.500" r="4.200" fill="#2b2333"/><circle cx="79.500" cy="3.500" r="4.200" fill="#2b2333"/>`,
  extra: '<path d="M60 53Q48 43 35 49Q22 57 24 73Q29 93 60 94Q91 93 96 73Q98 57 85 49Q72 43 60 53Z" fill="#ffe9d0"/><g fill="#fff"><circle cx="50" cy="38" r="2.200"/><circle cx="60" cy="36" r="2.200"/><circle cx="70" cy="38" r="2.200"/><circle cx="55" cy="44" r="1.800"/><circle cx="65" cy="44" r="1.800"/><circle cx="40" cy="100" r="2.200"/><circle cx="50" cy="102" r="2.200"/><circle cx="60" cy="103" r="2.200"/><circle cx="70" cy="102" r="2.200"/><circle cx="80" cy="100" r="2.200"/></g>',
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const FLUTE = '<g transform="rotate(-38 32 32)"><path d="M-6 26H64Q68 26 68 32T64 38H-6Q-12 38 -12 32T-6 26Z" fill="#c9793f" stroke="#7f4a24" stroke-width="2.200"/><path d="M-6 29.500H63" stroke="#eab27e" stroke-width="2.400" stroke-linecap="round"/><path d="M3 21H15L18 27H1Z" fill="#8a4a26" stroke="#5c3018" stroke-width="1.600" stroke-linejoin="round"/><path d="M19 27.500H23.500V32H19Z" fill="#3a1f12"/><path d="M4 26V38M14 26V38" stroke="#f3e3c2" stroke-width="2.200"/><g fill="#3a1f12"><circle cx="31" cy="32" r="2.200"/><circle cx="37.500" cy="32" r="2.200"/><circle cx="44" cy="32" r="2.200"/><circle cx="50.500" cy="32" r="2.200"/><circle cx="57" cy="32" r="2.200"/></g></g>';
const ICON = {
  galet: icon('<path d="M8 44Q6 28 24 25Q46 24 46 40Q46 54 28 55Q11 56 8 44Z" fill="#b4b9c9" stroke="#7e8496" stroke-width="2.400"/><path d="M15 38Q18 31 27 31" fill="none" stroke="#e3e7f0" stroke-width="3" stroke-linecap="round"/><g transform="rotate(28 44 20)"><path d="M32 26Q30 8 46 6Q58 10 56 26Q46 32 32 26Z" fill="#5a6fb8" stroke="#37477f" stroke-width="2.200" stroke-linejoin="round"/><path d="M37 24Q37 13 46 11M43 26Q44 18 50 15" fill="none" stroke="#a9b8ea" stroke-width="2.200" stroke-linecap="round"/></g><path d="M20 18L15 10M28 15L27 6M12 24L4 20" stroke="#ffbe3d" stroke-width="3.400" stroke-linecap="round"/>'),
  flute: icon(FLUTE),
  battement: icon('<path d="M10 34V46Q10 56 32 56T54 46V34Z" fill="#b5713f" stroke="#7f4a24" stroke-width="2.200"/><path d="M12 40L20 52L27 43L32 54L37 43L44 52L52 40" fill="none" stroke="#f3e3c2" stroke-width="2" stroke-linejoin="round"/><ellipse cx="32" cy="34" rx="22" ry="8.500" fill="#f6e8cb" stroke="#7f4a24" stroke-width="2.200"/><path d="M32 30Q19 21 20 13Q22 6 28 8Q31 9 32 13Q33 9 36 8Q42 6 44 13Q45 21 32 30Z" fill="#ef6f6c" stroke="#b8433f" stroke-width="2" stroke-linejoin="round"/><path d="M13 22Q9 15 13 8M51 22Q55 15 51 8M7 25Q1 15 7 5M57 25Q63 15 57 5" fill="none" stroke="#ffbe3d" stroke-width="2.800" stroke-linecap="round"/>'),
  goutte: icon(`<g transform="translate(3 16) scale(.415)">${drumSVG(1).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><path d="M20 3Q28 12 20 17Q12 12 20 3Z" fill="#6cc0ea" stroke="#3a86b4" stroke-width="1.800" stroke-linejoin="round"/>${note(41, 21, 0.95, '#3a9a8a')}`),
  rire: icon('<circle cx="32" cy="34" r="24" fill="#f3f6fe" stroke="#93a0c0" stroke-width="2.400"/><path d="M16 30Q21 22 27 30M37 30Q43 22 48 30" fill="none" stroke="#3b3355" stroke-width="3.400" stroke-linecap="round"/><path d="M18 38H46Q44 53 32 53T18 38Z" fill="#ff7d96" stroke="#3b3355" stroke-width="2.400" stroke-linejoin="round"/><path d="M29 31Q32 28.500 35 31Q34.500 35 32 36.500Q29.500 35 29 31Z" fill="#4a4458"/><path d="M8 28Q3 35 8 38Q13 35 8 28ZM56 28Q61 35 56 38Q51 35 56 28Z" fill="#8fd0f5" stroke="#4f9fd0" stroke-width="1.600"/><path d="M14 9L11 3M32 6V0M50 9L53 3" stroke="#ffbe3d" stroke-width="3" stroke-linecap="round"/>'),
  echarpe: icon('<g stroke-linejoin="round" stroke-linecap="round"><path d="M22 30L14 58L29 61L34 34Z" fill="#ffb35c" stroke="#a8475f" stroke-width="2.200"/><path d="M36 31Q48 32 52 42Q55 52 61 52L58 62Q46 60 42 49Q39 41 32 40Z" fill="#ffb35c" stroke="#a8475f" stroke-width="2.200"/><path d="M19 42L32 45M16.500 50L30.500 53" stroke="#ff7f8e" stroke-width="4"/><path d="M44 35.500L38 42.500M51 43.500L43 50.500M55.500 52L51 59.500" stroke="#ff7f8e" stroke-width="4"/><path d="M8 18Q8 6 32 6T56 18Q56 34 32 34T8 18Z" fill="#ffb35c" stroke="#a8475f" stroke-width="2.200"/><path d="M11 21Q18 29 32 29T53 21" fill="none" stroke="#ff7f8e" stroke-width="4"/><path d="M10 16Q17 24.500 32 24.500T54 16" fill="none" stroke="#ffe08a" stroke-width="3.200"/><path d="M17 16Q20 10 32 10T47 16Q42 20 32 20T17 16Z" fill="#c9655c" stroke="#a8475f" stroke-width="1.800"/></g>'),
};

// ---------- Musique (mélodies composées pour l'appli) ----------
const MI = 64; // la note la plus grave de notre flûte
const penta = (text, tonic = MI) => modeTune('sentierPenta', tonic, text);
const low = (text) => penta(text, 52); // la voix de Moufle
const rest = (beats) => Object.assign([], { beats });
const later = (notes, by, beats = notes.beats + by) => Object.assign(notes.map((n) => ({ ...n, at: n.at + by })), { beats });

// Des vagues de la baie : tout le monde fredonne, un coup de pagaie toutes les quatre pulsations.
const PADDLE_AIR = penta('3:4 4:2 3:2 | 2:4 1:4 | 3:4 4:2 5:2 | 4:8 | 6:4 5:2 4:2 | 3:4 4:2 3:2 | 2:4 3:2 2:2 | 1:8');
const CANYON_AIR = penta('4:3 5 6:4 | 5 4 3:2 4:4 | 3:3 4 5:4 | 4 3 2:2 3:4 | 6:3 5 7:2 6:2 | 5:2 4:2 5:4 | 4:3 3 2:2 3:2 | 2:2 1:6');

// L'appel de Moufle, et une réponse toute différente.
const CALLS = [
  ['4:2 5 6 4:2 5:2', '3 4 3 2 1:4'],
  ['6:2 5 6 4:2 6:2', '4 3 2 3 1:4'],
  ['4 5 6 7 6:2 5:2', '5 4 3:2 2 1 1:2'],
  ['5:2 4 5 6 5 4:2', '3:2 2 3 1:4'],
].map((pair) => pair.map(low));
const HEARTBEAT = hits('X-x-X-x-');
const oneOf = (a) => a[Math.floor(Math.random() * a.length)];

/** Le troupeau et l'appel de Moufle : deux échanges de suite, toujours de la même manière. */
function herd(way, level = 0, first = 0) {
  const [[a, a2], [b, b2]] = [CALLS[first], CALLS[(first + 1) % CALLS.length]];
  const gap = rest(8);
  const [solo, group] = {
    echo: [join(a, gap, b, gap), join(gap, a, gap, b)],
    reponse: [join(a, gap, b, gap), join(gap, a2, gap, b2)],
    ensemble: [join(a, a2, b, b2), join(a, a2, b, b2)],
    tuilage: [join(a, rest(4), b, rest(4)), join(rest(4), a, rest(4), b)],
  }[way];
  return { pulse: [0.28, 0.26, 0.23][level], parts: [
    { instrument: 'sentierVoix', notes: solo, vel: 0.95 },
    { instrument: 'sentierChoeur', notes: group, vel: 0.95 },
    { instrument: 'grandTambour', notes: loop(HEARTBEAT, solo.beats), vel: 0.6 },
  ] };
}

const drops = (text, vel = 0.75) => ({ instrument: 'tambourEau', notes: penta(text), vel });
const LAKE_AIR = '1 4 3 4 6:2 4:2 | 5 4 3 2 3:2 4:2 | 1 4 3 4 6:2 7:2 | 6 5 4 3 4:4 | 6 5 6 7 6:2 4:2 | 5 4 3 2 3:2 1:2 | 2 3 4 3 2:2 3:2 | 1 1 1:6';

/** Une mélodie pour deux : les notes paires à l'un, les notes impaires à l'autre. */
const HOCKET = penta('4 5 6 5 4 3 4 6 | 5 4 3 4 3 2 3 4 | 6 7 6 5 4 5 6 5 | 4 3 2 3 1:4');
const half = (notes, odd) => Object.assign(notes.filter((_, i) => i % 2 === odd), { beats: notes.beats });

const COLORS = { galet: '#2f8fb8', flute: '#cf6a3a', battement: '#b3861a', goutte: '#3a9a8a', rire: '#7b7fd0', echarpe: '#e0685a' };

const SKY = penta('6:3 7 6:4 | 5:2 6 5 4:4');
const BIRD = penta('5:2 4 5 6:2 5:2 | 4 5 4 3 4:4');
const LEAF = penta('4:3 3 4:2 3:2 | 2:2 3:2 2:4');
const ROOT = penta('2:3 3 2:2 1:2 | 2 1 1:2 1:4');
const WIND = {
  type: 'compose', slots: 4, shape: [0, 1, 2, 3], pulse: 0.24, tonic: MI, preview: 'cedre',
  start: 'Et si on offrait une chanson au vent ?',
  slotNames: [['1', 'tout là-haut'], ['2', 'on descend'], ['3', 'encore un peu'], ['4', 'la maison']],
  ask: 'Choisis quatre phrases. Pars du haut du ciel, puis descends l’escalier, marche après marche, jusqu’à la maison.',
  hint: 'Le vent reste suspendu en l’air… Touche la dernière case pour la vider, puis finis par une carte 🏠 qui se pose sur le Mi.',
  praise: 'Écoute ! Le vent chante ton air ! 🍂',
  cookLabel: '🍃 Souffler dans la flûte', doneLabel: 'C’est son air ! ✨',
  // Les voix retrouvées pendant le voyage accompagnent la flûte.
  layers: [['galets', 'Galets', COLORS.galet], ['echo', 'Écho', COLORS.flute], ['battement', 'Battement', COLORS.battement], ['gouttes', 'Gouttes', COLORS.goutte], ['rires', 'Rires', COLORS.rire]].map(([id, name, color]) => ({ id, name, color })),
  cards: [
    { id: 'soleil', name: 'Soleil', color: '#f0b429', notes: SKY },
    { id: 'nuage', name: 'Nuage', color: '#5cbdf0', notes: penta('7:2 6 5 6:2 5:2 | 4:2 5:2 3:4') },
    { id: 'oiseau', name: 'Oiseau', color: '#b197fc', notes: BIRD },
    { id: 'feuille', name: 'Feuille', color: '#ff8a5c', notes: LEAF },
    { id: 'riviere', name: 'Rivière', color: '#3fb5a3', home: true, notes: penta('4:2 5 4 3:2 4:2 | 3 2 3 2 1:4') },
    { id: 'racine', name: 'Racine', color: '#b98452', home: true, notes: ROOT },
  ],
  arrange(phrases, layers) {
    const air = join(...phrases);
    const { beats } = air;
    const parts = [{ instrument: 'cedre', notes: air, vel: 0.95 }];
    if (layers.has('echo')) parts.push({ instrument: 'cedre', notes: later(air, 3, beats + 4), vel: 0.26 });
    if (layers.has('battement')) parts.push({ instrument: 'grandTambour', notes: loop(hits('Xx------'), beats), vel: 0.5 });
    if (layers.has('galets')) parts.push({ instrument: 'sentierGalet', notes: loop(hits('----X-x-'), beats), vel: 0.3 });
    if (layers.has('gouttes')) parts.push({ instrument: 'tambourEau', notes: loop(penta('- - 4 - 6 - 4 -'), beats), vel: 0.4 });
    if (layers.has('rires')) parts.push({ instrument: 'gorge', notes: join(...phrases.map((p) => join(rest(p.beats - 3), penta('6 7 6')))), vel: 0.34 });
    return { pulse: 0.24, parts };
  },
};

export default {
  id: 'amerique',
  title: 'Les voix du sentier',
  subtitle: 'Une loutre qui fait toc, un canyon sans écho et un vent à faire chanter',
  color: '#c4583c',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 38L33 10" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M12 26L18 20" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><g fill="#c4583c"><circle cx="16" cy="27" r="1.900"/><circle cx="21" cy="22" r="1.900"/><circle cx="26" cy="17" r="1.900"/></g><path d="M29 28H37Q43.500 28 43 22.500Q41.500 18 37.500 20.500M22 35.500H38Q44.500 36 43 41Q40.500 44.500 37 42" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/></svg>',
  intro: 'C’est l’automne en Amérique du Nord, et le vent a fait une bêtise : il a emporté toutes les voix du sentier dans son écharpe ! {ami} et toi, vous partez les retrouver, d’un océan à l’autre. En chemin, vous découvrirez des musiques de plusieurs peuples qui vivent ici depuis des milliers d’années.',
  outro: 'Le matin chante d’un océan à l’autre, et le vent a enfin sa chanson. Tu peux rejouer chaque étape, et lui inventer un nouvel air quand tu veux.',
  // Une flûte en cèdre, seule, qui laisse au vent le temps de répondre.
  music: {
    mode: 'sentierPenta', tonic: 64, pulse: 0.55, rest: [9, 18], leads: [['cedre', 0.4]], kinds: ['seul', 'calme', 'echo'],
    pad: { kind: 'souffle', chords: [[1, 4], [1], [3, 6]], vel: 0.8 },
    cells: ['1:2 2 3:3 4:2 | 3:6', '5:3 4 3:4', '4:2 3 2 1:4', '6:3 5 4 3:5', '3 4 3 2:3 1:5', '2 3 5:4 4:2 3:4', '1:3 2 1:4', '3~4:4 3 2:5', '6 5 4:3 3 2 1:5'],
    steps: {
      baie: { ostinato: [{ instrument: 'sentierPagaie', vel: 0.12, hits: 'X---x---' }], kinds: ['berce', 'seul', 'calme'] },
      plaine: { ostinato: [{ instrument: 'grandTambour', vel: 0.1, hits: 'X-x-----' }], kinds: ['berce', 'echo', 'seul'] },
      lac: { ostinato: [{ instrument: 'tambourEau', vel: 0.12, hits: 'X---x-x-' }], kinds: ['berce', 'seul', 'calme'] },
      neige: { pulse: 0.62, leads: [['cedre', 0.36], ['sentierVoix', 0.16]], kinds: ['calme', 'duo', 'seul'], pad: { kind: 'voix', chords: [[1, 4], [1]], vel: 0.6 } },
      aurore: { leads: [['cedre', 0.4], ['sentierChoeur', 0.14, -12]], kinds: ['duo', 'seul', 'calme'], pad: { kind: 'voix', chords: [[1, 4], [3, 6], [2, 5], [1, 4]], vel: 0.7 } },
    },
  },
  bag: 'Les voix retrouvées',
  replayLabel: '🎶 Écouter l’air du vent',
  reward: { accessory: 'sentierEcharpe', name: 'Écharpe de l’aurore', text: 'Le vent n’a plus rien à y cacher : il a sa propre chanson. Il offre à {ami} son écharpe aux couleurs du matin.' },

  // D'ouest en est, comme sur une vraie carte : le Pacifique, le canyon, les plaines, les Grands Lacs, l'Arctique, l'aurore.
  // Chaque paysage est gris (.sentier-gris-N) tant que sa voix n'est pas revenue ; .map-after : le matin, à la fin.
  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><filter id="sentierFlou" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="13"/></filter></defs>
    <rect width="680" height="340" fill="#6fc0de"/>
    <path d="M196 0H600Q634 28 622 60Q640 92 610 126Q640 150 628 190Q652 216 626 250Q640 296 606 340H78Q92 300 74 268Q104 246 92 212Q116 184 98 150Q124 120 112 84Q150 60 150 34Q172 20 196 0Z" fill="#a9cb84"/>
    <path d="M600 0Q634 28 622 60Q640 92 610 126Q640 150 628 190Q652 216 626 250Q640 296 606 340M196 0Q172 20 150 34Q150 60 112 84Q124 120 98 150Q116 184 92 212Q104 246 74 268Q92 300 78 340" fill="none" stroke="#fbeccb" stroke-width="7" stroke-linecap="round"/>
    <path d="M190 0H598Q630 26 620 58Q600 84 566 80Q540 104 500 96Q470 118 430 104Q396 120 360 102Q326 112 300 92Q262 96 244 72Q206 76 186 50Q170 24 190 0Z" fill="#f1f6fe"/><path d="M186 50Q206 76 244 72Q262 96 300 92Q326 112 360 102Q396 120 430 104Q470 118 500 96Q540 104 566 80Q600 84 620 58" fill="none" stroke="#d3e0f5" stroke-width="6"/>
    <path d="M222 138Q300 112 372 138Q402 176 372 220Q330 256 270 242Q212 222 206 184Q206 154 222 138Z" fill="#ecd27c"/><path d="M232 176Q296 156 366 180M226 206Q300 188 364 212" fill="none" stroke="#d6b856" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    <path d="M92 268Q104 238 146 236Q196 220 244 246Q282 268 278 304Q276 326 262 340H84Q92 300 92 268Z" fill="#eda06c"/><path d="M98 318Q150 292 186 308T272 300" fill="none" stroke="#5fc2cf" stroke-width="8" stroke-linecap="round"/>
    <path d="M356 262Q352 240 376 238Q394 232 404 244Q424 230 446 240Q472 234 474 252Q464 268 444 262Q428 276 408 268Q380 286 356 262Z" fill="#5cb2dc" stroke="#e8f3d2" stroke-width="3"/><path d="M432 292Q450 278 474 288Q498 284 500 300Q484 314 460 306Q438 312 432 292Z" fill="#5cb2dc" stroke="#e8f3d2" stroke-width="3"/>
    ${peak(158, 172, 74, 76)}${peak(196, 186, 60, 54, '#9ab3c6', '#7f9ab0')}
    ${cedar(120, 178, 0.5)}${cedar(140, 194, 0.6)}${cedar(122, 232, 0.5)}${cedar(166, 202, 0.42)}
    ${butte(238, 300, 40, 44)}${butte(130, 304, 30, 34, '#e08a56', '#b85a34')}${pear(224, 326, 0.55)}
    ${bison(322, 176, 0.5)}${bison(352, 194, 0.36, '#8a5a3c')}${bison(250, 172, 0.34, '#8a5a3c')}${tuft(262, 226, 0.5, '#c2a23e')}${tuft(336, 226, 0.45, '#c2a23e')}
    ${lodge(484, 262, 0.42)}${cedar(350, 300, 0.42, '#5a9468', '#437550')}${cedar(370, 312, 0.5, '#5a9468', '#437550')}${waves([[372, 256], [424, 254], [456, 298]])}
    ${[['#e8604f', 366], ['#4f9fc9', 390], ['#f0b429', 414]].map(([c, x], i) => house(x, 62 + (i % 2) * 6, c, 0.62)).join('')}${berg(548, 58, 0.62)}${berg(248, 44, 0.42)}
    ${maple(524, 196, 0.5)}${maple(552, 182, 0.42, '#f0973f', '#c26f22')}${maple(540, 246, 0.56, '#f0b83f', '#c78a1c')}${maple(574, 296, 0.6)}${maple(520, 316, 0.46, '#f0973f', '#c26f22')}${maple(588, 154, 0.36, '#f0b83f', '#c78a1c')}
    ${canoe(48, 296, 0.3)}${waves([[14, 246], [28, 150], [20, 96], [64, 326], [640, 252], [646, 310]])}
    ${[
    '<path d="M-20 -20H150Q170 90 216 140Q176 190 104 236L70 380H-20Z"/>', '<path d="M84 230Q200 200 290 262L310 360H60Z"/>', '<path d="M190 116Q300 84 396 116Q430 190 372 240Q300 268 216 226Q176 180 190 116Z"/>',
    '<path d="M300 268Q360 200 440 200Q520 208 516 280L520 360H300Z"/>', '<path d="M150 -20H640V96Q560 130 506 190Q440 210 412 190Q400 120 330 104L170 76Z"/>', '<ellipse cx="596" cy="224" rx="98" ry="150"/>',
  ].map((shape, i) => `<g class="map-before sentier-gris sentier-gris-${i + 1}" filter="url(#sentierFlou)" fill="#8a8a8a" style="mix-blend-mode:saturation">${shape}</g><g class="map-before sentier-gris sentier-gris-${i + 1} sentier-brume" filter="url(#sentierFlou)" fill="#a7aabf" opacity=".34">${shape}</g>`).join('')}
    <g class="map-before">${swirl(250, 128, 0.8)}${swirl(520, 128, 0.7)}${note(268, 112, 0.7, '#fff')}${note(540, 108, 0.6, '#fff')}${wind(612, 66, 0.62)}</g>
    <g class="map-after"><circle cx="664" cy="92" r="112" fill="#fff0b8" opacity=".4"/><circle cx="664" cy="92" r="78" fill="#ffe9a8" opacity=".7"/><circle cx="664" cy="92" r="46" fill="#ffd05a"/>${wind(566, 40, 0.5, false)}${bird(300, 30, 1)}${bird(330, 18, 0.8)}${bird(206, 116, 0.9)}${bird(470, 40, 0.8)}${monarch(500, 160, 0.8, 14)}${monarch(596, 262, 0.7, -16)}${monarch(556, 134, 0.6, 20)}${note(520, 24, 0.8, '#e0685a')}${note(484, 66, 0.7, '#7c6cf0')}${note(222, 214, 0.7, '#cf6a3a')}${note(36, 180, 0.7, '#fff')}${daisy(276, 230, '#b48be0', 0.6)}${daisy(312, 236, '#f08bb4', 0.6)}${daisy(498, 226, '#b48be0', 0.6)}</g>
    <g fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"><path d="M84 224Q124 268 158 274"/><path d="M212 268Q258 262 280 226"/><path d="M322 214Q352 222 382 246"/><path d="M432 246Q486 200 470 146"/><path d="M492 126Q572 128 600 184"/></g></svg>`,

  steps: [
    {
      id: 'baie', name: 'La baie aux pagaies', learn: 'la pulsation', pos: [9.5, 61], ambience: 'sentierBaie', color: COLORS.galet,
      scene: frame(`<rect width="680" height="240" fill="#c9e8ee"/><circle cx="452" cy="52" r="24" fill="#fff3cf"/>${cloud(250, 44, 0.9)}${cloud(560, 70, 0.8)}${peak(140, 134, 230, 96, '#a3c0cf', '#8dadbf')}${peak(300, 134, 170, 62, '#b1cbd8', '#9cbaca')}${peak(560, 134, 240, 78, '#a3c0cf', '#8dadbf')}<path d="M0 132H680V240H0Z" fill="#4f9fc0"/><path d="M-10 142Q40 116 118 126Q160 128 176 142ZM420 142Q470 122 560 124Q640 122 700 142Z" fill="#6fa58a"/>${cedar(40, 134, 0.7)}${cedar(74, 132, 0.9)}${cedar(112, 134, 0.7)}${cedar(142, 138, 0.5)}${cedar(476, 134, 0.7)}${cedar(518, 130, 0.95)}${cedar(560, 130, 0.75)}${cedar(608, 132, 0.95)}${cedar(646, 134, 0.7)}${waves([[200, 154], [440, 158], [250, 206], [400, 210], [560, 164], [60, 170], [118, 190]])}${canoe(338, 178, 0.8, `${pup(-54, -24)}${pup(2, -24)}${pup(58, -24)}`)}<g transform="translate(338 178) scale(.8) translate(-338 -178)">${paddle(302, 165)}${paddle(358, 165)}${paddle(414, 165)}</g><path d="M0 222Q170 206 340 220T680 212V240H0Z" fill="#e3d6bd"/>${pebbles([[250, 228, 8], [276, 232, 6, '#8f95a8'], [330, 230, 9, '#c9b8a2'], [362, 234, 6], [418, 228, 8, '#8f95a8'], [446, 233, 6, '#c9b8a2'], [90, 226, 9], [606, 226, 9], [560, 230, 6, '#8f95a8']])}`),
      who: { creature: galette, role: 'la loutre de mer' },
      story: [
        'Toc, toc, toc… Oh, de la visite ! Je suis Galette. Ici, sur la côte du Pacifique, je casse mes coquillages sur mon caillou. C’est pratique, et ça fait de la musique !',
        'Mais depuis que le vent d’automne est passé, quel désordre ! Il a tout emporté dans son écharpe, même le « plouf » des pagaies. Mes petits pagaient chacun de leur côté, et la pirogue tourne en rond.',
        'Tu m’aides à leur redonner la pulsation ? Quand tout le monde la sent, la pirogue file toute seule !',
      ],
      discover: {
        title: 'La pulsation',
        text: 'La pulsation, c’est le battement régulier d’une musique, comme des pas ou des coups de pagaie. On ne la joue pas toujours, mais on la sent toujours. Sur elle, on peut poser plein de rythmes différents !',
        demos: [
          { label: 'Chacun de son côté', score: { pulse: 0.17, parts: [{ instrument: 'sentierPagaie', notes: hits('X----x---X-------x-----X--x------X---x'), vel: 0.8 }, { instrument: 'sentierPagaie', notes: hits('--x---X-----x--X----x-------X---x-----'), vel: 0.6 }, { instrument: 'sentierGalet', notes: hits('---X--x-x-----X-x---xx-----X--x--X----'), vel: 0.4 }] } },
          { label: 'Tous ensemble', score: { pulse: 0.24, parts: [{ instrument: 'sentierPagaie', notes: loop(hits('X---X---'), 32), vel: 0.85 }, { instrument: 'sentierGalet', notes: join(rest(16), loop(hits('X-x-X-xx'), 16)), vel: 0.6 }] } },
          { label: 'L’air pour pagayer', score: { pulse: 0.24, parts: [{ instrument: 'sentierVoix', notes: PADDLE_AIR, vel: 0.9 }, { instrument: 'sentierChoeur', notes: join(rest(32), Object.assign(PADDLE_AIR.filter((n) => n.at >= 32).map((n) => ({ ...n, at: n.at - 32 })), { beats: 32 })), vel: 0.6 }, { instrument: 'sentierPagaie', notes: loop(hits('X---X---'), 64), vel: 0.65 }, { instrument: 'sentierGalet', notes: loop(hits('----x-x-'), 64), vel: 0.4 }] } },
        ],
        truth: 'L’été, des familles de nombreux peuples de la côte du Pacifique voyagent ensemble en pirogue, d’un village à l’autre. Chez les Tulalip, on chante en pagayant. Ils ont même un chant pour les grosses vagues ! L’air de Galette, lui, est inventé pour l’appli.',
        legendTitle: '🛶 Une idée à garder',
        legend: 'En 1990, des pagayeurs quileutes ont écrit dix règles de la pirogue. La première dit à peu près ceci : même contre le vent, chaque coup de pagaie te rapproche du but. Et ça marche aussi pour la musique !',
      },
      challenge: {
        type: 'rhythm', skill: 'reading', instrument: 'sentierGalet', guide: 'sentierPagaie', icon: ICON.galet, bar: 8, group: 4,
        start: 'Les pagaies battent la pulsation. Toi, joue avec le caillou !',
        hint: 'Presque ! Écoute les pagaies : elles te donnent la pulsation. Tape quand les ronds pleins s’allument.',
        pulse: [0.3, 0.25, 0.21],
        patterns: [
          [{ name: 'Au rythme des pagaies', hits: 'X---X---' }, { name: 'Un coquillage de plus', hits: 'X---X-X-' }, { name: 'Les petites vagues', hits: 'X-X-X-X-' }],
          [{ name: 'Un coquillage de plus', hits: 'X---X-X-' }, { name: 'La moule têtue', hits: 'X-xxX---' }, { name: 'Le clapot', hits: 'X-xxX-X-' }],
          [{ name: 'Le clapot', hits: 'X-xxX-X-' }, { name: 'La vague de travers', hits: 'X--x--X-' }, { name: 'Le grand festin', hits: 'X-xxXxX-' }],
        ],
      },
      win: 'Regarde, ils filent tout droit ! Tiens, voilà mon deuxième meilleur caillou. Le premier, je le garde.',
      souvenir: { id: 'galet', listen: 2, name: 'Le caillou de Galette', icon: ICON.galet, text: 'Toc, toc, toc : une pulsation qui tient dans la poche.' },
    },
    {
      id: 'canyon', name: 'Le canyon sans écho', learn: 'la flûte et sa gamme de cinq notes', pos: [27, 80], ambience: 'sentierCanyon', color: COLORS.flute,
      scene: frame(`<rect width="680" height="240" fill="#9fdcee"/><circle cx="340" cy="42" r="20" fill="#fff3cf"/>${cloud(372, 88, 0.6)}<path d="M150 150L164 96H262L276 122H314L326 150ZM366 150L380 108H424L436 84H548L560 150Z" fill="#efb27e"/><path d="M168 108H262M376 122H552" stroke="#f8cfa4" stroke-width="5" opacity=".8"/><path d="M0 0H214Q206 32 220 48Q196 70 210 92Q190 118 206 146L238 190H0ZM680 0H470Q480 26 462 46Q486 70 470 96Q488 120 474 148L440 190H680Z" fill="#d9774a"/><path d="M0 22H211M0 62H212M0 108H198M0 150H212M472 24H680M470 66H680M478 110H680M470 152H680" stroke="#f0a070" stroke-width="9" opacity=".75"/><path d="M0 44H218M0 84H208M0 128H198M464 44H680M473 86H680M482 130H680" stroke="#b85a34" stroke-width="4" opacity=".55"/><path d="M0 168Q120 148 236 184Q340 196 444 184Q560 148 680 168V240H0Z" fill="#e89a62"/><path d="M340 152Q318 168 350 184T320 212Q300 226 318 240H398Q392 222 402 206T372 176Q360 166 352 152Z" fill="#58bccb"/><path d="M342 172q8 -4 14 0M344 206q8 -4 16 0M340 226q8 -4 16 0" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".8"/><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"><path d="M242 22Q255 38 242 54M258 14Q277 38 258 62M438 22Q425 38 438 54M422 14Q403 38 422 62"/></g>${pear(256, 214, 0.9)}${pear(446, 216, 0.75)}${tuft(420, 222, 0.6, '#a9a04e')}${tuft(230, 226, 0.6, '#a9a04e')}${pebbles([[290, 228, 7, '#c97a4c'], [420, 232, 6, '#c97a4c']])}`),
      who: { creature: fissa, role: 'le grand géocoucou, l’oiseau qui court' },
      story: [
        'Vite vite vite, bonjour ! Fissa, grand géocoucou, l’oiseau qui court plus qu’il ne vole. J’ai trois minutes. Non, deux !',
        'Avant, je criais « ohé ! », et le canyon répondait « ohé ! ». Depuis le passage du vent : rien. Pas un écho. C’est long, une conversation tout seul !',
        'Une flûte en bois de cèdre peut le réveiller. Celle-ci n’a que cinq notes amies, et elles vont toutes bien ensemble. Je joue, tu es l’écho. Prêt ? Partez !',
      ],
      discover: {
        title: 'Cinq notes amies',
        text: 'Prends une gamme de sept notes, et enlève les deux qui se serrent trop contre leurs voisines, Fa♯ et Do. Il en reste cinq : Mi, Sol, La, Si, Ré. C’est une gamme pentatonique mineure. En grec, « pente » veut dire cinq !',
        demos: [
          { label: 'Sept notes', score: { pulse: 0.24, parts: [{ instrument: 'cedre', notes: modeTune('sentierMineur', MI, '1:2 2:2 3:2 4:2 5:2 6:2 7:2 8:5') }] } },
          { label: 'Cinq notes', score: { pulse: 0.24, parts: [{ instrument: 'cedre', notes: penta('1:2 2:2 3:2 4:2 5:2 6:5') }] } },
          { label: 'L’air du canyon', score: { pulse: 0.27, echo: 3, parts: [{ instrument: 'cedre', notes: CANYON_AIR, vel: 0.9 }] } },
        ],
        pads: { instrument: 'cedre', midis: [64, 67, 69, 71, 74, 76], text: 'Regarde les trous : on lève un doigt de plus à chaque note. Invente un air ! Ici, toutes les notes vont bien ensemble.' },
        truth: 'Beaucoup de flûtes en bois d’Amérique du Nord sont accordées aujourd’hui sur cette gamme. Mais pas depuis toujours ! Le flûtiste lakota Kevin Locke expliquait que les flûtes de ses aînés avaient un autre accord, et que leurs airs étaient d’abord des chansons. L’air du canyon, lui, est inventé pour l’appli.',
        legendTitle: '👋 Un mot à dire',
        legend: 'Dans le Sud-Ouest vivent les Diné, que l’on appelle aussi les Navajos. Dans leur langue, bonjour se dit « yá’át’ééh ». Mot à mot, cela veut dire : « c’est bon ». Joli, non ?',
      },
      challenge: {
        type: 'echo', skill: 'listening', instrument: 'cedre',
        start: 'Écoute l’air de Fissa, et réponds comme un écho !',
        hint: 'Presque ! Réécoute : est-ce que la flûte monte, ou est-ce qu’elle descend ?',
        pads: [[64, 67, 69, 71], [64, 67, 69, 71, 74], [64, 67, 69, 71, 74, 76]],
        lengths: [[2, 3, 3], [3, 3, 4, 4], [4, 4, 5, 6]],
      },
      win: 'Ohé ! … Ohé ! Tu entends ? Il a répondu ! Allez, je file. Merci… merci… merci !',
      souvenir: { id: 'flute', listen: 2, name: 'La flûte en cèdre', icon: ICON.flute, text: 'Un souffle, cinq trous, et le canyon répond.' },
    },
    {
      id: 'plaine', name: 'La plaine qui se tait', learn: 'l’appel et la réponse', pos: [43, 61], ambience: 'sentierPlaine', color: COLORS.battement,
      scene: frame(`<rect width="680" height="240" fill="#b5e1f3"/>${cloud(120, 46, 1.2)}${cloud(330, 34, 1.4)}${cloud(560, 58, 1.1)}<path d="M0 128Q120 104 260 122T500 114T680 124V240H0Z" fill="#c9d483"/>${bison(212, 130, 0.42, '#8a5a3c')}${bison(252, 134, 0.34, '#8a5a3c')}${bison(444, 128, 0.36, '#8a5a3c')}<path d="M0 158Q160 132 340 152T680 146V240H0Z" fill="#eacb6a"/><path d="M0 196Q170 176 350 192T680 186V240H0Z" fill="#d9b550"/>${tuft(232, 176, 0.7, '#c49b34')}${tuft(478, 172, 0.7, '#c49b34')}${tuft(60, 170, 0.7, '#c49b34')}${tuft(620, 170, 0.7, '#c49b34')}${bigDrum(340, 186, 0.76)}${daisy(216, 214, '#b48be0', 1)}${daisy(236, 222, '#f08bb4', 0.9)}${daisy(452, 218, '#b48be0', 1)}${daisy(474, 210, '#fff', 0.9)}${tuft(196, 232, 0.9, '#a98f2e')}${tuft(498, 232, 0.9, '#a98f2e')}${tuft(290, 238, 0.6, '#a98f2e')}${tuft(396, 238, 0.6, '#a98f2e')}`),
      who: { creature: moufle, role: 'le bison des plaines' },
      story: [
        'Hmmm… Bonjour. Prends ton temps, moi je le prends toujours. Je m’appelle Moufle. Je ne suis pas gros : je suis confortable.',
        'Le soir, je chante une phrase, et tout mon troupeau me répond. Mais le vent a mélangé leurs réponses. J’appelle… et plus personne ne sait quand chanter.',
        'Écoute ma voix, puis les leurs. Dis-moi ce que fait le troupeau, et chacun retrouvera sa place.',
      ],
      discover: {
        title: 'L’appel et la réponse',
        text: 'Une voix lance une phrase : c’est l’appel. Les autres chantent ensuite : c’est la réponse. Le groupe peut répéter la même phrase, comme un écho, ou en chanter une nouvelle. Et dessous, le tambour bat pour tout le monde.',
        demos: [
          { label: 'Le battement', score: { pulse: 0.28, parts: [{ instrument: 'grandTambour', notes: loop(HEARTBEAT, 24), vel: 0.9 }] } },
          { label: 'Un appel… et personne', score: { pulse: 0.28, parts: [{ instrument: 'sentierVoix', notes: join(CALLS[0][0], rest(8)), vel: 0.95 }, { instrument: 'grandTambour', notes: loop(HEARTBEAT, 16), vel: 0.5 }] } },
          { label: 'Le troupeau répète', score: herd('echo') },
          { label: 'Le troupeau répond', score: herd('reponse') },
        ],
        truth: 'Dans un powwow, une grande fête où l’on danse, plusieurs personnes s’assoient autour d’un même grand tambour. Elles frappent ensemble. Une voix commence, puis tout le groupe reprend. Pour beaucoup de peuples des Plaines, ce tambour est le battement de cœur de la Terre. On en prend grand soin, et il a ses règles : pour en jouer, il faut les apprendre.',
        legendTitle: '🥁 Un mot, deux sens',
        legend: 'En anglais, « drum » veut dire tambour. Dans un powwow, c’est aussi le nom du groupe qui joue et chante autour. Un tambour, c’est donc d’abord des gens ! Les phrases du troupeau, elles, sont inventées pour l’appli.',
      },
      challenge: {
        type: 'quiz', skill: 'listening', icon: ICON.battement, goal: 4,
        start: 'Écoute Moufle, puis tout son troupeau.',
        ask: 'Que fait le troupeau ?',
        hint: 'Garde la phrase de Moufle dans ta tête. Le troupeau chante-t-il la même, ou une autre ?',
        choices: (level) => [
          { id: 'echo', label: 'Il répète', sub: 'la même phrase', color: '#5cbdf0' },
          { id: 'reponse', label: 'Il répond', sub: 'une autre phrase', color: '#f0b429' },
          ...(level > 0 ? [{ id: 'ensemble', label: 'Il chante avec lui', sub: 'en même temps', color: '#6fbf73' }] : []),
          ...(level > 1 ? [{ id: 'tuilage', label: 'Il entre avant la fin', sub: 'comme des tuiles', color: '#b197fc' }] : []),
        ],
        compare: () => [{ label: '🔊 Exemple : il répète', score: herd('echo', 0, 2) }, { label: '🔊 Exemple : il répond', score: herd('reponse', 0, 2) }],
        question(level) {
          const answer = oneOf(['echo', 'reponse', 'ensemble', 'tuilage'].slice(0, 2 + level));
          return { answer, score: herd(answer, level, Math.floor(Math.random() * CALLS.length)) };
        },
      },
      win: 'Hmmm… Tu les entends ? Ils sont tous là. Même mon cousin, qui chante faux. Surtout mon cousin. Merci.',
      souvenir: { id: 'battement', listen: 3, name: 'Le battement de la plaine', icon: ICON.battement, text: 'Le grand tambour reste avec ceux qui en prennent soin. Toi, tu emportes son battement.' },
    },
    {
      id: 'lac', name: 'Le lac du tambour d’eau', learn: 'le grave, l’aigu et l’art d’accorder', pos: [60.5, 80], ambience: 'sentierLac', color: COLORS.goutte,
      scene: frame(`<rect width="680" height="240" fill="#d8edf0"/>${cloud(250, 40, 1)}${cloud(480, 54, 0.8)}<path d="M0 126Q160 104 340 120T680 116V150H0Z" fill="#8fb27a"/>${[[30, '#f0973f', '#c26f22', 0.9], [84, '#e2603f', '#b8432a', 1], [138, '#f0b83f', '#c78a1c', 0.8], [226, '#e2603f', '#b8432a', 0.72], [290, '#f0b83f', '#c78a1c', 0.66], [398, '#f0973f', '#c26f22', 0.72], [452, '#e2603f', '#b8432a', 0.8], [536, '#f0b83f', '#c78a1c', 0.9], [596, '#f0973f', '#c26f22', 1], [650, '#e2603f', '#b8432a', 0.9]].map(([x, c, d, s]) => maple(x, 132, s, c, d)).join('')}${cedar(186, 134, 0.8, '#5a9468', '#437550')}${cedar(344, 132, 0.8, '#5a9468', '#437550')}${cedar(498, 134, 0.8, '#5a9468', '#437550')}<path d="M0 134Q170 122 350 132T680 128V240H0Z" fill="#5aabc8"/>${waves([[90, 160], [226, 152], [300, 168], [470, 178], [580, 158], [130, 196]])}${lodge(410, 158, 0.86)}<path d="M0 208Q90 186 210 206T420 212T680 194V240H0Z" fill="#7fa862"/><path d="M290 236V206Q290 196 340 196T390 206V236Z" fill="#a87a50" stroke="#6f4c30" stroke-width="2.400"/><ellipse cx="340" cy="206" rx="50" ry="11" fill="#e4c79c" stroke="#6f4c30" stroke-width="2.400"/><ellipse cx="340" cy="206" rx="30" ry="6" fill="none" stroke="#c9a673" stroke-width="2.400"/><g transform="translate(288 114) scale(.76)">${drumSVG(1).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>${cattail(258, 214, 0.9)}${cattail(436, 216, 1)}${cattail(462, 220, 0.8)}${tuft(230, 226, 0.7, '#5f8a48')}`),
      who: { creature: clapotis, role: 'le castor bâtisseur' },
      story: [
        'Plaf ! Pardon pour les éclaboussures, c’est ma queue. Clapotis, castor, bâtisseur de barrages. Chez moi, tout est réglé au millimètre !',
        'En écoutant mes voisins haudenosaunee, au bord des Grands Lacs, j’ai appris à aimer le tambour d’eau. Mais le vent a soufflé sur les peaux : au lieu de « dong ! », elles font « bloup… »',
        'J’en ai déjà réglé un. Aide-moi pour les autres : tends la peau, écoute, compare. La meilleure mesure du chantier, c’est ton oreille.',
      ],
      discover: {
        title: 'Accorder un instrument',
        text: 'Une peau bien tendue vibre très vite : le son est aigu. Si on la détend, elle vibre plus lentement : le son devient grave. Accorder, c’est régler petit à petit, en comparant, jusqu’à ce que deux sons n’en fassent plus qu’un.',
        demos: [
          { label: 'Peau détendue', score: { pulse: 0.3, parts: [{ instrument: 'tambourEau', notes: tune('G3:2 G3:2 G3 G3 G3:2'), vel: 0.95 }] } },
          { label: 'Peau bien tendue', score: { pulse: 0.3, parts: [{ instrument: 'tambourEau', notes: tune('A4:2 A4:2 A4 A4 A4:2'), vel: 0.95 }] } },
          { label: 'On tend, on compare', score: { pulse: 0.34, parts: [{ instrument: 'tambourEau', notes: tune('A4:2 C4:3 A4:2 E4:3 A4:2 G4:3 A4:2 A4:3'), vel: 0.95 }] } },
          { label: 'Le lac s’amuse', score: { pulse: 0.22, parts: [drops(LAKE_AIR, 0.85), { instrument: 'hochet', notes: loop(hits('X-xxX-x-'), 64), vel: 0.42 }] } },
        ],
        truth: 'Les Haudenosaunee, le « peuple de la maison longue », jouent du tambour d’eau : un petit seau de bois, un peu d’eau dedans, et une peau mouillée que l’on tend. La personne qui chante l’essaie, écoute, et le règle jusqu’à un joli son aigu. D’autres l’accompagnent avec des hochets en corne de vache.',
        legendTitle: '🤝 Ce qui se partage',
        legend: 'La nation onondaga, une des nations haudenosaunee, explique qu’elle a deux sortes de chants. Ceux des cérémonies restent dans la maison longue, et on respecte cela. Les chants sociaux, eux, se chantent partout, pour s’amuser ensemble ! Notre air du lac est inventé pour l’appli.',
      },
      challenge: {
        type: 'sentierAccord', skill: 'intervals',
        start: 'Ferme les yeux et écoute : lequel est le plus aigu ?',
        hint: 'Pas encore ! Réécoute les deux : est-ce que ton tambour est plus grave, ou plus aigu ?',
        modelLabel: 'Celui de Clapotis',
        levels: [
          { notes: [55, 60, 64, 69, 74], gaps: [1, 2, 2] },
          { notes: [57, 60, 62, 64, 67, 69, 72], gaps: [2, 3, 3] },
          { notes: [60, 61, 62, 63, 64, 65, 66, 67, 68, 69], gaps: [2, 3, 4, 3] },
        ],
      },
      win: 'Dong ! Réglé au millimètre ! Tu cherches du travail ? Je paie en branches de bouleau.',
      souvenir: { id: 'goutte', listen: 3, name: 'Le « dong » du lac', icon: ICON.goutte, text: 'Un peu d’eau, une peau tendue, et une oreille patiente.' },
    },
    {
      id: 'neige', name: 'La neige qui ne rit plus', learn: 'le chacun son tour', pos: [69, 38], ambience: 'sentierNord', color: COLORS.rire,
      scene: frame(`<rect width="680" height="240" fill="#46508f"/><path d="M0 84Q120 40 250 74T470 52T680 76V30Q560 0 440 24T200 26T0 34Z" fill="#7fe3c0" opacity=".5"/><path d="M0 96Q90 100 200 70T400 84T680 70V48Q540 30 400 58T170 42T0 74Z" fill="#c9a2f5" opacity=".5"/>${stars([[60, 24], [150, 14, 1.4], [252, 28], [330, 12, 2], [420, 14, 1.4], [506, 20], [600, 14, 2], [646, 40, 1.4], [350, 104, 1.4], [292, 98, 1.4]])}<path d="M0 142Q130 112 270 132T520 124T680 136V240H0Z" fill="#c3d0ee"/>${[['#e8604f', 268], ['#4f9fc9', 300], ['#f0b429', 332], ['#5fae7a', 364], ['#e8604f', 396]].map(([c, x], i) => house(x, 134 - (i % 2) * 3, c, 0.86)).join('')}${berg(150, 150, 0.9)}${berg(520, 146, 1)}<path d="M0 166Q160 142 340 160T680 152V240H0Z" fill="#dfe8f9"/><path d="M0 204Q180 184 350 200T680 192V240H0Z" fill="#f6f9ff"/><g fill="#c3d0ee"><ellipse cx="262" cy="222" rx="6" ry="3.400"/><ellipse cx="284" cy="214" rx="6" ry="3.400"/><ellipse cx="308" cy="222" rx="6" ry="3.400"/><ellipse cx="330" cy="214" rx="6" ry="3.400"/><ellipse cx="354" cy="222" rx="6" ry="3.400"/><ellipse cx="376" cy="214" rx="6" ry="3.400"/><ellipse cx="400" cy="222" rx="6" ry="3.400"/><ellipse cx="422" cy="214" rx="6" ry="3.400"/></g><g fill="#fff">${[[230, 120, 3], [310, 60, 2.4], [366, 178, 3.4], [430, 108, 3], [286, 178, 2.6], [478, 62, 2.6], [206, 70, 2.6], [90, 120, 3], [590, 110, 3], [340, 128, 2.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><g fill="#fff" stroke="#b5c4e8" stroke-width="2"><circle cx="452" cy="206" r="13"/><circle cx="472" cy="210" r="10"/><circle cx="461" cy="190" r="10"/></g>`),
      who: { creature: pouffine, role: 'le harfang des neiges' },
      story: [
        'Hou ! Halte ! Ici, dans l’Arctique, on est très sérieux. Enfin… on est obligés. Je suis Pouffine, et le vent a emporté mon rire.',
        'En inuktitut, une langue des Inuits, un harfang s’appelle « ukpik ». Un ukpik qui ne rit plus, tu te rends compte ? Même les bonshommes de neige s’inquiètent.',
        'Jouons à « chacun son tour » : je chante, je laisse un petit silence, et tu chantes dedans. Si tu tiens bon sans me marcher sur les pattes, ça va me chatouiller. Et le rire reviendra !',
      ],
      discover: {
        title: 'Chacun son tour',
        text: 'Un son pour moi, un son pour toi… Quand deux musiciens remplissent chacun les silences de l’autre, cela s’appelle un hoquet. Oui, comme « hic ! » On n’entend plus deux personnes, mais une seule musique qui trotte.',
        demos: [
          { label: 'Pouffine toute seule', score: { pulse: 0.3, parts: [{ instrument: 'gorge', notes: loop(tune('A3 - A3 - A3 - A3 -'), 16), vel: 0.85 }] } },
          { label: 'L’autre toute seule', score: { pulse: 0.3, parts: [{ instrument: 'gorge', notes: loop(tune('- A4 - A4 - A4 - A4'), 16), vel: 0.85 }] } },
          { label: 'Les deux ensemble', score: { pulse: 0.3, parts: [{ instrument: 'gorge', notes: loop(tune('A3 - A3 - A3 - A3 -'), 24), vel: 0.85 }, { instrument: 'gorge', notes: loop(tune('- A4 - A4 - A4 - A4'), 24), vel: 0.85 }] } },
          { label: 'Une mélodie pour deux', score: { pulse: 0.26, parts: [{ instrument: 'cedre', notes: half(HOCKET, 0), vel: 0.9 }, { instrument: 'harpe', notes: half(HOCKET, 1), vel: 0.95 }, { instrument: 'sentierGalet', notes: loop(hits('x---x---'), 32), vel: 0.25 }] } },
        ],
        truth: 'Au Nunavik, dans le nord du Québec, le katajjaq est un jeu de gorge inuit. Deux personnes, souvent des femmes, se tiennent face à face. L’une répète un petit motif plein de silences, l’autre les remplit. La première qui rit ou qui s’essouffle a perdu ! Pendant longtemps, des prêtres l’ont interdit. Aujourd’hui, il est bien vivant !',
        legendTitle: '❄️ Le vrai, et le nôtre',
        legend: 'Le jeu de Pouffine est inventé pour l’appli : il garde seulement l’idée du chacun son tour. Le vrai katajjaq, avec tous ses sons, s’apprend avec des chanteuses inuites. Cherche une de leurs vidéos avec un adulte : c’est étonnant !',
      },
      challenge: {
        type: 'sentierTour', skill: 'listening', who: pouffine, hers: 57, mine: 69,
        start: 'On se met face à face. Prêts à chanter chacun son tour ?',
        hint: 'Il manquait un son ! Dans chacun de ses silences, il y a une place pour toi.',
        bump: 'Oups, vous avez chanté en même temps ! Attends son « hou », puis réponds.',
        laughs: ['« Hmpf. Même pas drôle. » Mais son bec a bougé !', '« Hi… hic ! Non, non. J’ai toussé. »', '« Hou hou… hi hi hi… HA HA HA ! »'],
        levels: [
          { pulse: 0.44, rounds: [{ name: 'À grands pas', elle: 'X---X---', toi: '--X---X-' }, { name: 'À petits pas', elle: 'X-X-X-X-', toi: '-X-X-X-X' }, { name: 'Deux et deux', elle: 'XX--XX--', toi: '--XX--XX' }] },
          { pulse: 0.35, rounds: [{ name: 'À petits pas', elle: 'X-X-X-X-', toi: '-X-X-X-X' }, { name: 'Deux et deux', elle: 'XX--XX--', toi: '--XX--XX' }, { name: 'Le lièvre arctique', elle: 'X-XXX-XX', toi: '-X---X--' }] },
          { pulse: 0.29, rounds: [{ name: 'Deux et deux', elle: 'XX--XX--', toi: '--XX--XX' }, { name: 'Le pas qui boite', elle: 'XX-XX-X-', toi: '--X--X-X' }, { name: 'La glissade', elle: 'X--X--X-', toi: '-XX-XX-X' }] },
        ],
      },
      win: 'Hi hi hi… HA HA HA ! J’ai perdu ! Oh, que ça fait du bien ! C’est la plus belle défaite de ma vie !',
      souvenir: { id: 'rire', listen: 3, name: 'Le rire de Pouffine', icon: ICON.rire, text: 'À ouvrir les jours un peu trop sérieux.' },
    },
    {
      id: 'aurore', name: 'La prairie de l’aurore', learn: 'la mélodie qui descend', pos: [89, 62], ambience: 'sentierAurore', color: COLORS.echarpe,
      scene: frame(`<rect width="680" height="240" fill="#ffc7b0"/><rect y="52" width="680" height="100" fill="#ffd8ae"/><rect y="88" width="680" height="64" fill="#ffe7b8"/><circle cx="340" cy="126" r="96" fill="#fff3c4" opacity=".65"/><circle cx="340" cy="126" r="58" fill="#ffcf62"/>${cloud(170, 46, 0.9, '#fff', 0.7)}${cloud(520, 40, 1.1, '#fff', 0.7)}<path d="M0 126H680V200H0Z" fill="#7fbcd8"/><path d="M284 134H396M296 144H384M308 154H372" stroke="#ffe7a8" stroke-width="4" stroke-linecap="round"/><path d="M0 116Q70 112 110 134Q150 150 176 172H0ZM680 110Q610 112 570 134Q530 150 500 172H680Z" fill="#9fb878"/>${maple(46, 138, 1.05)}${maple(108, 152, 0.8, '#f0973f', '#c26f22')}${maple(634, 134, 1.05, '#f0b83f', '#c78a1c')}${maple(574, 150, 0.8)}<path d="M0 178Q160 154 340 172T680 164V240H0Z" fill="#b9cf7a"/><path d="M0 214Q180 194 350 210T680 202V240H0Z" fill="#a2c069"/><g class="sentier-boude">${wind(332, 158, 0.76)}</g><g class="sentier-chante">${wind(332, 150, 0.76, false)}${note(290, 104, 0.9, '#e0685a')}${note(372, 100, 1, '#7c6cf0')}</g>${goldenrod(216, 220, 0.9)}${goldenrod(238, 228, 0.7)}${goldenrod(466, 220, 0.9)}${goldenrod(486, 230, 0.75)}${daisy(262, 218, '#b48be0', 1.1)}${daisy(284, 226, '#9d7ad6', 1)}${daisy(404, 222, '#b48be0', 1.1)}${daisy(428, 214, '#9d7ad6', 1)}${daisy(346, 226, '#c9a2f0', 0.9)}${monarch(250, 96, 1.1, -14)}${monarch(446, 78, 1, 16)}${monarch(300, 60, 0.8, 10)}`),
      who: { creature: mirabelle, role: 'le papillon monarque' },
      story: [
        'Chut… approche doucement. Je suis Mirabelle. Chaque automne, les monarques s’envolent vers le Mexique, à des milliers de kilomètres. Alors le vent, tu penses, je le connais bien !',
        'Il est là, sur la colline. Son écharpe est vide, toutes les voix sont rentrées chez elles. Il ne voulait pas faire de peine : il voulait chanter, lui aussi. Mais le vent n’a pas de voix à lui.',
        'Seulement, une flûte, c’est un souffle qui a trouvé sa chanson ! Compose-lui un air. Il passera dedans, et le matin pourra se lever.',
      ],
      discover: {
        title: 'La mélodie en escalier',
        text: 'Une mélodie a une forme, comme un paysage. Celle-ci part tout en haut, puis descend comme un escalier : une marche, un palier, une autre marche… jusqu’à la note grave où l’on se pose. Cette note, c’est la maison. Ici, c’est le Mi.',
        demos: [
          { label: 'Elle grimpe', score: { pulse: 0.24, parts: [{ instrument: 'cedre', notes: join(penta('1:3 2 1:4'), penta('3:3 2 3:4'), penta('4:3 5 4:4'), penta('6:3 5 6:6')) }] } },
          { label: 'Elle descend', score: { pulse: 0.24, parts: [{ instrument: 'cedre', notes: join(penta('6:3 7 6:4'), penta('4:3 5 4:4'), penta('3:3 4 3:4'), penta('2 1 1:2 1:6')) }] } },
          { label: 'L’air de Mirabelle', score: WIND.arrange([SKY, BIRD, LEAF, ROOT], new Set(WIND.layers.map((l) => l.id))) },
        ],
        truth: 'Dans beaucoup de chants des Plaines, la voix commence très haut, puis elle descend au fil du chant et répète souvent la note grave à la fin. Et les monarques font vraiment ce voyage : du sud du Canada jusqu’aux montagnes du Mexique, environ 3000 kilomètres !',
        legendTitle: '🌅 Le peuple de l’aurore',
        legend: 'Tout à l’est, là où le soleil se lève sur l’océan, vivent les Wabanakis. Leur nom veut dire « le peuple du pays de l’aurore ». Plusieurs nations le partagent, comme les Mi’kmaq, les Passamaquoddys et les Penobscots. L’histoire du vent, elle, est inventée pour toi.',
      },
      challenge: WIND,
      win: 'Écoute… le vent chante ! Et voilà le soleil. Cet air est à toi, mais je crois qu’il va faire le tour du monde.',
      souvenir: { id: 'echarpe', listen: 2, name: 'L’écharpe de l’aurore', icon: ICON.echarpe, text: 'Elle ne cache plus rien, mais elle flotte toujours un peu, même sans vent.' },
    },
  ],
};
