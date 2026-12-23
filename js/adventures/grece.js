// Aventure « La Grèce des Muses » : la lyre d'Orphée a perdu sa voix, et chaque rencontre lui rend une corde.
// Personnages, dessins et mélodies sont inventés pour l'appli, sauf la chanson de Seikilos (Ier-IIe siècle), gravée sur
// une colonne avec ses notes. Les mythes sont racontés sans leurs passages tristes ; sources : docs/aventures/grece.md.
import './kits/grece.js';
import { tune, modeTune, hits, join, loop } from './score.js';

// ---------- Petits dessins ----------
const olive = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0Q-2 -14 -9 -26L-4 -30Q0 -22 3 -31L8 -28Q2 -14 8 0Z" fill="#a08465" stroke="#75593c" stroke-width="1.6" stroke-linejoin="round"/><g fill="#9cb884" stroke="#6f8f5e" stroke-width="1.6"><circle cx="-17" cy="-36" r="13"/><circle cx="17" cy="-37" r="13"/><circle cx="0" cy="-50" r="16"/></g><path d="M-26 -32Q-16 -22 0 -27Q16 -22 26 -33Q26 -44 0 -46Q-26 -44 -26 -32Z" fill="#9cb884"/><g fill="#5a6e3c"><ellipse cx="-17" cy="-34" rx="2.2" ry="3"/><ellipse cx="-5" cy="-47" rx="2.2" ry="3"/><ellipse cx="8" cy="-36" rx="2.2" ry="3"/><ellipse cx="18" cy="-42" rx="2.2" ry="3"/></g></g>`;
const cypress = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2.5 0V-12H2.5V0Z" fill="#8f6b45"/><path d="M0 -76Q16 -34 9 -10Q0 -5 -9 -10Q-16 -34 0 -76Z" fill="#5f9470" stroke="#3f6f52" stroke-width="1.8" stroke-linejoin="round"/><path d="M-3 -20Q-5 -38 0 -54M4 -18Q6 -30 3 -40" fill="none" stroke="#85b58f" stroke-width="2" stroke-linecap="round"/></g>`;
const column = (x, y, hh = 70, w = 9, fill = '#fffaf0', line = '#c9bfae') => `<g stroke="${line}" stroke-width="1.6"><path d="M${x - w} ${y}L${x - w * 0.8} ${y - hh}H${x + w * 0.8}L${x + w} ${y}Z" fill="${fill}"/><path d="M${x - w * 0.36} ${y}L${x - w * 0.28} ${y - hh}M${x + w * 0.36} ${y}L${x + w * 0.28} ${y - hh}" fill="none" opacity=".8"/><path d="M${x - w * 1.35} ${y - hh - w * 0.8}H${x + w * 1.35}L${x + w * 0.85} ${y - hh}H${x - w * 0.85}Z" fill="${fill}" stroke-linejoin="round"/></g>`;
/** Un petit temple de marbre : marches, colonnes, fronton. */
const temple = (x, y, s = 1, n = 5) => {
  const w = n * 11;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M${-w + 4} -8V-52H${w - 4}V-8Z" fill="#d8c9d8"/>${Array.from({ length: n }, (_, i) => column(-w + 10 + (i * (2 * w - 20)) / (n - 1), -8, 40, 6)).join('')}<g fill="#fffaf0" stroke="#c9bfae" stroke-width="1.8" stroke-linejoin="round"><path d="M${-w - 3} -64H${w + 3}V-53H${-w - 3}Z"/><path d="M${-w - 8} -64L0 -92L${w + 8} -64Z"/><path d="M${-w - 4} -8H${w + 4}V-3H${-w - 4}Z"/><path d="M${-w - 9} -3H${w + 9}V3H${-w - 9}Z"/></g><path d="M${-w + 12} -67L0 -85L${w - 12} -67Z" fill="#7fa9dc"/><circle cx="0" cy="-73.5" r="4.5" fill="#ffd35c"/><path d="M${-w} -58.5H${w}" stroke="#e0785c" stroke-width="3" stroke-dasharray="4 6"/></g>`;
};
/** Une amphore à figures noires, avec sa frise. */
const amphora = (x, y, s = 1, c = '#e08a4f') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 -46Q-18 -44 -13 -30M6 -46Q18 -44 13 -30" fill="none" stroke="#5b3a33" stroke-width="3.6" stroke-linecap="round"/><path d="M-6 -50H6L5 -40Q18 -32 14 -18Q11 -6 4 -3L6 0H-6L-4 -3Q-11 -6 -14 -18Q-18 -32 -5 -40Z" fill="${c}" stroke="#7a4430" stroke-width="1.8" stroke-linejoin="round"/><path d="M-7 -50H7V-46H-7Z" fill="#5b3a33"/><path d="M-14.5 -28Q0 -23 14.5 -28L14 -17Q0 -12 -14 -17Z" fill="#5b3a33"/><path d="M-9 -20q3 -6 6 0t6 0t6 0" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/></g>`;
const cloud = (x, y, s = 1, fill = '#fff', o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-44 12Q-60 10 -56 -4Q-50 -16 -36 -12Q-32 -30 -12 -28Q4 -36 16 -22Q34 -28 40 -10Q58 -10 56 4Q54 13 42 12Z" fill="${fill}" opacity="${o}"/>`;
const waves = (pts, c = '#fff', o = 0.7) => `<path d="${pts.map(([x, y]) => `M${x} ${y}q6 -6 12 0t12 0`).join('')}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" opacity="${o}"/>`;
/** Bateau grec : proue relevée avec un œil peint, voile carrée. */
const ship = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M2 -10V-82" stroke="#8f5f35" stroke-width="4.5" stroke-linecap="round"/><path d="M-32 -76H36Q44 -52 34 -30Q2 -22 -30 -30Q-22 -52 -32 -76Z" fill="#fff6e4" stroke="#c9a777" stroke-width="1.8" stroke-linejoin="round"/><path d="M-16 -76Q-8 -52 -15 -27.5M19 -76Q27 -52 18 -27.5" fill="none" stroke="#e0785c" stroke-width="7"/><path d="M-34 -77H38" stroke="#8f5f35" stroke-width="4" stroke-linecap="round"/><path d="M-58 -26Q-62 -38 -72 -36Q-66 -44 -54 -36Q-46 -16 -32 -14H44Q58 -16 62 -34Q74 -10 44 4H-32Q-54 0 -58 -26Z" fill="#c07a42" stroke="#84502a" stroke-width="2" stroke-linejoin="round"/><path d="M-42 -7H50" stroke="#ffd98a" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 8"/><ellipse cx="-47" cy="-15" rx="5" ry="3.8" fill="#fff" stroke="#3b3355" stroke-width="1.5"/><circle cx="-48" cy="-15" r="1.9" fill="#3b3355"/></g>`;
const sun = (x, y, r) => `<g><g stroke="#ffd35c" stroke-width="${r * 0.2}" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const a = (Math.PI / 6) * i; const p = (k) => `${(x + Math.cos(a) * r * k).toFixed(1)} ${(y + Math.sin(a) * r * k).toFixed(1)}`; return `<path d="M${p(1.32)}L${p(1.62)}"/>`; }).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffc94f" stroke="#eba52c" stroke-width="2"/></g>`;
const dots = (pts, c, r = 2.4) => pts.map(([x, y, k = 1]) => `<circle cx="${x}" cy="${y}" r="${r * k}" fill="${c}"/>`).join('');
/** Frise de grecques : le même méandre, `n` fois. */
const grecque = (x, y, n, c = '#4b7fb8', s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="miter">${Array.from({ length: n }, (_, i) => `<path d="M${i * 22} 14H${i * 22 + 18}V2H${i * 22 + 6}V9H${i * 22 + 12}M${i * 22 + 18} 14H${i * 22 + 22}"/>`).join('')}</g>`;
const flower = (x, y, c, heart = '#ffd35c', s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V13" stroke="#6fa85e" stroke-width="2.2" stroke-linecap="round"/><g fill="${c}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5" rx="3.2" ry="4.6" transform="rotate(${a})"/>`).join('')}</g><circle r="2.6" fill="${heart}"/></g>`;
/** La lyre faite d'une carapace, debout, avec ses sept cordes. */
const lyre = (x, y, s = 1, glow = false) => `<g transform="translate(${x} ${y}) scale(${s})">${glow ? '<circle cx="0" cy="-34" r="46" fill="#fff3bf" opacity=".55"/><circle cx="0" cy="-34" r="32" fill="#fffbe6" opacity=".7"/>' : ''}<path d="M-17 -18C-32 -36 -24 -54 -19 -66M17 -18C32 -36 24 -54 19 -66" fill="none" stroke="#c98a3a" stroke-width="5.5" stroke-linecap="round"/><path d="M-26 -60H26" stroke="#8f5f2c" stroke-width="5" stroke-linecap="round"/><path d="M-9 -60L-6 -8M-6 -60L-4 -8M-3 -60L-2 -8M0 -60V-8M3 -60L2 -8M6 -60L4 -8M9 -60L6 -8" stroke="#fff" stroke-width="1.3"/><ellipse cx="0" cy="-12" rx="22" ry="15" fill="#c08a45" stroke="#7d5224" stroke-width="2.2"/><path d="M-7 -22H7L12 -12L7 -3H-7L-12 -12ZM-12 -12H-21M12 -12H21M-7 -22L-11 -25M7 -22L11 -25M-7 -3L-10 1M7 -3L10 1" fill="none" stroke="#7d5224" stroke-width="1.5"/><path d="M-10 -4H10" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"/></g>`;
const svg = (inner) => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
const OUTLINE = 'M 16 80 C 16 48, 34 30, 60 30 C 86 30, 104 48, 104 80 C 104 100, 86 108, 60 108 C 34 108, 16 100, 16 80 Z';

/** La tortue-lyre : sa carapace dépasse tout autour, et porte deux bras, un joug et sept cordes. */
const kelo = {
  name: 'Kélo', body: '#a5cf7f',
  back: '<path d="M22 50C6 36 6 14 16 -1M98 50C114 36 114 14 104 -1" fill="none" stroke="#7d5224" stroke-width="9" stroke-linecap="round"/><path d="M22 50C6 36 6 14 16 -1M98 50C114 36 114 14 104 -1" fill="none" stroke="#e0b070" stroke-width="5.5" stroke-linecap="round"/><path d="M39 6V40M46 6V38M53 6V36M60 6V36M67 6V36M74 6V38M81 6V40" stroke="#e39a2e" stroke-width="2"/><path d="M8 5H112" stroke="#7d5224" stroke-width="8" stroke-linecap="round"/><path d="M9 5H111" stroke="#c98a45" stroke-width="4.5" stroke-linecap="round"/><path d="M60 26C98 26 122 48 122 78C122 98 110 108 96 110H24C10 108 -2 98 -2 78C-2 48 22 26 60 26Z" fill="#c08a45" stroke="#7d5224" stroke-width="2.6"/><path d="M6 62L18 66M-1 84L15 84M114 62L102 66M121 84L105 84M20 42L28 50M100 42L92 50" stroke="#7d5224" stroke-width="2.4" stroke-linecap="round"/>',
  extra: '<path d="M28 93Q60 101 92 93Q84 107 60 107Q36 107 28 93Z" fill="#f3e2a9"/><path d="M60 97.5V107M44 96V104M76 96V104" stroke="#c9b06a" stroke-width="1.8"/>',
  front: '<path d="M56 76.5V76.6M64 76.5V76.6" stroke="#5f8a45" stroke-width="2.6" stroke-linecap="round"/><path d="M36 42Q40 38 44 40M74 40Q80 38 84 42" fill="none" stroke="#7fae5a" stroke-width="3" stroke-linecap="round"/>',
};

/** Le poulain ailé : grandes ailes de plumes, crinière dorée, petit museau rose. */
const wing = '<path d="M26 72C10 74 -2 62 -4 40C2 45 5 45 7 44C4 36 5 28 8 20C12 30 16 34 20 36C20 28 23 22 28 18C31 34 38 46 40 58Z" fill="#fff" stroke="#8fa3d6" stroke-width="2.2" stroke-linejoin="round"/><path d="M7 44Q14 54 24 58M20 36Q24 48 32 54" fill="none" stroke="#bccbec" stroke-width="2.2" stroke-linecap="round"/>';
const galopin = {
  name: 'Galopin', body: '#e9ecfb',
  back: `<path d="M92 96Q120 100 118 76Q108 88 96 84Z" fill="#f4b740" stroke="#c98a1c" stroke-width="2" stroke-linejoin="round"/>${wing}<g transform="matrix(-1 0 0 1 120 0)">${wing}</g><path d="M37 42Q30 22 38 10Q50 18 52 36ZM83 42Q90 22 82 10Q70 18 68 36Z" fill="#e9ecfb" stroke="#8b93b8" stroke-width="2.4" stroke-linejoin="round"/><path d="M40 32Q37 24 40 18Q45 24 46 32ZM80 32Q83 24 80 18Q75 24 74 32Z" fill="#ffc9d6"/>`,
  front: '<path d="M55 50Q60 47 65 50L67.5 74Q60 78 52.5 74Z" fill="#fff" opacity=".85"/><path d="M37 90Q38 76 60 75.5Q82 76 83 90Q82 105 60 105Q38 105 37 90Z" fill="#cfd0ea" stroke="#8b93b8" stroke-width="2"/><path d="M46 91Q46 85.5 50.5 86M74 91Q74 85.5 69.5 86" fill="none" stroke="#6f76a0" stroke-width="3" stroke-linecap="round"/><path d="M50 96.5Q60 103 70 96.5" fill="none" stroke="#3b3355" stroke-width="2.3" stroke-linecap="round"/><g fill="#f7c04a" stroke="#c98a1c" stroke-width="2" stroke-linejoin="round"><path d="M52 24C46 14 50 4 58 0C57 5 60 7 65 4C69 1 74 2 77 4C78 14 72 24 62 27Z"/><path d="M66 18C82 20 90 32 86 48C76 46 66 36 64 22Z"/><path d="M60 16C44 14 32 26 33 46C44 45 56 36 64 20Z"/><path d="M64 17C52 26 48 40 55 56C66 48 71 34 68 18Z"/></g><path d="M62 24Q54 36 56 47M54 21Q43 27 39 38M72 24Q79 30 81 39" fill="none" stroke="#fde7ae" stroke-width="2.4" stroke-linecap="round"/>',
};

/** La nymphe Écho : trois silhouettes de plus en plus pâles derrière elle, comme sa voix qui revient. */
const halo = (k, o) => `<path d="${OUTLINE}" transform="translate(60 92) scale(${k}) translate(-60 -92)" fill="#8fd6c0" fill-opacity="${o * 0.45}" stroke="#3f9a86" stroke-opacity="${o}" stroke-width="2"/>`;
const echoNymph = {
  name: 'Écho', body: '#ffe0c8',
  back: `${halo(1.36, 0.28)}${halo(1.24, 0.5)}${halo(1.12, 0.8)}`,
  extra: '<path d="M22 92Q40 101 60 101Q80 101 98 92Q92 108 60 108Q28 108 22 92Z" fill="#fff" stroke="#a9cdb8" stroke-width="1.8"/><path d="M42 100L38 107M60 101V108M78 100L82 107" stroke="#a9cdb8" stroke-width="1.8" stroke-linecap="round"/>',
  front: '<path d="M60 27C32 27 13 48 12 78Q11 92 17 101Q23 98 24 90Q28 94 29 84Q30 66 42 56Q54 52 62 42Q70 54 84 56Q92 66 91 84Q92 94 96 90Q97 98 103 101Q109 92 108 78C107 48 88 27 60 27Z" fill="#4f9a78" stroke="#2f6b52" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 78Q22 58 38 44M100 78Q98 58 82 44M50 36Q42 40 36 48M70 36Q78 40 84 48" fill="none" stroke="#7cc3a0" stroke-width="2.6" stroke-linecap="round"/><g transform="translate(60 30)">'
    + [-60, -30, 0, 30, 60].map((a, i) => `<g transform="translate(${[-32, -17, 0, 17, 32][i]} ${[12, 2.5, 0, 2.5, 12][i]}) rotate(${a})"><g fill="#fff" stroke="#c9c1da" stroke-width=".8">${[0, 60, 120, 180, 240, 300].map((b) => `<ellipse cx="0" cy="-5.2" rx="2.7" ry="4.4" transform="rotate(${b})"/>`).join('')}</g><circle r="3" fill="#ffc23f" stroke="#e08a24" stroke-width="1.2"/></g>`).join('') + '</g>',
};

/** La sirène de l'Antiquité : visage de chanteuse, corps, ailes et pattes d'oiseau. */
const sirenWing = '<path d="M24 66C8 58 -4 62 -4 78C0 76 3 77 5 79C0 84 0 92 4 98C7 94 11 93 14 94C12 100 15 106 20 108C27 100 32 90 32 78Z" fill="#3fb8b4" stroke="#1f7d80" stroke-width="2.2" stroke-linejoin="round"/><path d="M5 79Q13 76 21 78M14 94Q18 88 25 87" fill="none" stroke="#9be4dc" stroke-width="2.4" stroke-linecap="round"/>';
const ligea = {
  name: 'Ligéa', body: '#ffd9c4',
  back: `<path d="M46 96L24 119L44 112L48 122L60 110L72 122L76 112L96 119L74 96Z" fill="#f2805f" stroke="#b34f3a" stroke-width="2" stroke-linejoin="round"/><path d="M60 22C22 20 4 46 10 68Q3 76 11 84Q18 88 26 82H94Q102 88 109 84Q117 76 110 68C116 46 98 20 60 22Z" fill="#6a4a86" stroke="#46305e" stroke-width="2.4" stroke-linejoin="round"/>`,
  extra: '<path d="M16.5 84C24 90 40 93 60 93C80 93 96 90 103.5 84C102 101 86 108 60 108C34 108 18 101 16.5 84Z" fill="#f79a78" stroke="#c9634a" stroke-width="2"/><path d="M28 95q5 6 10 0M43 97q5 6 10 0M58 97q5 6 10 0M73 97q5 6 10 0M36 102q5 5 10 0M52 103q5 5 10 0M67 102q5 5 10 0" fill="none" stroke="#fff0e2" stroke-width="2" stroke-linecap="round"/>',
  front: `<path d="M60 25C34 25 16 46 17 70Q26 66 32 56Q44 58 54 44Q66 58 88 56Q94 66 103 70C104 46 86 25 60 25Z" fill="#6a4a86" stroke="#46305e" stroke-width="2.2" stroke-linejoin="round"/><path d="M26 54Q34 38 50 33M94 54Q86 38 70 33" fill="none" stroke="#9a78ba" stroke-width="2.6" stroke-linecap="round"/><path d="M24 48Q60 22 96 48" fill="none" stroke="#c98a1c" stroke-width="7" stroke-linecap="round"/><path d="M24 48Q60 22 96 48" fill="none" stroke="#ffd35c" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="34" r="5" fill="#3fb8b4" stroke="#c98a1c" stroke-width="2"/>${sirenWing}<g transform="matrix(-1 0 0 1 120 0)">${sirenWing}</g><g fill="none" stroke="#f0a02c" stroke-width="4" stroke-linecap="round"><path d="M42 107V112M33 117L42 112L51 117M42 112V119M78 107V112M69 117L78 112L87 117M78 112V119"/></g>`,
};

/** Le bébé Minotaure : petites cornes, oreilles de veau, gros museau, une étoile sur le front et du fil partout. */
const minou = {
  name: 'Minou', body: '#c98f63',
  back: '<path d="M28 42Q6 40 2 26Q-1 12 10 6Q9 20 20 24Q32 26 38 34ZM92 42Q114 40 118 26Q121 12 110 6Q111 20 100 24Q88 26 82 34Z" fill="#fff1d2" stroke="#b08d5a" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 54Q8 46 -2 56Q2 70 22 66ZM96 54Q112 46 122 56Q118 70 98 66Z" fill="#c98f63" stroke="#7d5538" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 58Q10 54 4 58Q8 64 18 62ZM102 58Q110 54 116 58Q112 64 102 62Z" fill="#ffc9c4"/>',
  extra: '<path d="M22 98Q58 118 99 96" fill="none" stroke="#a82c3a" stroke-width="7" stroke-linecap="round"/><path d="M22 98Q58 118 99 96" fill="none" stroke="#e5484d" stroke-width="4.5" stroke-linecap="round"/>',
  front: '<path d="M44 36Q42 24 52 26Q54 16 62 22Q72 18 74 28Q80 32 74 38Q60 44 44 36Z" fill="#8a5a3c" stroke="#66402a" stroke-width="2" stroke-linejoin="round"/><path d="M60 44L62.8 50.2L69.5 51L64.5 55.5L65.9 62L60 58.7L54.1 62L55.5 55.5L50.5 51L57.2 50.2Z" fill="#fff6dd" stroke="#e6d3a4" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="60" cy="89" rx="25" ry="14" fill="#ffd3cf" stroke="#c08a82" stroke-width="2"/><ellipse cx="50" cy="84" rx="3" ry="3.8" fill="#a86a66"/><ellipse cx="70" cy="84" rx="3" ry="3.8" fill="#a86a66"/><path d="M49 92Q60 100 71 92" fill="none" stroke="#3b3355" stroke-width="2.3" stroke-linecap="round"/><path d="M99 96Q112 98 110 108" fill="none" stroke="#e5484d" stroke-width="2.6" stroke-linecap="round"/>',
};

/** Cerbère tout petit : trois têtes, trois humeurs. */
const pupHead = (side, face) => `<circle cx="18" cy="38" r="18.5" fill="#8782b4" stroke="#4e4a76" stroke-width="2.4"/><path d="${side < 0 ? 'M6 23Q-6 26 -3 45Q5 47 10 34Z' : 'M30 23Q42 26 39 45Q31 47 26 34Z'}" fill="#54507a" stroke="#3b3758" stroke-width="2" stroke-linejoin="round"/><ellipse cx="18" cy="46" rx="10" ry="7.5" fill="#efeafb"/><ellipse cx="18" cy="41.5" rx="3.6" ry="2.6" fill="#3b3355"/>${face}`;
const cerbere = {
  name: 'Cerbère', body: '#8782b4', belly: '#efeafb',
  back: '<path d="M96 96Q118 96 120 78" fill="none" stroke="#4e4a76" stroke-width="10" stroke-linecap="round"/><path d="M96 96Q118 96 120 78" fill="none" stroke="#8782b4" stroke-width="6" stroke-linecap="round"/>'
    + `<g transform="translate(-1 -1)">${pupHead(-1, '<path d="M10 34q3 3 6 0M21 34q3 3 6 0" fill="none" stroke="#3b3355" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="18" cy="49" rx="3" ry="3.6" fill="#c4566e"/>')}</g>`
    + `<g transform="translate(85 -1)">${pupHead(1, '<circle cx="11" cy="33" r="3.2" fill="#3b3355"/><circle cx="12" cy="32" r="1.1" fill="#fff"/><path d="M20 34q3 -3.6 6 0" fill="none" stroke="#3b3355" stroke-width="2.2" stroke-linecap="round"/><path d="M13 46.5Q18 51 23 46.5" fill="none" stroke="#3b3355" stroke-width="2" stroke-linecap="round"/><path d="M16 48.5Q15 55 18.5 55Q22 55 20.5 48.5Z" fill="#ff8fab" stroke="#c4566e" stroke-width="1.2"/>')}</g>`,
  front: '<path d="M36 40Q34 22 43 13Q55 19 57 33ZM84 40Q86 22 77 13Q65 19 63 33Z" fill="#8782b4" stroke="#4e4a76" stroke-width="2.4" stroke-linejoin="round"/><path d="M43 13Q29 12 27 27Q38 31 48 21ZM77 13Q91 12 93 27Q82 31 72 21Z" fill="#54507a" stroke="#3b3758" stroke-width="2" stroke-linejoin="round"/><ellipse cx="60" cy="85" rx="16" ry="10.5" fill="#efeafb"/><ellipse cx="60" cy="78.5" rx="5" ry="3.6" fill="#3b3355"/><path d="M60 82V85.5M51 86Q55.5 91.5 60 85.5Q64.5 91.5 69 86" fill="none" stroke="#3b3355" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 94Q60 112 100 94" fill="none" stroke="#a87400" stroke-width="7.5" stroke-linecap="round"/><path d="M20 94Q60 112 100 94" fill="none" stroke="#ffcf3f" stroke-width="4.5" stroke-linecap="round"/><circle cx="60" cy="107" r="6" fill="#e5484d" stroke="#a82c3a" stroke-width="1.6"/>',
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
/** Un côté de la couronne : six feuilles posées sur un cercle, du nœud (en bas) jusqu'en haut. */
const LAUREL_LEAVES = [168, 144, 120, 96, 72, 48].map((a, i) => { const r = (a * Math.PI) / 180; return `<g transform="translate(${(Math.sin(r) * 23).toFixed(1)} ${(-Math.cos(r) * 24).toFixed(1)}) rotate(${a - 90 + (i % 2 ? -34 : -112)})"><path d="M0 3Q-6.5 -4 0 -14Q6.5 -4 0 3Z" fill="${i % 2 ? '#8fce74' : '#5fae5c'}" stroke="#3f7d45" stroke-width="1.6" stroke-linejoin="round"/></g>`; }).join('');
const ICON = {
  tortue: icon('<path d="M17 40C4 28 8 14 14 5M47 40C60 28 56 14 50 5" fill="none" stroke="#8f5f2c" stroke-width="6.5" stroke-linecap="round"/><path d="M17 40C4 28 8 14 14 5M47 40C60 28 56 14 50 5" fill="none" stroke="#e0b070" stroke-width="3.6" stroke-linecap="round"/><path d="M8 11H56" stroke="#8f5f2c" stroke-width="6" stroke-linecap="round"/><path d="M9 11H55" stroke="#c98a45" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="32" cy="46" rx="22" ry="15" fill="#c08a45" stroke="#7d5224" stroke-width="2.2"/><path d="M25 35H39L45 46L39 57H25L19 46ZM19 46H10.5M45 46H53.5M25 35L21 32.5M39 35L43 32.5M25 57L22 59.5M39 57L42 59.5" fill="#dba860" stroke="#7d5224" stroke-width="1.7" stroke-linejoin="round"/><path d="M20 11L26 52M24 11L28 52M28 11L30 52M32 11V52M36 11L34 52M40 11L36 52M44 11L38 52" stroke="#8a5312" stroke-width="2.6"/><path d="M20 11L26 52M24 11L28 52M28 11L30 52M32 11V52M36 11L34 52M40 11L36 52M44 11L38 52" stroke="#ffe2a0" stroke-width="1.3"/><path d="M23 52H41" stroke="#7d5224" stroke-width="3.4" stroke-linecap="round"/>'),
  crotales: icon(`<path d="M32 61Q31 48 19 30M32 61Q33 48 45 30" fill="none" stroke="#7d5224" stroke-width="7" stroke-linecap="round"/><path d="M32 61Q31 48 19 30M32 61Q33 48 45 30" fill="none" stroke="#d9a55c" stroke-width="3.8" stroke-linecap="round"/>${[[16, 24, -14], [48, 24, 14]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})" stroke="#9a6a14"><ellipse rx="12.5" ry="15" fill="#f2b84a" stroke-width="2.4"/><ellipse rx="8.6" ry="10.6" fill="none" stroke-width="1.4" opacity=".7"/><ellipse rx="4.6" ry="5.6" fill="#ffdf8f" stroke-width="1.8"/><path d="M-8 -6Q-6 -11 -1.5 -12.3" fill="none" stroke="#fff3c9" stroke-width="2.4" stroke-linecap="round"/></g>`).join('')}<path d="M32 3V9M26 4L28 9.5M38 4L36 9.5" stroke="#e0785c" stroke-width="2.4" stroke-linecap="round"/>`),
  aulos: icon('<g transform="rotate(14 32 4)"><path d="M29 12H35L37 61H28Z" fill="#d9a55c" stroke="#7d5224" stroke-width="2" stroke-linejoin="round"/><path d="M30.5 3H33.5L34.5 13H29.5Z" fill="#fff0c2" stroke="#b08d3a" stroke-width="1.5"/><path d="M28.5 17H35.5M28 55H37" stroke="#7d5224" stroke-width="3.4"/><g fill="#5b3a1c"><circle cx="32.2" cy="25" r="1.9"/><circle cx="32.3" cy="33" r="1.9"/><circle cx="32.4" cy="41" r="1.9"/><circle cx="32.5" cy="49" r="1.9"/></g></g><g transform="rotate(-14 32 4)"><path d="M29 12H35L36 61H27Z" fill="#e8b878" stroke="#7d5224" stroke-width="2" stroke-linejoin="round"/><path d="M30.5 3H33.5L34.5 13H29.5Z" fill="#fff0c2" stroke="#b08d3a" stroke-width="1.5"/><path d="M28.5 17H35.5M27.5 55H36" stroke="#7d5224" stroke-width="3.4"/><g fill="#5b3a1c"><circle cx="31.8" cy="25" r="1.9"/><circle cx="31.7" cy="33" r="1.9"/><circle cx="31.6" cy="41" r="1.9"/><circle cx="31.5" cy="49" r="1.9"/></g></g>'),
  plume: icon('<path d="M6 61Q10 57 15 50" fill="none" stroke="#b34f3a" stroke-width="3.6" stroke-linecap="round"/><path d="M10.8 48.1L10.6 44.8L10.8 41.6L11.4 38.4L12.2 35.3L13.4 32.3L14.9 29.4L17.6 37.0L16.1 27.4L16.5 26.6L18.4 23.8L20.5 21.2L22.9 18.7L25.4 16.3L28.1 14.0L29.3 22.5L29.8 12.1L31.1 11.9L34.2 10.0L37.4 8.1L40.9 6.5L44.6 5.1L48.5 4.0L52.8 3.3L58.0 4.0L58.0 4.0L56.9 9.1L55.1 12.9L53.1 16.2L51.2 19.2L49.2 22.1L49.1 23.5L39.5 23.5L47.2 24.8L45.3 27.4L43.4 29.8L41.5 32.1L39.6 34.3L39.2 35.1L29.6 35.0L37.8 36.4L35.9 38.4L34.0 40.3L32.1 42.2L30.2 43.9L29.4 44.3L21.2 45.8L28.2 45.6L26.2 47.3L24.0 48.9L21.7 50.4L19.2 51.9Z" fill="#f2805f" stroke="#b34f3a" stroke-width="2.2" stroke-linejoin="round"/><path d="M20.2 40.5L18.8 32.3M27.9 30.2L37.3 30.5M32.1 25.6L31.8 15.9M43.3 15.1L52.3 15.1" fill="none" stroke="#c9634a" stroke-width="1.8" stroke-linecap="round"/><path d="M15 50Q26 26 54 7" fill="none" stroke="#fff0e2" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="48" cy="11.5" rx="7.6" ry="5.2" transform="rotate(-35 48 11.5)" fill="#3fb8b4" stroke="#1f7d80" stroke-width="1.7"/><ellipse cx="48" cy="11.5" rx="3.4" ry="2.2" transform="rotate(-35 48 11.5)" fill="#ffd35c"/>'),
  pelote: icon('<path d="M46 48Q58 52 60 60" fill="none" stroke="#e5484d" stroke-width="3.4" stroke-linecap="round"/><circle cx="29" cy="32" r="25" fill="#e5484d" stroke="#a82c3a" stroke-width="2.4"/><g fill="none" stroke="#ff9a96" stroke-width="2.6" stroke-linecap="round"><path d="M10 22Q28 14 47 23M6 30Q28 20 53 31M8 40Q28 30 52 39"/><path d="M18 11Q30 28 26 55M30 8Q42 28 38 54" stroke="#c4333f"/><path d="M13 48Q28 42 45 49"/></g>'),
  laurier: icon(`<path d="M32 58Q9 54 9 30Q10 14 24 7M32 58Q55 54 55 30Q54 14 40 7" fill="none" stroke="#3f7d45" stroke-width="3.2" stroke-linecap="round"/>${[1, -1].map((m) => `<g transform="translate(32 32) scale(${m} 1)">${LAUREL_LEAVES}</g>`).join('')}<path d="M24 60Q32 52 40 60" fill="none" stroke="#e0a02c" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="57" r="3.4" fill="#ffd35c" stroke="#b98200" stroke-width="1.5"/>`),
};

// ---------- Musique (mélodies composées pour l'appli, sauf la chanson de Seikilos) ----------
const MI = 64;
const DRONE = [52, 59]; // Mi et Si graves
const mi = (text) => modeTune('greceDorien', MI, text);
const octave = (notes, n) => Object.assign(notes.map((x) => ({ ...x, midi: x.midi + 12 * n })), { beats: notes.beats });
const rest = (beats) => Object.assign([], { beats });
const oneOf = (a) => a[Math.floor(Math.random() * a.length)];
const COLORS = { tortue: '#c0862c', pegase: '#5f86dd', echo: '#3f9f7c', sirenes: '#ee7a5b', labyrinthe: '#d6454f', olympe: '#8a6be0' };

// Étape 1 : une berceuse sur quatre notes, puis la même sur le tétracorde du dessus.
const TETRA = tune('E4:2 F4:2 G4:2 A4:4 -:2 A4:2 G4:2 F4:2 E4:4');
const TWINS = tune('E4 F4 G4 A4:3 -:2 | B4 C5 D5 E5:3 -:2 | E5 D5 C5 B4:3 - | A4 G4 F4 E4:4');
const CRADLE = tune('A4:3 G4 A4:2 G4:2 | F4:3 G4 E4:4 | G4:3 F4 G4:2 A4:2 | G4:2 F4:2 E4:4');
const CRADLE_UP = tune('E5:3 D5 E5:2 D5:2 | C5:3 D5 B4:4 | D5:3 C5 D5:2 E5:2 | D5:2 C5:2 B4:4');

// Étape 2 : deux brèves, une longue (l'anapeste galope) ; puis le rythme d'un vers d'Homère, six pieds, joué deux fois.
const GALLOP = tune('E4 G4 A4:2 G4 A4 B4:2 | A4 B4 D5:2 B4 A4 G4:2 | E4 G4 A4:2 G4 A4 B4:2 | D5 B4 A4:2 G4 F4 E4:2 | '
  + 'E5 D5 B4:2 D5 B4 A4:2 | G4 A4 B4:2 D5 B4 E5:2 | E5 D5 B4:2 D5 B4 A4:2 | B4 A4 G4:2 G4 F4 E4:2');
const HOMER = tune('E4:2 G4 A4 | B4:2 A4 G4 | A4:2 G4 F4 | G4:2 A4 B4 | C5:2 B4 A4 | B4:2 B4:2 | '
  + 'E5:2 D5 C5 | B4:2 C5 D5 | C5:2 B4 A4 | B4:2 A4 G4 | A4:2 G4 F4 | E4:2 E4:2');

// Étape 3 : trois canons. Chaque morceau de 8 pulsations s'accorde avec tous les autres, donc on peut entrer à 8, à 16…
const ROUNDS = [
  ['E4:2 F4 G4 F4:2 E4:2', 'G4 G4 A4 B4 C5 A4 G4:2', 'B4:2 - G4 A4 F4 G4:2', 'E5:2 D5 B4 C5 C5 B4:2'],
  ['C4 E4 F4 A4 G4:2 E4:2', 'G4:2 A4 C5 B4 D5 C5:2', 'E5 C5 C5:2 D5 B4 G4:2', 'C5 G4 F4:2 G4 G4 C4:2'],
  ['D4:2 F4 A4 G4 E4 D4:2', 'F4:2 A4 D5 C5 C5 A4:2', 'A4 A4 D5 F5 E5 C5 D5:2', 'D5:2 A4 F4 E4 G4 D4:2'],
].map((parts) => parts.map(tune));
/** Une autre mélodie, qui va bien avec chaque canon sans lui ressembler. */
const OTHERS = [
  tune('B4:4 C5:2 B4:2 | E5:4 F5:2 D5:2 | G4:4 A4:2 B4:2 | E4:4 F4:2 E4:2'),
  tune('G4:4 G4:2 G4:2 | E5:2 F5:2 D5:4 | C5:2 A4:2 G4:4 | E4:2 F4:2 D4:2 C4:2'),
  tune('A4:4 G4:2 F4:2 | D5:4 E5:2 D5:2 | F4:4 E4:2 A4:2 | D4:4 C4:2 D4:2'),
];
const VOICES = ['aulos', 'cithare', 'flute'];
const LOUD = { aulos: 0.62, cithare: 1, flute: 0.75 };
/** Plusieurs voix ; `enters` : la pulsation où chacune commence. */
const together = (pulse, melodies, enters) => ({ pulse, parts: melodies.map((m, i) => ({ instrument: VOICES[i], notes: join(rest(enters[i]), m), vel: LOUD[VOICES[i]] })) });
function echoQuestion(level) {
  const answer = oneOf(['ensemble', 'canon', 'autre', 'trois'].slice(0, 2 + level));
  const k = Math.floor(Math.random() * ROUNDS.length);
  const seg = ROUNDS[k];
  const pulse = [0.27, 0.25, 0.22][level];
  const tuneOf = (...order) => join(...order.map((i) => seg[i]));
  const main = level ? tuneOf(0, 1, 2, 3) : tuneOf(0, 1, 3);
  if (answer === 'ensemble') return { answer, score: together(pulse, [main, main], [0, 0]) };
  if (answer === 'canon') return { answer, score: together(pulse, [main, main], [0, 8]) };
  if (answer === 'trois') return { answer, score: together(pulse, [main, main, main], [0, 8, 16]) };
  // Au niveau 2, l'autre mélodie entre plus tard, elle aussi : il faut vraiment écouter ce qu'elle joue.
  return { answer, score: level > 1 ? together(pulse, [main, tuneOf(3, 0, 2, 1)], [0, 8]) : together(pulse, [main, OTHERS[k]], [0, 0]) };
}

// Étape 4 : comment bouge une mélodie ?
const MOVES = {
  pas: [tune('E4 F4 G4 A4 | G4 A4 B4:2'), tune('C5 B4 A4 G4 | A4 G4 F4 E4:3'), tune('G4 A4 B4 C5 | D5 C5 B4:2'), tune('A4 G4 F4 G4 | A4 B4 C5:2')],
  sauts: [tune('E4 B4 G4 E5 | B4 E5 E4:2'), tune('C4 G4 E4 C5 | G4 E5 C5:2'), tune('A4 E5 C5 E4 | C5 E4 A4:2'), tune('D4 A4 D5 F4 | D5 A4 D4:2')],
  glisse: [tune('E4~B4:3 A4 | G4~E5:4'), tune('C5~G4:3 A4 | B4~E4:4'), tune('G4~D5:3 C5 | D5~G4:4')],
  mixte: [tune('E4 E5 D5 C5 | B4 A4 G4:2'), tune('G4 C4 D4 E4 | F4 G4 A4:2'), tune('D5 F4 G4 A4 | B4 C5 D5:2'), tune('C4 A4 G4 F4 | E4 D4 C4:2')],
};
const siren = (notes, pulse = 0.36) => ({ pulse, parts: [{ instrument: 'sirene', notes, vel: 0.8 }] });
const SIREN_HIGH = tune('E4~B4:3 A4 B4:4 | C5:2 B4 A4 G4~B4:4 | E5:3 D5 C5~B4:4 | A4 G4 F4:2 E4:4');
const SIREN_LOW = tune('E4:3 F4 G4:4 | A4:2 G4 F4 E4~G4:4 | G4:3 B4 A4~G4:4 | F4 E4 D4:2 E4:4');
const SEA = tune('E3 B3 E4 G4 B4 G4 E4 B3 | A3 C4 E4 A4 E3 B3 E4 G4 | C4 G4 C5 G4 A3 E4 G3 D4 | D3 A3 D4 F4 E3 B3 E4:2');

// Étape 5 : les fils. Chaque phrase est un couloir du labyrinthe ; bout à bout, elles font une vraie mélodie.
const THREADS = [
  [
    ['E4:2 G4 A4 B4:4', 'C5:2 B4 A4 G4:4', 'A4:2 B4 D5 E5:4', 'B4:2 A4 F4 E4:4'],
    ['E5:2 D5 B4 A4:4', 'G4:2 A4 B4 C5:4', 'D5:2 B4 A4 G4:4', 'A4:2 G4 F4 E4:4'],
  ],
  [
    ['E4:2 F4 G4 A4:2 B4:2', 'B4:2 B4 B4 B4:2 B4:2', 'C5:2 B4 A4 G4:2 F4:2', 'G4:2 A4 B4 B4:2 B4:2', 'C5:2 B4 A4 F4:2 E4:2'],
    ['B4:2 A4 G4 F4:2 E4:2', 'E4:2 E4 E4 E4:2 E4:2', 'G4:2 A4 B4 D5:2 E5:2', 'E5:2 D5 C5 B4:2 B4:2', 'C5:2 A4 G4 F4:2 E4:2'],
  ],
  [
    ['E4 G4 A4 B4 A4:2 G4:2', 'A4 G4 F4 E4 B4:4', 'C5 B4 C5 D5 C5:2 B4:2', 'E5 D5 B4 C5 D5:4', 'D5 C5 B4 B4 A4:2 B4:2', 'A4 B4 A4 G4 F4:2 E4:2'],
    ['B4 E5 D5 C5 B4:4', 'A4 B4 C5 A4 G4:4', 'F4 G4 A4 B4 B4:4', 'D5 C5 A4 B4 D5:4', 'E5 E5 D5 C5 B4:4', 'G4 A4 G4 F4 E4:4'],
  ],
].map((songs) => songs.map((song) => song.map(tune)));
const line = (text) => ({ pulse: 0.3, parts: [{ instrument: 'greceTortue', notes: tune(text) }] });

// Étape 6 : strophe, antistrophe, épode. Chaque phrase est faite de dactyles et de spondées.
const STROPHE_1 = mi('1:2 3 4 5:2 4 3 | 4:2 5 6 5:4');
const STROPHE_2 = mi('8:2 7 6 5:2 6 5 | 4:2 3 2 1:4');
const EPODE = mi('5:2 5 6 5:2 4:2 | 3 4 3 2 1:4');
/** L'épitaphe de Seikilos, transcription courante (les lettres C, Z, K, I… au-dessus des mots donnent les hauteurs). */
const SEIKILOS = tune('A4 E5:2 E5:3 | C#5 D5 E5 D5:3 | C#5:2 D5 E5 D5 C#5 | B4 A4:2 B4 G4:2 | A4 C#5 E5 D5 C#5 D5 | C#5 A4:2 B4 G4:2 | A4 C#5 B4 D5 E5 C#5 | A4 A4:2 A4 F#4 E4');
const COMPOSE = {
  type: 'compose', slots: 3, shape: [0, 1, 0, 1, 2], pulse: 0.2, tonic: MI, preview: 'cithare',
  start: 'Les Muses attendent ton chant !',
  slotNames: [['Strophe', 'elle part'], ['Strophe', 'elle répond'], ['Épode', 'la fin']],
  ask: 'Choisis deux phrases pour la strophe, et une troisième pour l’épode. L’antistrophe reprend la strophe toute seule !',
  hint: 'Les Muses restent le pied en l’air… Ton chant ne se pose pas. Touche la case de l’épode pour la vider, puis choisis une carte 🏠 qui finit sur Mi.',
  praise: 'Écoute ! Les neuf Muses reprennent ton chant ! ✨',
  cookLabel: '🎶 Chanter pour les Muses', doneLabel: 'C’est mon chant ! ✨',
  layers: [['cithare', 'Cithare', '#c0862c'], ['aulos', 'Aulos', '#3f9f7c'], ['sirene', 'Voix', '#ee7a5b'], ['tympanon', 'Tympanon', '#b06a4a'], ['crotales', 'Crotales', '#5f86dd']]
    .map(([id, name, color]) => ({ id, name, color })),
  cards: [
    { id: 'olivier', name: 'Olivier', color: '#8fae5a', notes: STROPHE_1 },
    { id: 'laurier', name: 'Laurier', color: '#4fa56b', home: true, notes: STROPHE_2 },
    { id: 'vague', name: 'Vague', color: '#3fb0c4', home: true, notes: mi('1:2 2 3 4:2 5:2 | 4:2 3 2 1:4') },
    { id: 'colombe', name: 'Colombe', color: '#7d9be8', notes: mi('8:2 9 8 7:2 8 7 | 6:2 7 6 5:4') },
    { id: 'miel', name: 'Miel', color: '#e5a52e', home: true, notes: EPODE },
    { id: 'etoile', name: 'Étoile', color: '#9b80e0', notes: mi('5:2 6 7 8:2 7 6 | 5:2 6 7 5:4') },
    { id: 'thym', name: 'Thym', color: '#b57ab8', home: true, notes: mi('4 5 4 3 4:2 3:2 | 2 3 2 0 1:4') },
    { id: 'soleil', name: 'Soleil', color: '#f08a4a', notes: mi('8:2 8 10 9:2 8 7 | 8:2 7 6 7:4') },
  ],
  // Le chœur grandit : la cithare seule pour la strophe, l'aulos la rejoint pour l'antistrophe, et les voix pour l'épode.
  // Comme dans la musique grecque, tout le monde chante la même mélodie, à la même hauteur ou à l'octave.
  arrange(phrases, layers) {
    const whole = phrases.length === 5;
    const from = (first, make) => join(...phrases.map((p, i) => (whole && i < first ? rest(p.beats) : make(p, i))));
    const beats = phrases.reduce((s, p) => s + p.beats, 0);
    const parts = [];
    const lead = layers.has('cithare') || !(layers.has('aulos') || layers.has('sirene'));
    if (lead) {
      parts.push({ instrument: 'cithare', notes: from(0, (p) => p), vel: 0.95 });
      parts.push({ instrument: 'cithare', notes: from(0, (p) => loop(tune('E3:4 B3:4'), p.beats)), vel: 0.55 });
    }
    if (layers.has('aulos')) parts.push({ instrument: 'aulos', notes: from(lead ? 2 : 0, (p) => p), vel: 0.5 });
    if (layers.has('sirene')) parts.push({ instrument: 'sirene', notes: from(lead || layers.has('aulos') ? 4 : 0, (p) => p), vel: 0.62 });
    if (layers.has('tympanon')) parts.push({ instrument: 'tympanon', notes: from(0, (p) => loop(hits('X---x---'), p.beats)), vel: 0.6 });
    if (layers.has('crotales')) parts.push({ instrument: 'crotales', notes: from(2, (p) => loop(hits('X-xxX-X-'), p.beats)), vel: 0.38 });
    // Le dernier accord, égrené comme sur une vraie cithare.
    if (whole && lead) parts.push({ instrument: 'cithare', notes: join(rest(beats - 3), tune('B3:0.5 E4:0.5 B4:0.5 E5:1.5')), vel: 0.6 });
    return { pulse: 0.2, parts, drone: [{ midis: DRONE, vel: 0.4 }] };
  },
};

// ---------- Décors ----------
const SKY = '#c4ecf7';
const SCENES = {
  // Depuis le fond de la grotte : la mer dans l'ouverture, un berceau d'osier, deux sandales ailées.
  tortue: svg(`<rect width="680" height="240" fill="#7a5f73"/><path d="M120 240Q120 26 340 20Q560 26 560 240Z" fill="${SKY}"/><path d="M120 150H560V240H120Z" fill="#4fc0cc"/>${waves([[170, 172], [250, 166], [330, 178], [430, 168], [500, 180]])}${cloud(250, 82, 0.6)}${cloud(432, 62, 0.5)}
    <path d="M0 0H680V240H560Q572 120 520 78Q470 32 340 30Q210 32 160 78Q108 120 120 240H0Z" fill="#8d6f80"/><path d="M160 78Q210 32 340 30Q470 32 520 78M120 240Q108 120 160 78M560 240Q572 120 520 78" fill="none" stroke="#6b5063" stroke-width="5"/>
    <path d="M214 34L226 70L238 32ZM300 30L309 54L318 30ZM418 34L428 62L440 38Z" fill="#8d6f80" stroke="#6b5063" stroke-width="3" stroke-linejoin="round"/>
    <path d="M0 196Q170 176 340 190T680 186V240H0Z" fill="#b89480"/><path d="M0 214Q200 200 380 212T680 206V240H0Z" fill="#c9a68e"/>
    ${lyre(420, 202, 0.95)}
    <g transform="translate(40 2)"><path d="M214 186Q214 218 262 218T310 186Z" fill="#e0b070" stroke="#8f6230" stroke-width="2.4" stroke-linejoin="round"/><path d="M219 196H305M226 206H298M232 188V214M248 188V218M264 188V218M280 188V217M294 188V212" stroke="#a87a42" stroke-width="2"/><path d="M212 186Q222 172 262 172T312 186Z" fill="#fff" stroke="#cbb9d8" stroke-width="2"/><path d="M218 184Q262 168 306 184Q290 194 262 194T218 184Z" fill="#a9c8f0"/><path d="M222 220Q262 234 302 220" fill="none" stroke="#8f6230" stroke-width="5" stroke-linecap="round"/></g>
    <g transform="translate(362 222)">${[0, 26].map((dx) => `<g transform="translate(${dx} ${dx ? 5 : 0})"><path d="M-12 0Q-13 -5 -7 -5H7Q14 -4 13 0Q12 4 0 4T-12 0Z" fill="#d99a4e" stroke="#8a5a24" stroke-width="1.8"/><path d="M-5 -5Q-4 -14 2 -14M6 -5Q5 -11 2 -14" fill="none" stroke="#8a5a24" stroke-width="2.4" stroke-linecap="round"/><path d="M-6 -8Q-16 -12 -15 -22Q-11 -18 -8 -19Q-8 -24 -5 -26Q0 -16 -1 -9Z" fill="#fff" stroke="#8fa3d6" stroke-width="1.6" stroke-linejoin="round"/></g>`).join('')}</g>
    ${amphora(520, 216, 0.9)}`),
  // La source du cheval : l'eau jaillit d'un rocher, l'empreinte d'un sabot à côté, l'Hélicon derrière.
  pegase: svg(`<rect width="680" height="240" fill="${SKY}"/>${sun(560, 66, 20)}${cloud(150, 62, 0.8)}${cloud(424, 52, 0.55)}<path d="M40 150L160 78L214 104L322 36L420 108L486 84L640 150Z" fill="#a9b8dc"/><path d="M322 36L288 58L306 60L318 74L334 58L356 61Z" fill="#fff"/><path d="M160 78L140 90L158 92L176 86Z" fill="#fff"/>
    <path d="M0 150Q160 116 340 142T680 134V240H0Z" fill="#bcd98c"/><path d="M0 184Q180 160 360 180T680 172V240H0Z" fill="#9cc873"/>${olive(224, 160, 0.95)}${olive(470, 158, 1.1)}${cypress(262, 156, 0.7)}${cypress(516, 154, 0.8)}
    <path d="M286 240Q300 214 340 208Q392 214 420 240Z" fill="#5cc3e8"/><path d="M304 208Q296 182 316 172Q322 154 346 156Q372 152 378 172Q396 182 388 208Q346 220 304 208Z" fill="#b7a9b8" stroke="#85788c" stroke-width="2.4" stroke-linejoin="round"/><path d="M320 178Q332 170 340 176M362 170Q374 176 376 188" fill="none" stroke="#d6cbd6" stroke-width="3" stroke-linecap="round"/>
    <path d="M334 176Q346 168 358 176Q362 200 374 214Q346 226 318 214Q332 200 334 176Z" fill="#5cc3e8"/><path d="M340 180Q340 200 330 214M347 178V218M354 180Q354 200 364 214" fill="none" stroke="#e4f8ff" stroke-width="2.6" stroke-linecap="round"/><path d="M346 172Q340 150 322 150M346 172Q346 142 346 136M346 172Q352 150 370 150" fill="none" stroke="#5cc3e8" stroke-width="5" stroke-linecap="round"/>${dots([[316, 156], [346, 128], [376, 156], [330, 142, 0.8], [362, 142, 0.8]], '#5cc3e8', 3.4)}${waves([[312, 230], [350, 234], [388, 230]])}
    ${[[426, 226, 1], [446, 206, 0.85], [262, 214, 0.9]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k} ${k * 0.62})"><path d="M-7 11Q-16 8 -14 -3Q-12 -14 0 -14T14 -3Q16 8 7 11L0 -1Z" fill="#94794a" opacity=".85"/></g>`).join('')}
    ${flower(196, 206, '#f2685c', '#3b3355')}${flower(218, 214, '#f2685c', '#3b3355', 0.8)}${flower(456, 220, '#f2685c', '#3b3355')}${flower(484, 210, '#fff')}${flower(250, 224, '#c9a6ee')}${flower(150, 218, '#fff')}${flower(560, 214, '#c9a6ee')}`),
  // La vallée d'Écho : les sons rebondissent entre deux falaises ; des narcisses regardent l'eau.
  echo: svg(`<rect width="680" height="240" fill="#d6f0f0"/>${cloud(330, 56, 0.7)}<path d="M0 132L110 54L190 116L280 74L350 128L430 70L520 122L610 50L680 100V240H0Z" fill="#b9cfe0"/>
    <path d="M0 60Q90 50 150 84L176 120L166 150L206 176L196 240H0Z" fill="#8fb39a"/><path d="M150 84L176 120L166 150L206 176L196 240H160L150 180L128 150L138 116Z" fill="#74987f"/><path d="M680 60Q600 46 544 80L510 116L520 148L478 176L488 240H680Z" fill="#8fb39a"/><path d="M544 80L510 116L520 148L478 176L488 240H526L532 180L556 150L544 116Z" fill="#74987f"/>
    <g fill="none" stroke="#fff" stroke-linecap="round"><path d="M216 92Q236 118 216 144" stroke-width="6"/><path d="M240 80Q270 118 240 156" stroke-width="5" opacity=".8"/><path d="M264 68Q304 118 264 168" stroke-width="4" opacity=".55"/><path d="M462 92Q442 118 462 144" stroke-width="6"/><path d="M438 80Q408 118 438 156" stroke-width="5" opacity=".8"/><path d="M414 68Q374 118 414 168" stroke-width="4" opacity=".55"/></g>
    <path d="M150 240Q160 196 340 190T530 240Z" fill="#a5cf8a"/><ellipse cx="342" cy="222" rx="92" ry="17" fill="#6cc6dc" stroke="#4a9db8" stroke-width="2.4"/><path d="M290 222q8 -5 16 0t16 0M352 228q8 -5 16 0t16 0M330 214q8 -5 16 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
    ${[[254, 208, 1.1], [272, 200, 0.95], [414, 200, 1], [434, 210, 1.15], [396, 196, 0.8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q-2 14 1 24M-4 24Q-10 12 -9 4M6 24Q12 14 10 6" fill="none" stroke="#5a9a5c" stroke-width="2.6" stroke-linecap="round"/><g fill="#fffdf0" stroke="#d8cf9f" stroke-width=".9">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-7" rx="3.6" ry="5.8" transform="rotate(${a})"/>`).join('')}</g><circle r="4" fill="#ffc23f" stroke="#e08a24" stroke-width="1.4"/></g>`).join('')}`),
  // Un récif fleuri, et un bateau qui tend l'oreille.
  sirenes: svg(`<rect width="680" height="240" fill="${SKY}"/>${sun(196, 66, 20)}${cloud(330, 56, 0.7)}${cloud(520, 68, 0.8)}<rect y="120" width="680" height="120" fill="#46c2cf"/><path d="M0 120H680V132Q500 126 340 132T0 130Z" fill="#7fdde0"/><path d="M60 120Q90 92 130 104Q160 86 190 120ZM470 120Q510 98 548 108Q590 90 630 120Z" fill="#a9b8dc"/>
    ${waves([[100, 150], [210, 162], [430, 148], [560, 158], [160, 190], [480, 184]])}${ship(396, 158, 0.92)}
    <path d="M0 226Q70 176 190 190Q236 176 268 196Q330 188 360 204Q440 188 520 198Q600 176 680 210V240H0Z" fill="#c9b3a2" stroke="#97806f" stroke-width="2.4"/><path d="M0 232Q100 192 200 200Q260 190 300 206Q420 206 520 210Q610 194 680 222V240H0Z" fill="#e6d3b4"/>
    <g transform="translate(262 214)"><path d="M0 8Q-20 8 -22 -8Q-22 -28 0 -30Q22 -28 22 -8Q20 8 0 8Z" fill="#ffd0c2" stroke="#d08872" stroke-width="2.2"/><path d="M0 6V-26M-8 6L-15 -20M8 6L15 -20" stroke="#d08872" stroke-width="2" stroke-linecap="round"/></g>
    <g transform="translate(318 218)" fill="#ff9f7a" stroke="#d0704a" stroke-width="2" stroke-linejoin="round"><path d="M0 -14L4 -4L15 -4L6 3L9 13L0 7L-9 13L-6 3L-15 -4L-4 -4Z"/></g><g transform="translate(366 216)"><path d="M-16 6Q-18 -10 -2 -14Q16 -14 16 0Q16 10 0 10Q-14 10 -16 6Z" fill="#bfe6e0" stroke="#5aa39c" stroke-width="2.2"/><path d="M8 4Q8 -6 -2 -6Q-10 -5 -9 2Q-6 7 -1 4" fill="none" stroke="#5aa39c" stroke-width="2.2" stroke-linecap="round"/></g>
    ${flower(222, 204, '#ff8fb0')}${flower(430, 206, '#fff')}${flower(456, 210, '#ff8fb0', '#ffd35c', 0.9)}
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M402 66q8 -9 16 0q8 -9 16 0M286 84q7 -8 14 0q7 -8 14 0"/></g>`),
  // Un carrefour du Labyrinthe : trois couloirs, des colonnes rouges, et le fil d'Ariane au sol.
  labyrinthe: svg(`<rect width="680" height="240" fill="#e9c795"/><path d="M0 40H680M0 80H680M0 120H680M0 160H680M80 0V40M240 0V40M400 0V40M560 0V40M160 40V80M320 40V80M480 40V80M640 40V80M80 80V120M600 80V120M160 120V160M520 120V160" stroke="#a87a4a" stroke-width="2" opacity=".28"/><rect y="0" width="680" height="24" fill="#4b7fb8"/>${grecque(6, 4, 31, '#fff', 1)}
    <rect y="186" width="680" height="54" fill="#c99a68"/><path d="M0 186H680" stroke="#a87a4a" stroke-width="3"/>
    ${[[222, 78], [342, 92], [462, 78]].map(([x, w]) => `<path d="M${x - w / 2} 188V108Q${x - w / 2} 66 ${x} 66T${x + w / 2} 108V188Z" fill="#6d4a63" stroke="#8a5f3d" stroke-width="5"/><path d="M${x - w / 2 + 13} 188V114Q${x - w / 2 + 13} 82 ${x} 82T${x + w / 2 - 13} 114V188Z" fill="#573a55"/><path d="M${x - w / 2 + 25} 188V122Q${x - w / 2 + 25} 98 ${x} 98T${x + w / 2 - 25} 122V188Z" fill="#432c47"/>`).join('')}
    ${[162, 282, 402, 522].map((x) => `<path d="M${x - 9} 186L${x - 13} 82H${x + 13}L${x + 9} 186Z" fill="#d9503f" stroke="#96301f" stroke-width="2.2"/><path d="M${x - 16} 82Q${x - 18} 70 ${x} 70T${x + 16} 82Z" fill="#33446e" stroke="#22304f" stroke-width="2"/><path d="M${x - 19} 62H${x + 19}V71H${x - 19}Z" fill="#ffd98a" stroke="#a87a4a" stroke-width="2"/><path d="M${x - 13} 186H${x + 13}V192H${x - 13}Z" fill="#33446e"/>`).join('')}
    <g transform="translate(342 60)"><path d="M-24 0Q-30 -20 -18 -32Q-16 -14 0 -14Q16 -14 18 -32Q30 -20 24 0Z" fill="#fff6e4" stroke="#b59a72" stroke-width="2.2" stroke-linejoin="round"/></g>
    <path d="M342 152Q340 176 352 190Q374 208 316 210Q240 210 262 224Q288 234 372 226" fill="none" stroke="#a82c3a" stroke-width="5.5" stroke-linecap="round"/><path d="M342 152Q340 176 352 190Q374 208 316 210Q240 210 262 224Q288 234 372 226" fill="none" stroke="#e5484d" stroke-width="3.4" stroke-linecap="round"/><g transform="translate(390 220)"><circle r="15" fill="#e5484d" stroke="#a82c3a" stroke-width="2"/><path d="M-11 -7Q0 -12 11 -6M-14 1Q0 -5 14 2M-10 9Q0 3 11 9" fill="none" stroke="#ff9a96" stroke-width="2.2" stroke-linecap="round"/></g>`),
  // Le théâtre au-dessus des nuages, les neuf Muses, et la lyre d'Orphée qui brille.
  olympe: (() => {
    const muse = (x, y, robe, hair, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 -27Q0 -31 6 -27Q8 -14 13 0Q0 5 -13 0Q-8 -14 -6 -27Z" fill="${robe}" stroke="#7d6a9a" stroke-width="1.5" stroke-linejoin="round"/><path d="M-3 -20L-5 0M4 -20L6 0" stroke="#fff" stroke-width="1.5" opacity=".7"/><path d="M-7 -18H7" stroke="#ffd35c" stroke-width="2.4"/><circle cx="6.5" cy="-45" r="4.6" fill="${hair}"/><circle cx="0" cy="-37" r="9.5" fill="${hair}"/><path d="M-8 -36Q-7 -28 0 -28T8 -36Q4 -41 -8 -36Z" fill="#ffdcc4"/><path d="M-4.5 -34.5v.6M3.5 -34.5v.6" stroke="#3b3355" stroke-width="2.2" stroke-linecap="round"/><path d="M-2 -31.5q1.5 1.5 3 0" fill="none" stroke="#3b3355" stroke-width="1.3" stroke-linecap="round"/><path d="M-8.5 -40Q0 -45 8.5 -40" fill="none" stroke="#5fae5c" stroke-width="2.4" stroke-linecap="round"/></g>`;
    const robes = ['#f7b0c2', '#ffd08a', '#c9e3a0', '#a5dfd8', '#a9c8f7', '#c9b2f2', '#f9b79a', '#fff0b8', '#f0b3e0'];
    const hairs = ['#5b3a33', '#d99a3a', '#3b3355', '#a8552f', '#5b3a33', '#e0b050', '#3b3355', '#8a5a3c', '#d99a3a'];
    // Cinq à gauche de la lyre, quatre à droite, sur deux rangs.
    const places = [[230, 188], [262, 188], [294, 188], [386, 188], [418, 188], [450, 188], [246, 203], [278, 203], [402, 203]];
    return svg(`<rect width="680" height="240" fill="#8f9fe6"/><rect y="70" width="680" height="170" fill="#f5b8c9" opacity=".55"/><rect y="120" width="680" height="120" fill="#ffd9a8" opacity=".6"/>${dots([[60, 26], [150, 44, 0.7], [236, 20], [300, 50, 0.7], [410, 24], [470, 48, 0.7], [560, 22], [630, 50, 0.8]], '#fff6cf', 2)}
      ${cloud(80, 150, 1.4, '#fff', 0.8)}${cloud(600, 146, 1.5, '#fff', 0.8)}
      ${[166, 224, 282, 398, 456, 514].map((x) => column(x, 178, 92, 11)).join('')}<path d="M140 78H540V60H140Z" fill="#fffaf0" stroke="#c9bfae" stroke-width="2"/><path d="M128 60L340 22L552 60Z" fill="#fffaf0" stroke="#c9bfae" stroke-width="2.4" stroke-linejoin="round"/><path d="M190 56L340 29L490 56Z" fill="#7fa9dc"/><circle cx="340" cy="45" r="7" fill="#ffd35c"/>${grecque(146, 62, 18, '#4b7fb8', 0.98)}
      <path d="M96 178H584V190H96ZM70 190H610V204H70ZM44 204H636V240H44Z" fill="#fff6e8" stroke="#d8c9b4" stroke-width="2"/>
      <circle cx="340" cy="150" r="52" fill="#fff3bf" opacity=".45"/>
      ${places.map(([x, y], i) => muse(x, y, robes[i], hairs[i])).join('')}
      <path d="M318 226V200H314V194H366V200H362V226Z" fill="#e9dcf7" stroke="#a99ac9" stroke-width="2" stroke-linejoin="round"/>${lyre(340, 194, 0.86, true)}
      ${cloud(16, 248, 1.5)}${cloud(664, 248, 1.5)}${cloud(120, 236, 1.5)}${cloud(250, 246, 1.1)}${cloud(440, 246, 1.2)}${cloud(570, 236, 1.5)}`);
  })(),
};

/** Pour les tests : le matériau musical de chaque défi. */
export const MUSIC = { ROUNDS, OTHERS, MOVES, THREADS, SEIKILOS, TWINS, HOMER, GALLOP, CARDS: COMPOSE.cards };

export default {
  id: 'grece',
  title: 'La Grèce des Muses',
  subtitle: 'Une lyre sans voix, un bébé Minotaure perdu et neuf Muses qui attendent',
  color: '#2f9fb8',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 32C3 23 6 12 11 5M35 32C45 23 42 12 37 5" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><path d="M7 11H41" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M17.5 12V30M21.8 12V30M26.2 12V30M30.5 12V30" stroke="currentColor" stroke-width="2"/><ellipse cx="24" cy="35" rx="16" ry="10" fill="currentColor"/></svg>',
  intro: 'Ce soir, tout en haut du mont Olympe, les neuf Muses préparent un grand concert. Mais la lyre d’Orphée a perdu sa voix : sur ses sept cordes, deux seulement chantent encore ! {ami} et toi, vous partez chercher les cinq autres.',
  outro: 'Les nuages sont partis, la mer est turquoise, et la lyre chante de ses sept cordes. Tu peux rejouer chaque étape, et écrire un nouveau chant pour les Muses quand tu veux.',
  // La lyre, la cithare et le vieux mode dorien des Grecs, qui descend vers Mi.
  music: {
    mode: 'greceDorien', tonic: 64, pulse: 0.42, leads: [['cithare', 0.45], ['greceTortue', 0.45], ['aulos', 0.18]],
    pad: { kind: 'cordes', chords: [[1, 5], [1, 5], [4, 8], [1, 5]], vel: 0.7 },
    ostinato: [{ instrument: 'greceTortue', vel: 0.22, octave: -12, cell: '1 5 8 5 9 5 8 5' }],
    cells: ['5:3 4 3:2 2:2 | 1:5', '1 3 4 5:3 6 5 | 4:5', '8 7 6 5:3 | 4 3 2 1:5', '4:2 5 4 3:4', '5 6 5 8:3 7:2 | 5:5', '3 2 1 3:3 2 | 1:5', '4 3 4 5 4:4', '8:3 9 8:2 6:2 | 5:5'],
    steps: {
      tortue: { leads: [['greceTortue', 0.48], ['cithare', 0.42]], kinds: ['seul', 'calme', 'duo', 'berce'] },
      pegase: { leads: [['aulos', 0.2], ['cithare', 0.45]], kinds: ['berce', 'duo', 'seul'] },
      echo: { pulse: 0.5, rest: [8, 15], kinds: ['echo', 'echo', 'canon', 'calme'], pad: { kind: 'souffle', chords: [[1, 5], [4, 8]], vel: 0.8 } },
      sirenes: { pulse: 0.48, leads: [['sirene', 0.14], ['cithare', 0.42]], kinds: ['berce', 'calme', 'seul'], pad: { kind: 'voix', chords: [[1, 5], [3, 7], [4, 8], [1, 5]], vel: 0.8 }, ostinato: [{ instrument: 'cithare', vel: 0.18, octave: -12, cell: '1 5 8 10 12 10 8 5' }] },
      labyrinthe: { pulse: 0.5, leads: [['cithare', 0.45, -12], ['aulos', 0.18]], kinds: ['marche', 'calme', 'canon'], pad: { kind: 'voix', chords: [[1, 5], [2, 6]], vel: 0.7 } },
      olympe: { kinds: ['berce', 'duo', 'canon', 'berce'] },
    },
  },
  bag: 'Dans ton sac de voyage',
  replayLabel: '🎶 Écouter mon chant',
  reward: { accessory: 'greceLaurier', name: 'Couronne de laurier', text: 'À Delphes, les meilleurs musiciens gagnaient une couronne de laurier, l’arbre du dieu Apollon. {ami} peut la porter aussi !' },

  // .map-before : mer grise, l'Olympe caché dans les nuages ; .map-after : mer turquoise et grand soleil.
  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="680" height="340" fill="#bfeaf8"/><rect y="122" width="680" height="218" fill="#41c4cd"/><path d="M0 122H680V138Q500 128 340 138T0 134Z" fill="#8fe3e2"/>
    <g class="map-before"><rect width="680" height="340" fill="#aab4c9"/><rect y="122" width="680" height="218" fill="#7f93ad"/><path d="M0 122H680V138Q500 128 340 138T0 134Z" fill="#98a9be"/></g>
    <g class="map-after"><circle cx="250" cy="52" r="52" fill="#fff6cf" opacity=".7"/>${sun(250, 52, 24)}${cloud(120, 56, 0.6)}${cloud(400, 40, 0.5)}</g>
    <path d="M404 214Q440 186 470 150L520 74L540 86L566 30L586 52L604 34L640 104L680 140V214Q540 236 404 214Z" fill="#a9b4dc"/><path d="M566 30L586 52L604 34L624 74L606 68L594 84L580 66L562 80L550 66Z" fill="#fff"/><path d="M520 74L540 86L548 70L556 92L534 100L508 92Z" fill="#fff"/><path d="M404 214Q450 176 500 172Q590 150 680 172V220Q540 240 404 214Z" fill="#a9d082"/><path d="M404 214Q540 240 680 220V226Q540 248 404 214Z" fill="#f3dfae"/>
    ${temple(518, 178, 0.62)}${cypress(462, 192, 0.42)}${cypress(566, 178, 0.42)}${olive(660, 208, 0.55)}
    <path d="M0 150Q70 118 140 140Q240 116 330 168Q382 206 334 244Q290 262 240 262Q130 300 0 288Z" fill="#f3dfae"/><path d="M0 144Q70 112 140 134Q240 110 326 162Q374 204 328 236Q286 254 236 254Q130 290 0 280Z" fill="#b4d788"/><path d="M0 206Q90 188 170 212Q240 226 236 254Q130 290 0 280Z" fill="#9fcb74"/>
    <path d="M240 178L282 92L304 128L330 84L372 186Q306 204 240 178Z" fill="#8fae9c"/><path d="M282 92L304 128L298 150L282 132L268 142L262 134ZM330 84L346 124L330 116L318 126L316 108Z" fill="#e6f2ee"/><path d="M304 128L292 184M330 116L340 186" stroke="#6f917e" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M94 180Q84 158 104 150Q124 146 128 166Q136 180 116 186Z" fill="#b7a9b8" stroke="#85788c" stroke-width="2"/><path d="M104 164Q92 184 104 204Q114 226 84 250Q76 262 80 276" fill="none" stroke="#5cc3e8" stroke-width="7" stroke-linecap="round"/><path d="M106 160Q100 144 90 146M108 160Q110 142 120 142" fill="none" stroke="#5cc3e8" stroke-width="3" stroke-linecap="round"/>
    <path d="M112 270Q110 214 156 210Q204 212 206 258Q160 278 112 270Z" fill="#a58a96" stroke="#7a5f73" stroke-width="2.4"/><path d="M134 268Q132 232 158 230Q184 232 184 262Q160 270 134 268Z" fill="#54405a"/>${lyre(160, 264, 0.4)}
    ${olive(34, 176, 0.62)}${olive(56, 200, 0.5)}${olive(222, 160, 0.5)}${cypress(18, 262, 0.42)}${cypress(230, 236, 0.4)}
    <path d="M356 274Q350 248 392 242Q420 226 440 240Q478 246 472 272Q420 292 356 274Z" fill="#d8bfa9" stroke="#97806f" stroke-width="2"/><path d="M362 264Q392 250 420 254Q452 246 468 262Q420 280 362 264Z" fill="#c3dd98"/><path d="M424 248Q428 216 448 212Q462 222 460 252Z" fill="#c9b3a2" stroke="#97806f" stroke-width="2" stroke-linejoin="round"/><g transform="translate(443 208)"><path d="M-9 0Q-20 -8 -22 2Q-16 8 -8 7M9 0Q20 -8 22 2Q16 8 8 7" fill="#3fb8b4" stroke="#1f7d80" stroke-width="1.6"/><ellipse cx="0" cy="3" rx="9" ry="8" fill="#f79a78" stroke="#c9634a" stroke-width="1.6"/><circle cx="0" cy="-8" r="7.5" fill="#6a4a86"/><path d="M-5 -7Q0 -10 5 -7Q5 -1 0 -1T-5 -7Z" fill="#ffd9c4"/></g>
    <path d="M462 300Q466 270 530 262Q610 250 652 272Q668 300 620 320Q520 336 462 300Z" fill="#f3dfae" stroke="#d3b888" stroke-width="2"/><path d="M474 296Q480 274 534 268Q606 258 640 276Q650 298 612 310Q524 324 474 296Z" fill="#d3d592"/>
    <g transform="translate(590 306)"><path d="M-46 0V-34H46V0Z" fill="#e9c795" stroke="#a87a4a" stroke-width="2"/><path d="M-28 -34V-54H28V-34Z" fill="#f2d7a8" stroke="#a87a4a" stroke-width="2"/><path d="M-50 -38H50V-32H-50ZM-32 -58H32V-52H-32Z" fill="#4b7fb8"/><path d="M-10 -58Q-13 -66 -8 -72Q-7 -64 0 -64T8 -72Q13 -66 10 -58Z" fill="#fff6e4" stroke="#b59a72" stroke-width="1.6" stroke-linejoin="round"/><path d="M-10 0V-18Q-10 -26 0 -26T10 -18V0Z" fill="#54405a"/><g fill="#d9503f" stroke="#96301f" stroke-width="1.2"><path d="M-38 0L-40 -30H-32L-34 0ZM-24 0L-26 -30H-18L-20 0ZM20 0L18 -30H26L24 0ZM34 0L32 -30H40L38 0ZM-20 -34L-21 -50H-15L-16 -34ZM-3 -34L-4 -50H4L3 -34ZM16 -34L15 -50H21L20 -34Z"/></g></g>
    ${ship(306, 318, 0.5)}${waves([[30, 306], [120, 318], [212, 296], [372, 316], [430, 210], [388, 170], [420, 326], [650, 252], [452, 256]])}
    <rect class="map-before" width="680" height="340" fill="#c3c7dc" style="mix-blend-mode:multiply"/>
    <g class="map-before">${cloud(540, 92, 1.3, '#8f98b5')}${cloud(610, 74, 1.3, '#a3abc4')}${cloud(568, 48, 1.4, '#b9c0d6')}${cloud(500, 62, 0.9, '#a3abc4')}${cloud(130, 50, 1, '#8f98b5')}${cloud(300, 40, 1.1, '#a3abc4')}${cloud(400, 84, 0.7, '#98a2bd')}</g>
    <g fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"><path d="M88 230Q120 176 160 174"/><path d="M200 178Q246 190 268 212"/><path d="M308 232Q340 254 366 252"/><path d="M412 262Q450 292 482 282"/><path d="M522 262Q580 236 602 200"/></g></svg>`,

  steps: [
    {
      id: 'tortue', name: 'La grotte d’Hermès', learn: 'la lyre et le tétracorde', pos: [10.5, 74], ambience: 'greceGrotte', color: COLORS.tortue,
      scene: SCENES.tortue,
      who: { creature: kelo, role: 'la tortue-lyre' },
      story: [
        'Tout… doux… On ne court pas dans ma grotte. Je suis Kélo, la tortue-lyre. Tu as de la chance de me trouver : je viens d’arriver. J’étais partie mardi.',
        'On raconte que le dieu Hermès a fabriqué ici la toute première lyre, avec une carapace de tortue. Pas la mienne, rassure-toi : elle est bien accrochée !',
        'Pour rendre une corde à la lyre d’Orphée, commençons par quatre notes voisines. Écoute, puis répète après moi. Nous avons tout… notre… temps.',
      ],
      discover: {
        title: 'Le tétracorde',
        text: 'En grec, « tétracorde » veut dire « quatre cordes ». Prends Mi, Fa, Sol et La : un tout petit pas, puis deux plus grands. Et maintenant Si, Do, Ré, Mi : encore un petit pas, puis deux grands. Ce sont des jumeaux !',
        demos: [
          { label: 'Un tétracorde', score: { pulse: 0.26, parts: [{ instrument: 'greceTortue', notes: TETRA }] } },
          { label: 'Les deux jumeaux', score: { pulse: 0.26, parts: [{ instrument: 'greceTortue', notes: TWINS }] } },
          { label: 'La berceuse d’Hermès', score: { pulse: 0.21, parts: [{ instrument: 'greceTortue', notes: join(CRADLE, CRADLE_UP, CRADLE) }, { instrument: 'flute', notes: join(rest(64), octave(tune('A3:8 | F3:4 E3:4 | G3:8 | F3:4 E3:4'), 1)), vel: 0.42 }], drone: [{ midis: DRONE, vel: 0.5 }] } },
        ],
        pads: { instrument: 'greceTortue', midis: [64, 65, 67, 69, 71, 72, 74, 76], text: 'Joue les quatre premières cordes, puis les quatre suivantes : tu entends les jumeaux ?' },
        truth: 'Les Grecs jouaient vraiment d’une petite lyre dont la caisse était une carapace de tortue, avec une peau tendue dessus et des cordes en boyau. Des élèves apprenaient à en jouer avec un maître, sans doute à l’oreille.',
        legend: 'On raconte qu’Hermès est né à l’aube. À midi, il jouait déjà de la lyre ! Le soir, il cacha les vaches de son grand frère Apollon… et, pour se faire pardonner, il lui offrit sa lyre.',
      },
      challenge: {
        type: 'echo', skill: 'listening', instrument: 'greceTortue', start: 'Tout doux… On écoute !',
        hint: 'Doucement… Réécoute : la note d’après est-elle juste à côté, ou un peu plus loin ?',
        pads: [[64, 65, 67, 69], [64, 65, 67, 69, 71], [64, 65, 67, 69, 71, 72, 74, 76]],
        lengths: [[2, 3, 3], [3, 3, 4, 4], [4, 4, 5, 5]],
      },
      win: 'Oh ! La troisième corde chante ! Cours vite le dire aux Muses. Enfin… marche.',
      souvenir: { id: 'tortue', listen: 2, name: 'La lyre-tortue', icon: ICON.tortue, text: 'Une carapace, deux bras de bois et sept cordes.' },
    },
    {
      id: 'pegase', name: 'La source de Pégase', learn: 'les longues et les brèves', pos: [26.5, 51], ambience: 'greceSource', color: COLORS.pegase,
      scene: SCENES.pegase,
      who: { creature: galopin, role: 'le poulain ailé' },
      story: [
        'Hiii ! Attention, j’atterris ! … Raté. Bonjour ! Moi, c’est Galopin, le petit cousin de Pégase. Mes ailes sont déjà grandes. C’est moi qui suis petit.',
        'Tu vois cette source ? Pégase a tapé le sol d’un coup de sabot, et l’eau a jailli ! Depuis, les poètes viennent y boire pour trouver des idées.',
        'Moi, je tape, je tape… et rien ne coule. Il me faut le bon rythme : des longues et des brèves. Tu tapes avec moi ?',
      ],
      discover: {
        title: 'Les longues et les brèves',
        text: 'Dans les poèmes grecs, une syllabe longue dure autant que deux brèves. On les range par petits groupes, qu’on appelle… des pieds ! Une longue et deux brèves : c’est un dactyle. Deux brèves et une longue : c’est un anapeste, et ça galope !',
        demos: [
          { label: 'Le dactyle', score: { pulse: 0.25, parts: [{ instrument: 'crotales', notes: loop(hits('X-xx'), 24) }, { instrument: 'tympanon', notes: loop(hits('X---'), 24), vel: 0.6 }] } },
          { label: 'L’anapeste', score: { pulse: 0.25, parts: [{ instrument: 'crotales', notes: loop(hits('xxX-'), 24) }, { instrument: 'tympanon', notes: loop(hits('--X-'), 24), vel: 0.6 }] } },
          { label: 'Le galop de Galopin', score: { pulse: 0.17, parts: [{ instrument: 'flute', notes: GALLOP, vel: 0.8 }, { instrument: 'crotales', notes: loop(hits('xxX-'), 64), vel: 0.45 }, { instrument: 'tympanon', notes: loop(hits('--X-'), 64), vel: 0.6 }], drone: [{ midis: DRONE, vel: 0.5 }] } },
          { label: 'Le rythme d’Homère', score: { pulse: 0.23, parts: [{ instrument: 'cithare', notes: HOMER, vel: 0.95 }, { instrument: 'tympanon', notes: loop(hits('X---'), 48), vel: 0.4 }], drone: [{ midis: DRONE, vel: 0.5 }] } },
        ],
        truth: 'L’Iliade et l’Odyssée, les longs poèmes d’Homère, ont six pieds par vers. Chaque pied commence par une longue, puis viennent deux brèves, ou une autre longue. Les chanteurs de ces histoires s’accompagnaient à la lyre. Ici, le rythme est vrai, mais la mélodie est inventée.',
        legend: 'On raconte que les neuf Muses chantèrent un jour si bien que le mont Hélicon gonfla de bonheur et se mit à monter vers le ciel ! Pégase l’arrêta d’un coup de sabot, et une source jaillit : Hippocrène, « la source du cheval ».',
      },
      challenge: {
        type: 'rhythm', skill: 'reading', instrument: 'crotales', guide: 'tympanon', icon: ICON.crotales, bar: 8, group: 4, start: 'Au galop, les pieds !',
        hint: 'Presque ! Dis-le tout haut en tapant : « looong, court-court ». Une longue prend la place de deux brèves.',
        pulse: [0.32, 0.27, 0.23],
        patterns: [
          [{ name: 'Quatre longues', hits: 'X-X-X-X-' }, { name: 'Un dactyle, deux longues', hits: 'X-xxX-X-' }, { name: 'Deux dactyles', hits: 'X-xxX-xx' }],
          [{ name: 'Deux dactyles', hits: 'X-xxX-xx' }, { name: 'La fin d’un vers', hits: 'X-xxX-X-' }, { name: 'Deux anapestes', hits: 'XxX-XxX-' }],
          [{ name: 'Deux anapestes', hits: 'XxX-XxX-' }, { name: 'Une longue, deux brèves, une longue', hits: 'X-xxX---' }, { name: 'Un dactyle, un anapeste', hits: 'X-xxXxX-' }],
        ],
      },
      win: 'Ça coule ! Ça coule ! Bon, c’est une toute petite source… mais elle chante, et la quatrième corde aussi !',
      souvenir: { id: 'crotales', listen: 2, name: 'Les crotales', icon: ICON.crotales, text: 'Deux petites cymbales de bronze, au bout d’une pince.' },
    },
    {
      id: 'echo', name: 'La vallée d’Écho', learn: 'le canon', pos: [42.5, 66.5], ambience: 'greceMontagne', color: COLORS.echo,
      scene: SCENES.echo,
      who: { creature: echoNymph, role: 'la nymphe de la montagne' },
      story: [
        'Il y a quelqu’un ? … Quelqu’un ! … Quelqu’un ! Oh, pardon, c’est plus fort que moi. Je suis Écho, et je répète toujours la fin… la fin.',
        'Une mélodie toute seule s’ennuie un peu. Alors, je la chante aussi, mais un peu plus tard… plus tard. Et les deux ensemble, c’est encore plus joli !',
        'Deux musiciens se cachent dans ma vallée. Jouent-ils en même temps, ou l’un après l’autre ? Tends bien l’oreille… l’oreille.',
      ],
      discover: {
        title: 'Le canon',
        text: 'Quelqu’un commence une mélodie. Un peu plus tard, quelqu’un d’autre commence la même, et les deux continuent sans s’attendre : c’est un canon. Tout le monde chante la même chose, mais jamais au même moment !',
        demos: [
          { label: 'L’aulos tout seul', score: together(0.25, [join(...ROUNDS[0])], [0]) },
          { label: 'Ensemble', score: together(0.25, [join(...ROUNDS[0]), join(...ROUNDS[0])], [0, 0]) },
          { label: 'En canon', score: together(0.25, [join(...ROUNDS[0]), join(...ROUNDS[0])], [0, 8]) },
          { label: 'En canon à trois', score: together(0.25, [join(...ROUNDS[1]), join(...ROUNDS[1]), join(...ROUNDS[1])], [0, 8, 16]) },
        ],
        pads: { instrument: 'aulos', midis: [64, 65, 67, 69, 71, 72, 74, 76], text: 'Voici l’aulos et ses deux tuyaux. Joue trois ou quatre notes, attends un peu, et recommence : tu deviens Écho !' },
        truth: 'L’aulos avait souvent deux tuyaux, et le musicien soufflait dans les deux à la fois ! « Canon » est un mot grec qui veut dire « règle ». Mais le plus ancien canon retrouvé à coup sûr est une chanson anglaise du Moyen Âge, qui parle de l’été et du coucou.',
        legend: 'On raconte que la nymphe Écho bavardait tant que la déesse Héra, agacée, lui prit ses propres mots. Elle ne pouvait plus dire que la fin des phrases des autres. Depuis, dans la montagne, c’est elle qui te répond.',
      },
      challenge: {
        type: 'quiz', skill: 'listening', icon: ICON.aulos, goal: 4, start: 'On tend l’oreille… l’oreille !',
        ask: 'Comment jouent les musiciens ?',
        hint: 'Écoute surtout le début : le deuxième instrument part-il tout de suite ? Et joue-t-il la même mélodie que le premier ?',
        choices: (level) => [
          { id: 'ensemble', label: 'Ensemble', sub: 'la même chose, en même temps', color: '#f0a83c' },
          { id: 'canon', label: 'En canon', sub: 'la même chose, plus tard', color: '#3f9f7c' },
          ...(level > 0 ? [{ id: 'autre', label: 'Deux mélodies', sub: 'chacun la sienne', color: '#5f86dd' }] : []),
          ...(level > 1 ? [{ id: 'trois', label: 'En canon à trois', sub: 'trois départs', color: '#b07ae0' }] : []),
        ],
        compare: (level) => [
          { label: 'Exemple : ensemble', score: together([0.27, 0.25, 0.22][level], [join(...ROUNDS[0].slice(0, 2)), join(...ROUNDS[0].slice(0, 2))], [0, 0]) },
          { label: 'Exemple : canon', score: together([0.27, 0.25, 0.22][level], [join(...ROUNDS[0].slice(0, 2)), join(...ROUNDS[0].slice(0, 2))], [0, 8]) },
        ],
        question: echoQuestion,
      },
      win: 'Tu as tout entendu… entendu ! La cinquième corde chante… chante !',
      souvenir: { id: 'aulos', listen: 2, name: 'L’aulos', icon: ICON.aulos, text: 'Deux tuyaux, un seul souffle, et l’écho n’est jamais loin.' },
    },
    {
      id: 'sirenes', name: 'L’île des Sirènes', learn: 'les pas, les sauts et les glissades', pos: [57.5, 74], ambience: 'greceMer', color: COLORS.sirenes,
      scene: SCENES.sirenes,
      who: { creature: ligea, role: 'la sirène-oiseau' },
      story: [
        'Bienvenue sur l’île des Sirènes ! Ne cherche pas ma queue de poisson, je n’en ai pas. Je suis Ligéa : une moitié oiseau, une moitié chanteuse, et cent pour cent bavarde.',
        'On dit que nos chansons font oublier leur route aux marins. C’est faux ! Ils la connaissent très bien. Ils veulent juste entendre la dernière encore une fois.',
        'Mon secret ? Ma voix sait marcher, sauter, et même glisser comme sur un toboggan. Ferme les yeux, et devine ce qu’elle fait !',
      ],
      discover: {
        title: 'Marcher, sauter, glisser',
        text: 'Une mélodie peut avancer à petits pas, d’une note à sa voisine. Elle peut faire de grands sauts, par-dessus plusieurs notes. Et une voix sait aussi glisser de l’une à l’autre sans s’arrêter : en italien, on dit « glissando ».',
        demos: [
          { label: 'À petits pas', score: siren(tune('E4 F4 G4 A4 B4 A4 G4 A4 | B4 C5 B4 A4 G4 F4 E4:2'), 0.34) },
          { label: 'À grands sauts', score: siren(tune('E4 B4 G4 E5 B4 G4 C5 E4 | A4 E5 C5 A4 E4 B4 E4:2'), 0.34) },
          { label: 'En glissant', score: siren(tune('E4~B4:4 | A4~E5:4 | D5~G4:4 | F4 G4~E4:3'), 0.34) },
          { label: 'Le chant des Sirènes', score: { pulse: 0.3, parts: [{ instrument: 'sirene', notes: SIREN_HIGH, vel: 0.85 }, { instrument: 'sirene', notes: SIREN_LOW, vel: 0.5 }, { instrument: 'cithare', notes: SEA, vel: 0.6 }], drone: [{ midis: DRONE, vel: 0.4 }] } },
        ],
        pads: { instrument: 'sirene', midis: [64, 65, 67, 69, 71, 72, 74, 76], text: 'Promène ton doigt sur les coquillages : d’abord les voisins, puis saute par-dessus !' },
        truth: 'Sur les vases grecs, les Sirènes ont un corps d’oiseau et une tête de femme. La queue de poisson est arrivée bien plus tard, au Moyen Âge, dans d’autres récits.',
        legend: 'Un jour, Orphée passa près de leur île avec Jason et les Argonautes. Les Sirènes se mirent à chanter. Alors Orphée prit sa lyre et chanta à son tour, si bien que le bateau continua sa route.',
      },
      challenge: {
        type: 'quiz', skill: 'intervals', icon: ICON.plume, goal: 4, start: 'Ferme les yeux et écoute !',
        ask: 'Que fait la voix de Ligéa ?',
        hint: 'Chante-la tout bas : est-ce que ta voix marche, est-ce qu’elle bondit, ou est-ce qu’elle glisse ?',
        choices: (level) => [
          { id: 'pas', label: 'Elle marche', sub: 'à petits pas', color: '#3fb0a0' },
          { id: 'sauts', label: 'Elle saute', sub: 'à grands sauts', color: '#ee7a5b' },
          ...(level > 0 ? [{ id: 'glisse', label: 'Elle glisse', sub: 'glissando', color: '#5f9ee8' }] : []),
          ...(level > 1 ? [{ id: 'mixte', label: 'Un saut, puis des pas', sub: 'un bond et elle marche', color: '#a97be0' }] : []),
        ],
        compare: () => [
          { label: 'Exemple : petits pas', score: siren(MOVES.pas[0]) },
          { label: 'Exemple : grands sauts', score: siren(MOVES.sauts[0]) },
        ],
        question(level) {
          const answer = oneOf(['pas', 'sauts', 'glisse', 'mixte'].slice(0, 2 + level));
          return { answer, score: siren(oneOf(MOVES[answer]), [0.38, 0.34, 0.27][level]) };
        },
      },
      win: 'Quelle oreille ! Voilà la sixième corde. Et tiens, une plume. Ça repousse, ne t’inquiète pas.',
      souvenir: { id: 'plume', listen: 3, name: 'La plume de Ligéa', icon: ICON.plume, text: 'Souffle dessus : on dirait qu’elle fredonne.' },
    },
    {
      id: 'labyrinthe', name: 'Le Labyrinthe', learn: 'le dessin d’une mélodie', pos: [74, 80], ambience: 'greceLabyrinthe', color: COLORS.labyrinthe,
      scene: SCENES.labyrinthe,
      who: { creature: minou, role: 'le bébé Minotaure' },
      story: [
        'Bouh ! … Je t’ai fait peur ? Même pas un peu ? Bon. Je suis Minou, le bébé Minotaure. Et non, je ne suis pas un chat !',
        'Bienvenue chez moi, dans le Labyrinthe. C’est grand, hein ? Le problème, c’est que je cherche ma chambre depuis ce matin.',
        'Ariane m’a laissé une pelote de fil, et un secret : la musique dessine le chemin. Quand elle monte, on monte. Quand elle descend, on descend. Tu m’emmènes ?',
      ],
      discover: {
        title: 'Le dessin d’une mélodie',
        text: 'Ferme les yeux et suis la musique avec ton doigt, comme un fil dans l’air. Elle monte, elle descend, elle reste sur place… À la fin, ton doigt a fait un dessin : c’est la forme de la mélodie.',
        demos: [
          { label: 'Elle monte ↗', score: line('E4:2 F4 G4 A4:2 B4:2') },
          { label: 'Elle descend ↘', score: line('B4:2 A4 G4 F4:2 E4:2') },
          { label: 'Elle reste →', score: line('B4:2 B4 B4 B4:2 B4:2') },
          { label: 'Une colline', score: line('E4 F4 G4 A4 B4:2 A4 G4 F4 E4:3') },
          { label: 'Le fil entier', score: { pulse: 0.23, parts: [{ instrument: 'greceTortue', notes: join(...THREADS[2][0]), vel: 0.95 }, { instrument: 'tympanon', notes: loop(hits('X-xxX-X-'), 48), vel: 0.45 }], drone: [{ midis: DRONE, vel: 0.45 }] } },
        ],
        truth: 'Il y a 2300 ans, les habitants de Cnossos, une ville de Crète, dessinaient un labyrinthe sur leurs pièces de monnaie. On peut encore en voir dans des musées !',
        legend: 'On raconte que l’inventeur Dédale construisit un palais si compliqué que personne n’en trouvait la sortie. La princesse Ariane eut une idée toute simple : dérouler un fil. Et le Minotaure avait un vrai prénom, Astérios, qui ressemble au mot grec pour « étoile ».',
      },
      challenge: {
        type: 'greceLabyrinthe', skill: 'listening', instrument: 'greceTortue', follower: minou, start: 'Suivons la musique !',
        songs: THREADS, pulse: [0.3, 0.27, 0.25], ways: [2, 3, 4],
      },
      win: 'La sortie ! Et ma chambre… était juste à côté ! Merci ! Garde la pelote : la septième corde était enroulée dedans.',
      souvenir: { id: 'pelote', listen: 4, name: 'La pelote d’Ariane', icon: ICON.pelote, text: 'Pour ne jamais perdre le fil d’une mélodie.' },
    },
    {
      id: 'olympe', name: 'Le concert de l’Olympe', learn: 'la strophe, l’antistrophe et l’épode', pos: [90.5, 53], ambience: 'greceOlympe', color: COLORS.olympe,
      scene: SCENES.olympe,
      who: { creature: cerbere, role: 'le chiot à trois têtes' },
      story: [
        'Ouaf ! Ouaf ! Ouaaah… Pardon, la première tête bâille toujours. Nous sommes Cer, Bé… et Ré, comme la note ! À nous trois, nous gardons l’entrée des artistes.',
        'D’habitude, on ne laisse passer personne. Mais on adore la lyre d’Orphée : quand elle joue, on oublie même d’aboyer.',
        'Les sept cordes chantent, les neuf Muses ont mis leur plus belle robe… Il ne manque plus que le chant. Et c’est toi qui vas l’écrire !',
      ],
      discover: {
        title: 'Strophe, antistrophe, épode',
        text: 'Dans la Grèce antique, un chœur chantait en dansant. D’abord la strophe. Puis l’antistrophe : la même mélodie, avec d’autres paroles. Et enfin l’épode : une mélodie nouvelle, pour finir.',
        demos: [
          { label: 'La strophe', score: { pulse: 0.2, parts: [{ instrument: 'cithare', notes: join(STROPHE_1, STROPHE_2) }], drone: [{ midis: DRONE, vel: 0.4 }] } },
          { label: 'L’épode', score: { pulse: 0.2, parts: [{ instrument: 'cithare', notes: EPODE }], drone: [{ midis: DRONE, vel: 0.4 }] } },
          { label: 'Le chant entier', score: COMPOSE.arrange([STROPHE_1, STROPHE_2, STROPHE_1, STROPHE_2, EPODE], new Set(['cithare', 'aulos', 'sirene', 'tympanon', 'crotales'])) },
          { label: 'La chanson de Seikilos', score: { pulse: 0.3, parts: [{ instrument: 'sirene', notes: SEIKILOS, vel: 0.75 }, { instrument: 'cithare', notes: SEIKILOS, vel: 0.7 }], drone: [{ midis: [57, 52], vel: 0.35 }] } },
        ],
        truth: 'La chanson de Seikilos est la plus ancienne composition complète qu’on ait retrouvée avec ses notes. Elle a plus de 1800 ans ! Elle est gravée sur une colonne de pierre : au-dessus des mots, des lettres grecques disent quelle note chanter. On connaît ses notes et ses durées, mais pas sa vitesse exacte.',
        legend: 'On raconte que Cerbère, le chien à trois têtes, oublia d’aboyer en écoutant Orphée. Plus tard, les Muses accrochèrent sa lyre dans le ciel. Les soirs d’été, cherche Véga, une étoile très brillante : elle est dans la constellation de la Lyre.',
      },
      challenge: COMPOSE,
      win: 'Encore ! Encore ! Encore ! Oui, une fois par tête. Les Muses sont debout, et toute la Grèce t’applaudit !',
      souvenir: { id: 'laurier', listen: 3, name: 'La couronne de laurier', icon: ICON.laurier, text: 'La récompense des musiciens. Elle sent bon la forêt.' },
    },
  ],
};
