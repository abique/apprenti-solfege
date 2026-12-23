// Aventure « Le bal des squelettes » : un vieux donjon, une horloge arrêtée à minuit moins une, et un bal qui attend sa musique.
// On y explore la musique sombre et inquiétante avec des habitants timides et drôles : rien d'horrible, jamais.
// Personnages, dessins et mélodies sont inventés pour l'appli, sauf trois citations du domaine public, toujours nommées :
// « Au clair de la lune » (anonyme, XVIIIe siècle), le « Dies irae » grégorien (XIIIe siècle) et la « Danse macabre » de Saint-Saëns (1874).
import './kits/squelettes.js';
import { tune, modeTune, hits, join, loop, swell } from './score.js';

// ---------- Petits dessins ----------
const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const glow = (x, y, r, c = '#ffd98a', o = 0.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/><circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="${c}" opacity="${o}"/>`;
const stars = (pts, c = '#fff6cf') => pts.map(([x, y, r = 1.8]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
/** Bougie dans son bougeoir. blue : flamme bleue. */
const candle = (x, y, s = 1, blue = false) => glow(x, y - 34 * s, 24 * s, blue ? '#9ccaff' : '#ffd98a', 0.28)
  + at(x, y, s, `<path d="M-13 0Q0 6 13 0L10 -5H-10Z" fill="#c9923e" stroke="#8a5f22" stroke-width="1.6"/><path d="M-6 -4V-24Q0 -27 6 -24V-4Z" fill="#fff6e0" stroke="#cdb98d" stroke-width="1.5"/><path d="M-6 -20Q-4 -12 -2 -19" fill="#fff" stroke="#cdb98d" stroke-width="1.2"/><path d="M0 -27Q-8 -34 0 -48Q8 -34 0 -27Z" fill="${blue ? '#6fb0f5' : '#ffb52e'}"/><path d="M0 -28Q-4 -33 0 -40Q4 -33 0 -28Z" fill="${blue ? '#dff0ff' : '#fff2b0'}"/>`);
/** Petit crâne qui sourit. */
const skull = (x, y, s = 1, c = '#f7f1df') => at(x, y, s, `<path d="M-15 -8Q-15 -26 0 -26T15 -8Q15 0 9 2V7Q0 11 -9 7V2Q-15 0 -15 -8Z" fill="${c}" stroke="#a79c80" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="-6" cy="-9" rx="4" ry="4.8" fill="#4a4066"/><ellipse cx="6" cy="-9" rx="4" ry="4.8" fill="#4a4066"/><circle cx="-5" cy="-11" r="1.3" fill="#fff"/><circle cx="7" cy="-11" r="1.3" fill="#fff"/><path d="M-5 2Q0 6 5 2" fill="none" stroke="#4a4066" stroke-width="1.8" stroke-linecap="round"/><path d="M-1.500 -3L0 -5L1.500 -3Z" fill="#4a4066"/>`);
const bone = (x, y, len, w = 7, angle = 0, c = '#fbf6e6') => `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M${-len / 2} 0H${len / 2}" stroke="#a79c80" stroke-width="${w + 3}" stroke-linecap="round"/><g fill="${c}" stroke="#a79c80" stroke-width="1.5">${[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => `<circle cx="${(a * len) / 2}" cy="${b * w * 0.5}" r="${w * 0.68}"/>`).join('')}</g><path d="M${-len / 2} 0H${len / 2}" stroke="${c}" stroke-width="${w}"/></g>`;
/** Toile d'araignée dans un coin. (fx, fy) : 1 ou −1, sens de la toile. */
const web = (x, y, s = 1, fx = 1, fy = 1) => `<g transform="translate(${x} ${y}) scale(${s * fx} ${s * fy})" fill="none" stroke="#fff" stroke-width="1.6" opacity=".5" stroke-linecap="round"><path d="M0 0H62M0 0L54 26M0 0L30 48M0 0V60M22 0Q19 6 20 10Q14 12 12 20Q6 20 0 22M42 0Q36 9 37 18Q25 22 20 33Q10 33 0 41M58 0Q51 12 50 24Q35 31 28 45Q14 46 0 56"/></g>`;
const pumpkin = (x, y, s = 1, face = true) => at(x, y, s, `${face ? '<circle cx="0" cy="-14" r="30" fill="#ffcf6a" opacity=".22"/>' : ''}<g fill="#f0913a" stroke="#b9601a" stroke-width="1.8"><ellipse cx="-12" cy="-13" rx="11" ry="13"/><ellipse cx="12" cy="-13" rx="11" ry="13"/><ellipse cx="0" cy="-13" rx="11" ry="14.500"/></g><path d="M-1 -26Q-3 -34 5 -36" fill="none" stroke="#5f8a4c" stroke-width="4.500" stroke-linecap="round"/>${face ? '<path d="M-10 -15L-7 -20L-4 -15ZM4 -15L7 -20L10 -15Z" fill="#ffe89a"/><path d="M-10 -9Q0 -1 10 -9Q0 -5 -10 -9Z" fill="#ffe89a" stroke="#ffe89a" stroke-width="1.500" stroke-linejoin="round"/>' : ''}`);
const turnip = (x, y, s = 1) => at(x, y, s, '<g fill="none" stroke="#6fb36a" stroke-width="4.500" stroke-linecap="round"><path d="M0 -20Q-12 -30 -13 -42M0 -20Q-1 -34 2 -46M0 -20Q12 -28 15 -38"/></g><path d="M-15 -12Q-15 -24 0 -24T15 -12Q13 -3 3 0L0 6L-3 0Q-13 -3 -15 -12Z" fill="#fbf2f6" stroke="#a8749a" stroke-width="1.800" stroke-linejoin="round"/><path d="M-15 -12Q-15 -24 0 -24T15 -12Q0 -17 -15 -12Z" fill="#c583b8"/>');
/** Petits danseurs du bal. */
const boneDancer = (x, y, s = 1, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})"><g fill="none" stroke="#fbf6e6" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"><path d="M0 -30V-14M-7 -26Q0 -22 7 -26M-6 -20Q0 -17 6 -20M0 -14L-8 -7L-5 0H-9M0 -14L8 -8L13 -2L16 -5M0 -28L-10 -34L-14 -44M0 -28L10 -24L15 -31"/></g><circle cx="0" cy="-40" r="9" fill="#fbf6e6"/><circle cx="-3.200" cy="-41" r="2.100" fill="#4a4066"/><circle cx="3.200" cy="-41" r="2.100" fill="#4a4066"/><path d="M-3 -36.500Q0 -34.500 3 -36.500" fill="none" stroke="#4a4066" stroke-width="1.300" stroke-linecap="round"/><path d="M-9 -48Q0 -45 9 -48M-6 -48L-7 -59H7L6 -48Z" fill="#5a4d92" stroke="#3d3363" stroke-width="1.500" stroke-linejoin="round"/></g>`;
const ghostDancer = (x, y, s = 1, c = '#eef1ff') => at(x, y, s, `<path d="M-12 -2Q-14 -44 0 -44T12 -2Q8 -7 4 -2Q0 -7 -4 -2Q-8 -7 -12 -2Z" fill="${c}" stroke="#a3abd6" stroke-width="1.600" stroke-linejoin="round"/><circle cx="-4" cy="-31" r="2.200" fill="#4a4066"/><circle cx="4" cy="-31" r="2.200" fill="#4a4066"/><ellipse cx="0" cy="-24" rx="2.200" ry="2.800" fill="#ff7d96"/>`);
const smallBat = (x, y, s = 1, c = '#4b3f78') => at(x, y, s, `<path d="M0 -3Q-7 -13 -18 -9Q-15 -5 -16 0Q-10 -3 -7 2Q-3 -1 0 4Q3 -1 7 2Q10 -3 16 0Q15 -5 18 -9Q7 -13 0 -3Z" fill="${c}"/><path d="M-4 -4L-4 -9L-1 -6H1L4 -9V-4Z" fill="${c}"/>`);
/** Buffet d'orgue : des tuyaux de toutes les tailles. */
const organ = (x, y, s = 1) => {
  const pipes = [[-66, 78], [-53, 92], [-40, 106], [-24, 74], [-12, 88], [0, 98], [12, 88], [24, 74], [40, 106], [53, 92], [66, 78]];
  return at(x, y, s, `<path d="M-80 0V-46H80V0Z" fill="#8c5836" stroke="#5e3720" stroke-width="2.500" stroke-linejoin="round"/>${pipes.map(([px, ph]) => `<path d="M${px - 5} -42V${-42 - ph + 8}L${px} ${-42 - ph}L${px + 5} ${-42 - ph + 8}V-42Z" fill="#d9deee" stroke="#8088a6" stroke-width="1.500" stroke-linejoin="round"/><path d="M${px - 1.8} -46V${-42 - ph + 12}" stroke="#fff" stroke-width="1.800"/><ellipse cx="${px}" cy="-56" rx="3" ry="4.500" fill="#4a4066"/>`).join('')}<path d="M-82 -46H82V-37H-82Z" fill="#b57a46" stroke="#5e3720" stroke-width="2"/><path d="M-44 -30H44V-20H-44Z" fill="#fff" stroke="#5e3720" stroke-width="1.600"/><path d="M-33 -30V-20M-22 -30V-20M-11 -30V-20M0 -30V-20M11 -30V-20M22 -30V-20M33 -30V-20" stroke="#5e3720" stroke-width="1.500"/><path d="M-36 -10V0M-24 -10V0M-12 -10V0M0 -10V0M12 -10V0M24 -10V0M36 -10V0" stroke="#4a2a16" stroke-width="5"/><circle cx="-62" cy="-20" r="7" fill="#e3b04b" stroke="#5e3720" stroke-width="1.500"/><circle cx="62" cy="-20" r="7" fill="#e3b04b" stroke="#5e3720" stroke-width="1.500"/>`);
};
const chandelier = (x, y, s = 1) => glow(x, y + 34 * s, 70 * s, '#ffe08a', 0.22)
  + at(x, y, s, `<path d="M0 -30V8" stroke="#a87a2a" stroke-width="4"/><path d="M-52 24Q0 58 52 24M-28 18Q0 40 28 18M0 8V42" fill="none" stroke="#e3b04b" stroke-width="5" stroke-linecap="round"/>${[[-52, 22], [-28, 16], [0, 6], [28, 16], [52, 22]].map(([cx, cy]) => `<path d="M${cx - 3.5} ${cy}V${cy - 14}H${cx + 3.5}V${cy}Z" fill="#fff6e0"/><path d="M${cx} ${cy - 15}Q${cx - 6} ${cy - 21} ${cx} ${cy - 31}Q${cx + 6} ${cy - 21} ${cx} ${cy - 15}Z" fill="#ffb52e"/><path d="M${cx - 7} ${cy}H${cx + 7}" stroke="#a87a2a" stroke-width="3" stroke-linecap="round"/>`).join('')}<circle cx="0" cy="48" r="5" fill="#e8628a"/><circle cx="-26" cy="44" r="3.500" fill="#8fd0f0"/><circle cx="26" cy="44" r="3.500" fill="#8fd0f0"/>`);
/** Mur de vieilles pierres. */
const stones = (c = '#000', o = 0.09) => `<path d="M0 36H680M0 72H680M0 108H680M0 144H680M60 0V36M190 0V36M330 0V36M470 0V36M600 0V36M120 36V72M260 36V72M400 36V72M540 36V72M60 72V108M190 72V108M330 72V108M470 72V108M600 72V108M120 108V144M260 108V144M400 108V144M540 108V144M60 144V180M190 144V180M330 144V180M470 144V180M600 144V180" stroke="${c}" stroke-width="2.500" opacity="${o}"/>`;
/** Une salle du donjon. */
const room = (wall, floor, props) => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="${wall}"/>${stones()}<rect y="180" width="680" height="60" fill="${floor}"/><path d="M0 180H680" stroke="#000" stroke-width="4" opacity=".14"/><path d="M0 206H680M90 180L60 206M230 180L212 206M370 180L372 206M510 180L528 206M640 180L670 206M140 206L118 240M300 206L292 240M460 206L470 240M600 206L628 240" stroke="#000" stroke-width="2" opacity=".09"/>${props}</svg>`;
const arch = (x, y, w, hh, fill, edge = '#7a6d9c') => `<path d="M${x - w / 2} ${y}V${y - hh + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - hh + w / 2}V${y}Z" fill="${fill}" stroke="${edge}" stroke-width="7" stroke-linejoin="round"/>`;
/** Le signe « soupir » : un silence qui dure une noire. */
const quarterRest = (x, y, s, c = '#8079cf') => `<path transform="translate(${x} ${y}) scale(${s})" d="M-5 -26C0 -20 5 -14 8 -10C2 -5 1 -1 4 4L10 12C2 8 -4 10 -3 15C-2 19 1 22 4 25C-5 22 -11 16 -9 10C-7 5 -1 5 3 8C-2 2 -6 -2 -8 -6C-3 -10 -1 -14 -3 -19C-4 -22 -5 -24 -5 -26Z" fill="${c}"/>`;
const moon = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="#fff3c4" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r * 1.3}" fill="#fff3c4" opacity=".2"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff3cf"/><g fill="#eedda6"><circle cx="${x - r * 0.35}" cy="${y - r * 0.2}" r="${r * 0.2}"/><circle cx="${x + r * 0.3}" cy="${y + r * 0.32}" r="${r * 0.26}"/><circle cx="${x + r * 0.28}" cy="${y - r * 0.42}" r="${r * 0.13}"/></g>`;
/** L'horloge : minuit moins une, ou minuit. */
const clock = (x, y, r, midnight) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${midnight ? '#ffe9a3' : '#e9e3f5'}" stroke="#5a4d7c" stroke-width="${r * 0.16}"/><g stroke="#5a4d7c" stroke-width="${r * 0.1}" stroke-linecap="round">${[0, 90, 180, 270].map((a) => `<path d="M0 ${-r * 0.76}V${-r * 0.62}" transform="rotate(${a})"/>`).join('')}<path d="M0 0V${-r * 0.42}" stroke-width="${r * 0.15}" transform="rotate(${midnight ? 0 : -2})"/><path d="M0 0V${-r * 0.64}" transform="rotate(${midnight ? 0 : -14})"/></g><circle r="${r * 0.11}" fill="#e8628a"/></g>`;

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
const mirrored = (inner) => `<g transform="translate(120 0) scale(-1 1)">${inner}</g>`;
const both = (inner) => inner + mirrored(inner);
const meche = {
  name: 'Mèche', body: '#ffeec6',
  back: '<circle cx="60" cy="12" r="30" fill="#ffd98a" opacity=".35"/><path d="M96 104Q124 106 120 90Q114 78 100 90" fill="none" stroke="#8a5f22" stroke-width="9" stroke-linecap="round"/><path d="M96 104Q124 106 120 90Q114 78 100 90" fill="none" stroke="#e0ab4d" stroke-width="5.500" stroke-linecap="round"/><path d="M60 33V22" stroke="#5b4636" stroke-width="4" stroke-linecap="round"/>',
  extra: '<path d="M16.500 78C16 49 35 30.500 60 30.500S104 49 103.500 78Q102 92 97.500 80Q96 66 90.500 66Q86 66 84 55Q80 46 74 52Q69 60 65 49Q60 42 55 49Q50 57 45 51Q38 45 35.500 55Q34 67 29.500 66Q24.500 65 23 82Q19 92 16.500 78Z" fill="#fffaf0" stroke="#e2cd9b" stroke-width="1.600" stroke-linejoin="round"/>',
  front: '<path d="M60 28Q41 17 60 -5Q79 17 60 28Z" fill="#ffab2e" stroke="#e07f16" stroke-width="1.800" stroke-linejoin="round"/><path d="M60 27Q48 19 60 4Q72 19 60 27Z" fill="#fff0a0"/><path d="M53.500 22Q60 31 66.500 22Q60 25 53.500 22Z" fill="#6fb0f5"/><path d="M36 58Q41 53.500 48 55.500M84 58Q79 53.500 72 55.500" fill="none" stroke="#a8793a" stroke-width="2.600" stroke-linecap="round"/><path d="M8 103Q60 119 112 103Q112 113 100 116Q60 124 20 116Q8 113 8 103Z" fill="#e0ab4d" stroke="#8a5f22" stroke-width="2.200" stroke-linejoin="round"/><path d="M18 108Q38 114 58 114" fill="none" stroke="#fbe0a0" stroke-width="2.600" stroke-linecap="round"/>',
};
const limb = (d) => `<path d="${d}" fill="none" stroke="#9d937a" stroke-width="9.500" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fbf6e6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const knob = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fbf6e6" stroke="#9d937a" stroke-width="1.800"/>`;
const rotule = {
  name: 'Rotule', body: '#fbf6e8',
  back: `${limb('M98 88L118 74')}${limb('M118 74L108 46')}${knob(118, 74)}<g stroke="#9d937a" stroke-width="6.500" stroke-linecap="round"><path d="M108 46L100 36M108 46L107 33M108 46L115 35"/></g><g stroke="#fbf6e6" stroke-width="3.600" stroke-linecap="round"><path d="M108 46L100 36M108 46L107 33M108 46L115 35"/></g>${knob(108, 46, 4.5)}${limb('M22 90L2 80')}${limb('M2 80L14 102')}${knob(2, 80)}${knob(14, 102, 4.5)}`,
  extra: '<ellipse cx="44" cy="70" rx="13.500" ry="14.500" fill="#cdc4e0"/><ellipse cx="76" cy="70" rx="13.500" ry="14.500" fill="#cdc4e0"/><path d="M17.500 90Q38 98 60 98T102.500 90Q98 108 60 108.500Q22 108 17.500 90Z" fill="#4a4066"/><g fill="none" stroke="#fbf6e6" stroke-linecap="round"><path d="M60 100V108" stroke-width="5"/><path d="M52 101Q42 101 33 97.500M68 101Q78 101 87 97.500M52 107Q44 107 37 105M68 107Q76 107 83 105" stroke-width="3.400"/></g><ellipse cx="41" cy="110" rx="12" ry="6" fill="#3a3157" stroke="#241d3b" stroke-width="1.800"/><ellipse cx="79" cy="110" rx="12" ry="6" fill="#3a3157" stroke="#241d3b" stroke-width="1.800"/><path d="M34 108Q38 106 42 107M72 108Q76 106 80 107" fill="none" stroke="#8b80b8" stroke-width="2" stroke-linecap="round"/>',
  front: '<path d="M60 74Q55.500 79.500 57.800 80Q59.600 80 60 78.300Q60.400 80 62.200 80Q64.500 79.500 60 74Z" fill="#4a4066"/><path d="M82 36L77 43L83 47L79 53" fill="none" stroke="#b3a888" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 95L46 89.500V101ZM60 95L74 89.500V101Z" fill="#e8506a" stroke="#9c2b44" stroke-width="1.800" stroke-linejoin="round"/><circle cx="60" cy="95.300" r="3.600" fill="#ff8ba0" stroke="#9c2b44" stroke-width="1.600"/>',
};
const spiderLegs = ['M26 62Q8 50 8 26', 'M20 72Q-4 62 -2 40', 'M19 86Q-6 84 -1 104', 'M26 97Q8 100 14 116'].map((d) => `<path d="${d}" fill="none" stroke="#6b2f49" stroke-width="5.500" stroke-linecap="round"/>`).join('') + [[8, 25], [-1, 39], [-1, 105], [14, 116]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.600" fill="#ffcf5a" stroke="#a8741a" stroke-width="1.600"/>`).join('');
const octavie = {
  name: 'Octavie', body: '#d37489', belly: '#f0a9b7',
  back: `<path d="M60 -6V30" stroke="#d9d3ec" stroke-width="2.200"/>${both(spiderLegs)}<g fill="#f3eefc" stroke="#b0a5cf" stroke-width="2"><circle cx="44" cy="30" r="10"/><circle cx="76" cy="30" r="10"/><circle cx="60" cy="18" r="13"/><circle cx="50" cy="26" r="9"/><circle cx="70" cy="26" r="9"/></g>`,
  extra: '<g fill="#3b3355"><circle cx="45" cy="50" r="3.600"/><circle cx="55" cy="46" r="3"/><circle cx="65" cy="46" r="3"/><circle cx="75" cy="50" r="3.600"/></g><g fill="#fff"><circle cx="44" cy="49" r="1.200"/><circle cx="54.300" cy="45" r="1"/><circle cx="64.300" cy="45" r="1"/><circle cx="74" cy="49" r="1.200"/></g>',
  front: '<g fill="none" stroke="#e3b04b" stroke-width="2.600"><circle cx="44" cy="70" r="13"/><circle cx="76" cy="70" r="13"/><path d="M57 68Q60 65.500 63 68"/></g><g fill="#fff" stroke="#c9bfe0" stroke-width="1.200">' + [[27, 95], [36, 99], [46, 102], [56, 103.5], [66, 103.2], [76, 101.3], [86, 98], [94, 94]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.200"/>`).join('') + '</g>',
};
const navet = {
  name: 'Navet', body: '#a9cfa4',
  back: `<path d="M24 82Q8 78 -1 66" fill="none" stroke="#6d9a68" stroke-width="13" stroke-linecap="round"/><path d="M24 82Q8 78 -1 66" fill="none" stroke="#a9cfa4" stroke-width="9" stroke-linecap="round"/><path d="M96 82Q112 78 119 68" fill="none" stroke="#6d9a68" stroke-width="13" stroke-linecap="round"/><path d="M96 82Q112 78 119 68" fill="none" stroke="#a9cfa4" stroke-width="9" stroke-linecap="round"/><path d="M116 76L108 66Q104 56 111 56L113 60L115 50Q120 48 121 54L124 58Q126 70 116 76Z" fill="#f2a24a" stroke="#b56a1a" stroke-width="2" stroke-linejoin="round"/>`,
  extra: '<path d="M30 84L38 96M90 84L82 96" stroke="#4d6fa8" stroke-width="7" stroke-linecap="round"/><path d="M17.500 92Q38 97 60 97T102.500 92Q98 108 60 108.500Q22 108 17.500 92Z" fill="#5f84c0" stroke="#3f5f94" stroke-width="1.800"/><path d="M50 96H70V104Q60 109 50 104Z" fill="#7ba0d8" stroke="#3f5f94" stroke-width="1.500"/><rect x="78" y="97" width="11" height="9" rx="2" transform="rotate(-10 84 101)" fill="#e8628a" stroke="#8d2f52" stroke-width="1.400"/><circle cx="37" cy="95" r="2.600" fill="#ffd84d"/><circle cx="83" cy="95" r="2.600" fill="#ffd84d"/><path d="M85 52L97 63M86.500 58L91 54M91.500 62.500L96 58" stroke="#5f8a5a" stroke-width="2.200" stroke-linecap="round"/>',
  front: '<path d="M36.500 66.500Q37 60 44 59.800T51.500 66.500Q44 64.500 36.500 66.500ZM68.500 66.500Q69 60 76 59.800T83.500 66.500Q76 64.500 68.500 66.500Z" fill="#8db888" stroke="#5f8a5a" stroke-width="1.600" stroke-linejoin="round"/><path d="M62 82.500V87.500H66V82.300" fill="#fff" stroke="#3b3355" stroke-width="1.500" stroke-linejoin="round"/><g stroke-linejoin="round"><path d="M57 11Q50 -3 40 -3Q42 8 55 13M61 10Q60 -6 68 -6Q72 4 64 12" fill="#7cc06f" stroke="#4b8244" stroke-width="1.800"/><path d="M37 38Q36 11 60 10T83 38Z" fill="#efcd78" stroke="#a97e2c" stroke-width="2.200"/><path d="M36 30Q60 37 84 30L84 38Q60 44 36 38Z" fill="#c9617a" stroke="#8d2f52" stroke-width="1.800"/><path d="M15 43Q34 34 60 36.500T105 43Q96 52 60 48.500T15 43Z" fill="#f5d98c" stroke="#a97e2c" stroke-width="2.200"/><path d="M48 16L56 28M64 14L70 27M27 42L40 45M76 45L92 43" stroke="#a97e2c" stroke-width="1.500" opacity=".7"/></g>',
};
const soupir = {
  name: 'Soupir', body: '#eef2ff',
  back: '<circle cx="60" cy="66" r="62" fill="#c4d6ff" opacity=".16"/><circle cx="60" cy="68" r="54" fill="#d6e2ff" opacity=".22"/><path d="M50 36Q42 14 62 10Q74 9 72 20Q70 14 63 18Q57 23 70 34Z" fill="#eef2ff" stroke="#949db3" stroke-width="2.400" stroke-linejoin="round"/>',
  extra: '<path d="M16.500 84Q17 102 9 115Q19 121 28 112Q36 121 44 112Q52 121 60 112Q68 121 76 112Q84 121 92 112Q101 121 111 115Q103 102 103.500 84Z" fill="#eef2ff"/><path d="M16.200 84Q17 102 9 115Q19 121 28 112Q36 121 44 112Q52 121 60 112Q68 121 76 112Q84 121 92 112Q101 121 111 115Q103 102 103.800 84" fill="none" stroke="#949db3" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 104V96M44 103V97M76 103V97M92 104V96" stroke="#c3cbe6" stroke-width="2.400" stroke-linecap="round"/>',
  front: quarterRest(60, 101, 0.52) + '<path d="M19 86Q22 74 33 80Q36 89 26 94Q19 94 19 86ZM101 86Q98 74 87 80Q84 89 94 94Q101 94 101 86Z" fill="#eef2ff" stroke="#949db3" stroke-width="2.200" stroke-linejoin="round"/><path d="M36 57Q41 52.500 48 55M84 57Q79 52.500 72 55" fill="none" stroke="#949db3" stroke-width="2.400" stroke-linecap="round"/>',
};
const batWing = '<path d="M30 68Q18 40 -4 34Q2 46 -3 56Q6 60 0 74Q10 74 9 90Q18 84 24 96Z" fill="#7159b0" stroke="#4d3b85" stroke-width="2.200" stroke-linejoin="round"/><path d="M28 72Q14 58 -1 55M27 78Q14 72 1 73M26 86Q18 82 10 88" fill="none" stroke="#4d3b85" stroke-width="1.700" opacity=".7"/><path d="M25 60L16 6Q17 1 22 4Q42 14 52 38Z" fill="#a794dc" stroke="#665b86" stroke-width="2.400" stroke-linejoin="round"/><path d="M29 50L23 14Q36 22 44 39Z" fill="#ffc2d6"/>';
const froufrou = {
  name: 'Froufrou', body: '#a794dc',
  back: both(batWing),
  extra: '<g fill="#fff" stroke="#d3c9ea" stroke-width="1.500">' + [[24, 93, 8], [36, 98, 8.5], [49, 101, 9], [63, 102, 9], [76, 100, 9], [88, 96, 8.5], [97, 91, 7.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('') + '</g>',
  front: '<path d="M53.500 83.500L55.500 89L57.800 84.500ZM66.500 83.500L64.500 89L62.200 84.500Z" fill="#fff" stroke="#3b3355" stroke-width="1.200" stroke-linejoin="round"/><path d="M41 38L43 24L52 31L60 17L68 31L77 24L79 38Q60 31 41 38Z" fill="#ffd84d" stroke="#b07c00" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="29" r="3.600" fill="#e8628a"/><circle cx="47.500" cy="32.500" r="2.200" fill="#6cc4f0"/><circle cx="72.500" cy="32.500" r="2.200" fill="#6cc4f0"/><path d="M60 100L49 94V107ZM60 100L71 94V107Z" fill="#e8628a" stroke="#9c2b52" stroke-width="1.800" stroke-linejoin="round"/><circle cx="60" cy="100.500" r="3.600" fill="#ffd84d" stroke="#b07c00" stroke-width="1.500"/><path d="M34 60Q38 57 41 60M86 60Q82 57 79 60" stroke="#3b3355" stroke-width="2.200" fill="none" stroke-linecap="round"/>',
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const ICON = {
  flamme: icon('<circle cx="32" cy="22" r="20" fill="#ffd98a" opacity=".35"/><path d="M45 50Q58 52 57 44T47 41" fill="none" stroke="#8a5f22" stroke-width="5" stroke-linecap="round"/><path d="M24 50V32Q32 28 40 32V50Z" fill="#fff6e0" stroke="#cdb98d" stroke-width="2"/><path d="M24 37Q28 46 30 36" fill="#fff" stroke="#cdb98d" stroke-width="1.600"/><path d="M10 48H54Q53 57 46 58H18Q11 57 10 48Z" fill="#e0ab4d" stroke="#8a5f22" stroke-width="2" stroke-linejoin="round"/><path d="M32 29Q17 20 32 3V29Z" fill="#ffab2e" stroke="#e07f16" stroke-width="1.600" stroke-linejoin="round"/><path d="M32 29Q47 20 32 3V29Z" fill="#6fb0f5" stroke="#2f6fbd" stroke-width="1.600" stroke-linejoin="round"/><path d="M32 26Q26 20 32 12Q38 20 32 26Z" fill="#fff" opacity=".85"/>'),
  os: icon(`<path d="M3 17L60 24M3 51L60 44" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/>${[[8.5, 42], [20, 37], [31.5, 32], [43, 27], [54.5, 22]].map(([x, l]) => bone(x, 34, l - 5, 4, 90)).join('')}<path d="M31 6L57 14" stroke="#5a4d92" stroke-width="3" stroke-linecap="round"/><circle cx="29" cy="6" r="4.800" fill="#e8628a" stroke="#9c2b52" stroke-width="1.600"/>`),
  orgue: icon(`${[[12, 24], [20, 32], [28, 40], [36, 40], [44, 32], [52, 24]].map(([x, l]) => `<path d="M${x - 3.6} 46V${46 - l + 5}L${x} ${46 - l}L${x + 3.6} ${46 - l + 5}V46Z" fill="#dfe4f2" stroke="#7b84a4" stroke-width="1.500" stroke-linejoin="round"/><ellipse cx="${x}" cy="38" rx="2" ry="3" fill="#4a4066"/>`).join('')}<path d="M5 44H59V60H5Z" fill="#b57a46" stroke="#5e3720" stroke-width="2" stroke-linejoin="round"/><path d="M13 49H51V56H13Z" fill="#fff" stroke="#5e3720" stroke-width="1.500"/><path d="M19.500 49V56M26 49V56M32.500 49V56M39 49V56M45 49V56" stroke="#5e3720" stroke-width="1.300"/>`),
  contrebasse: icon('<g transform="translate(5 7) scale(.86) rotate(14 32 32)"><path d="M32 60V63" stroke="#5e3720" stroke-width="3" stroke-linecap="round"/><path d="M32 25Q44 24 43 33Q42 38 41 40Q48 45 46 52Q43 61 32 61T18 52Q16 45 23 40Q22 38 21 33Q20 24 32 25Z" fill="#c9763a" stroke="#6d3a18" stroke-width="2.200" stroke-linejoin="round"/><path d="M29.500 3H34.500V44H29.500Z" fill="#4a3226" stroke="#2f1f17" stroke-width="1.200"/><path d="M28 -1Q32 -5 36 -1V6H28Z" fill="#c9763a" stroke="#6d3a18" stroke-width="1.600"/><path d="M26 1H28M26 5H28M36 1H38M36 5H38" stroke="#e3b04b" stroke-width="2.600" stroke-linecap="round"/><path d="M27 50.500H37" stroke="#fff0d0" stroke-width="2.800" stroke-linecap="round"/><path d="M29.900 3V56M31.300 3V56M32.700 3V56M34.100 3V56" stroke="#fff" stroke-width=".700"/><path d="M25.500 43Q23.500 47 25.500 51M38.500 43Q40.500 47 38.500 51" fill="none" stroke="#4a2a16" stroke-width="1.800" stroke-linecap="round"/><path d="M28.500 56H35.500L34 60H30Z" fill="#4a3226"/></g>'),
  cle: icon('<g transform="rotate(-38 32 32)" stroke-linejoin="round"><path d="M25 27H62V36H56V44H50V37H45V41H39V36H25Z" fill="#e3b04b" stroke="#8a5f22" stroke-width="2.200"/><circle cx="14" cy="31" r="14" fill="#e3b04b" stroke="#8a5f22" stroke-width="2.200"/><circle cx="14" cy="31" r="9.500" fill="#fff6e0" stroke="#8a5f22" stroke-width="1.500"/><g transform="rotate(38 14 31)">' + quarterRest(14, 31, 0.29) + '</g><path d="M29 30H58" stroke="#fbe0a0" stroke-width="2.200" stroke-linecap="round"/></g>'),
  chapeau: icon('<ellipse cx="32" cy="50" rx="28" ry="8.500" fill="#3d3363" stroke="#2a2347" stroke-width="2"/><path d="M14 49L11 12Q32 4 53 12L50 49Q32 57 14 49Z" fill="#54478a" stroke="#2a2347" stroke-width="2.200" stroke-linejoin="round"/><path d="M13 36Q32 44 51 36L50 49Q32 57 14 49Z" fill="#e8628a" stroke="#2a2347" stroke-width="2"/><path d="M11 12Q32 20 53 12Q32 4 11 12Z" fill="#7466b4" stroke="#2a2347" stroke-width="1.800"/><path d="M19 20L20.500 33" stroke="#a99be0" stroke-width="3.500" stroke-linecap="round"/><path d="M41 32L43.500 38L50 38.600L45 42.800L46.500 49L41 45.700L35.500 49L37 42.800L32 38.600L38.500 38Z" fill="#ffd84d" stroke="#b07c00" stroke-width="1.500" stroke-linejoin="round"/>'),
  botte: '<svg viewBox="0 0 92 92" aria-hidden="true"><path d="M26 10H54V46Q56 54 68 56Q84 59 84 72V78H22V46Z" fill="#6f9a55" stroke="#3f6330" stroke-width="4" stroke-linejoin="round"/><path d="M22 10H58V22H22Z" fill="#8fbf70" stroke="#3f6330" stroke-width="4" stroke-linejoin="round"/><path d="M18 76H86V84H18Z" fill="#4a3226"/><path d="M33 32V50" stroke="#b9dc9c" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="65" r="4" fill="#c9617a"/></svg>',
};

// ---------- Musique ----------
const oneOf = (a) => a[Math.floor(Math.random() * a.length)];
const up = (notes, n = 12) => Object.assign(notes.map((x) => ({ ...x, midi: x.midi + n, ...(x.to != null && { to: x.to + n }) })), { beats: notes.beats });
const rest = (beats) => Object.assign([], { beats });
/** Des accords écrits en notes MIDI : [[notes], durée], l'un après l'autre. */
const chords = (list, short = 1) => {
  let t = 0;
  const out = [];
  for (const [midis, len] of list) { out.push(...midis.map((midi) => ({ midi, at: t, len: len * short }))); t += len; }
  return Object.assign(out, { beats: t });
};

// 1. Majeur et mineur : les mêmes degrés, dans deux gammes.
const MAJOR = 'do';
const MINOR = 'balNaturel';
const CLAIR = { // « Au clair de la lune », anonyme, XVIIIe siècle
  air: '1 1 1 2 3:2 2:2 | 1 3 2 2 1:4 | 2 2 2 2 -1:2 -1:2 | 2 1 0 -1 -2:4 | 1 1 1 2 3:2 2:2 | 1 3 2 2 1:4',
  bas: '1 5 8 5 1 5 7 5 | 1 5 7 5 1 5 8 5 | -2 2 5 2 -1 4 6 4 | -2 2 5 2 -2 2 4 2 | 1 5 8 5 1 5 7 5 | 1 5 7 5 1 5 8 5',
};
const clair = (mode) => ({ pulse: 0.27, parts: [{ instrument: 'harpe', notes: modeTune(mode, 72, CLAIR.air), vel: 0.85 }, { instrument: 'harpe', notes: modeTune(mode, 48, CLAIR.bas), vel: 0.42 }] });
/** Petits airs inventés : deux moitiés, chacune avec son accompagnement. */
const COLOR_AIRS = [
  [['1 2 3 4 5:2 3:2 | 4 3 2 1 5:4', '1 5 3 5 1 5 3 5 | 4 8 6 8 5 9 7 9'], ['6 5 4 3 4:2 2:2 | 3 2 1 0 1:4', '4 8 6 8 2 6 4 6 | 1 5 5 7 1 5 1:2']],
  [['5 3 1 3 5:2 8:2 | 6 5 4 3 2:4', '1 5 3 5 1 5 3 5 | 4 8 6 8 5 9 7 9'], ['4 2 0 2 4:2 3:2 | 5 4 3 2 1:4', '5 9 7 9 5 9 1 5 | 1 5 5 7 1 5 1:2']],
  [['3:2 2 1 5:2 3:2 | 4:2 3 2 3:4', '1 5 3 5 1 5 3 5 | 5 9 7 9 1 5 3 5'], ['3:2 4 5 6:2 4:2 | 3 1 2 0 1:4', '1 5 3 5 4 8 6 8 | 1 5 5 7 1 5 1:2']],
  [['1 3 5 3 4 2 5:2 | 3 1 3 5 8:4', '1 5 3 5 5 9 7 9 | 1 5 3 5 1 5 3 5'], ['8 5 6 4 5 3 4 2 | 3:2 2:2 1:4', '1 5 4 8 1 5 5 9 | 1 5 5 7 1 5 1:2']],
];
/** Joue un air d'une seule couleur, ou de deux : chaque moitié a la sienne. */
function colored(air, colors, { tonic = 60, instrument = 'harpe', pulse = 0.23 } = {}) {
  const line = (part) => join(...air.map((h, i) => modeTune(colors[i] === 'majeur' ? 'do' : 'balMineur', part ? tonic - 12 : tonic + 12, h[part])));
  return { pulse, parts: [{ instrument, notes: line(0), vel: 0.85 }, { instrument: 'harpe', notes: line(1), vel: 0.45 }] };
}
const COLOR_WAYS = { majeur: ['majeur', 'majeur'], mineur: ['mineur', 'mineur'], tombe: ['majeur', 'mineur'], leve: ['mineur', 'majeur'] };
const spread = (chord) => join(...[0, 1, 2].map((i) => Object.assign([{ midi: chord[i], at: 0, len: 2 }], { beats: 2 })), Object.assign(chord.map((midi) => ({ midi, at: 0, len: 6 })), { beats: 6 }));

// 2. La gamme chromatique : douze petits pas.
const CHROMA = tune('C5 C#5 D5 D#5 E5 F5 F#5 G5 G#5 A5 A#5 B5 C6:4');
const STUMBLE = tune('A4:2 E4 E4 A4:2 E4:2 | F4 F#4 G4 G#4 A4:2 -:2 | C5 B4 A#4 A4 G#4 G4 F#4 F4 | E4:2 G#4:2 A4:2 -:2 | C5:2 A4 A4 C5:2 A4:2 | E5 D#5 D5 C#5 C5 B4 A#4 A4 | G#4 A4 A#4 B4 C5 C#5 D5 D#5 | E5:2 E4:2 A4:4');
const STUMBLE_BASS = tune('A2:2 E3:2 A2:2 E3:2 | D3:2 D3:2 A2:2 -:2 | F2:2 F2:2 F2:2 D3:2 | E3:2 E2:2 A2:2 -:2 | A2:2 E3:2 A2:2 E3:2 | A2:2 A2:2 F3:2 F3:2 | E3:2 E3:2 E3:2 E3:2 | E3:2 E2:2 A2:4');
// Saint-Saëns, Danse macabre, op. 40 (1874) : la valse du violon, qui descend Sol, Fa, Mi, Mi♭, Ré. Ici arrangée pour les os.
const MACABRE = tune('- - D4 | G4:2 G4 | F4:2 F4 | E4:2 E4 | Eb4:2 Eb4 | D4 E4 G4 | F#4 E4 D4 | E4:2 E4 | F#4:2 D4 | G4:4');
const MACABRE_BASS = tune('-:3 | G2:3 | F2:3 | E2:3 | Eb2:3 | D2:3 | D3:3 | A2:3 | D3:3 | G2:4');
const MACABRE_POM = join(rest(3), ...[[55, 58, 62], [55, 58, 62], [55, 58, 62], [55, 58, 63], [55, 58, 62], [54, 57, 62], [55, 57, 61], [54, 57, 60]].map((c) => chords([[[], 1], [c, 1], [c, 1]], 0.6)), chords([[[55, 58, 62], 4]], 0.5));

// 3. La basse obstinée : le même motif, toujours, sous une mélodie qui change.
const GROUND = {
  descend: { bass: tune('A2:4 G2:4 F2:4 E2:4'), airs: [tune('C5:4 B4:4 A4:4 G#4:4'), tune('C5:2 E5:2 D5:2 B4:2 C5:2 A4:2 B4:2 G#4:2'), tune('A4 C5 E5 C5 B4 D5 G5 D5 A4 C5 F5 C5 B4 E5 G#5 E5')] },
  monte: { bass: tune('A2:4 C3:4 D3:4 E3:4'), airs: [tune('E5:4 E5:4 F5:4 E5:4'), tune('A4:2 C5:2 G4:2 C5:2 A4:2 D5:2 B4:2 G#4:2'), tune('C5 B4 A4 C5 E5:2 G5:2 F5 E5 D5 F5 E5:2 B4:2')] },
  saute: { bass: tune('A2:4 A3:4 E2:4 E3:4'), airs: [tune('C5:4 E5:4 D5:4 B4:4'), tune('E5:2 C5:2 E5:2 A5:2 G#5:2 E5:2 D5:2 B4:2'), tune('A4 B4 C5 D5 E5:2 C5:2 B4 C5 D5 B4 E5:2 G#4:2')] },
};
const lowAndMid = (bass) => [{ instrument: 'orgue', notes: bass, vel: 0.6 }, { instrument: 'orgue', notes: up(bass), vel: 0.8 }];
/** Trois tours de basse (ways : ce qu'elle fait à chaque tour), une mélodie différente à chaque fois, et on se pose. */
function passacaille(ways, order = [0, 1, 2], { pulse = 0.25, end = [45, 57, 60, 64, 69] } = {}) {
  const bass = join(...ways.map((w) => GROUND[w].bass));
  const air = join(...ways.map((w, i) => GROUND[w].airs[order[i]]));
  return { pulse, parts: [...lowAndMid(bass), { instrument: 'orgue', notes: air, vel: 0.62 }, { instrument: 'orgue', notes: join(rest(bass.beats), chords([[end, 6]])), vel: 0.5 }] };
}
const GROUND_WAYS = { descend: ['descend', 'descend', 'descend'], monte: ['monte', 'monte', 'monte'], saute: ['saute', 'saute', 'saute'], change: null };
const DIES = tune('F3:2 E3:2 F3:2 D3:2'); // les quatre premières notes du « Dies irae » grégorien
const DIES_SCORE = {
  pulse: 0.3,
  parts: [
    { instrument: 'orgue', notes: loop(DIES, 40), vel: 0.85 },
    { instrument: 'glas', notes: tune('D4:8 -:8 D4:8 -:8 D4:8'), vel: 0.35 },
    { instrument: 'spectre', notes: join(rest(8), tune('A4:2 G4:2 A4:2 F4:2 | D5:2 C#5:2 D5:2 A4:2 | C5:2 C#5:2 D5:2 F5:2 | D5:2 C#5:2 D5:4')), vel: 0.6 },
  ],
};

// 4. Le suspense : très grave, trémolo, ça accélère, et le silence.
const STEPS_FASTER = swell(tune('E2:4 F2:4 E2:3 F2:3 F#2:2 G2:2 G#2:1.5 A2:1.5 A#2 B2 C3:0.75 C#3:0.75 D3:0.5 D#3:0.5 E3:0.5 F3:0.5 E2:4'), 0.4, 1);
const NAVET_WALK = {
  pulse: 0.25,
  parts: [
    { instrument: 'balPizz', notes: join(tune('E2:4 F2:4 E2:4 F2:4 | E2:2 F2:2 E2:2 F2:2 | E2 F2 F#2 G2'), rest(7), tune('C3:2 G2:2 C3:2 G2:2 C3:4')), vel: 0.95 },
    { instrument: 'balTremolo', notes: join(rest(8), swell(tune('B4:8 C5:4 B4:4 C5:2 C#5:2'), 0.3, 1), rest(19)), vel: 0.6 },
    { instrument: 'spectre', notes: join(rest(24), tune('E4~B4:4'), rest(19)), vel: 0.5 },
    { instrument: 'os', notes: join(rest(35), tune('E5 G5 E5 G5 C6 - B5 C6:0.7 -:4')), vel: 0.8 },
  ],
};

// 5. La dissonance qui se pose : chaque soupir commence par une note qui frotte, et finit au repos.
const SIGHS = {
  pulse: 0.27,
  parts: [
    { instrument: 'spectre', notes: tune('A4:4 G#4:4 | C5:4 B4:4 | F5:4 E5:4 | D5:4 C5:4 | B4:5 A4:7'), vel: 0.75 },
    { instrument: 'orgue', notes: chords([[[52, 59], 8], [[43, 55, 62], 8], [[48, 55], 8], [[45, 52], 8], [[52, 56, 59], 5], [[45, 52, 57, 61], 7]]), vel: 0.42 },
  ],
};
const GRINDS = chords([[[53, 65, 71], 6], [[53, 65, 71], 6]], 0.85);
const RESTS = chords([[[55, 65, 71], 6], [[48, 60, 64, 72], 8]]);

// 6. La valse : UN, deux, trois. Une pulsation = une croche, six par mesure ; chaque phrase connaît ses accords et sa voix.
const LA = 69;
const HARMONY = {
  Am: [45, [57, 60, 64]], Dm: [50, [57, 62, 65]], E7: [40, [56, 59, 62]], F: [41, [57, 60, 65]], C: [48, [55, 60, 64]], G: [43, [55, 59, 62]],
};
const phrase = (melody, harmony, voice) => Object.assign(tune(melody), { chords: harmony.split(' '), voice: tune(voice) });
const WALTZ = {
  lustre: phrase('A4:2 C5:2 E5:2 | F5:3 E5 D5:2 | C5:2 B4:2 G#4:2 | A4:6', 'Am Dm E7 Am', 'C5:6 A4:6 B4:6 C5:6'),
  cape: phrase('E5:4 D#5 E5 | C5:4 A4:2 | B4:2 D5:2 G#4:2 | A4:6', 'Am F E7 Am', 'A4:6 F4:6 G#4:6 A4:6'),
  ronde: phrase('A5:2 G#5:2 A5:2 | E5:4 C5:2 | D5:2 B4:2 G#4:2 | A4:6', 'Am Am E7 Am', 'E5:6 C5:6 B4:6 C5:6'),
  frisson: phrase('E5:2 D#5:2 E5:2 | D5:2 C#5:2 D5:2 | C5:2 B4:2 A#4:2 | B4:6', 'Am Dm F E7', 'A4:6 F4:6 A4:6 G#4:6'),
  brume: phrase('C5:2 D5:2 E5:2 | F5:4 E5:2 | D5:2 F5:2 A5:2 | G#5:6', 'Am Dm Dm E7', 'A4:6 A4:6 F4:6 B4:6'),
  lune: phrase('G5:2 E5:2 C5:2 | D5:4 E5:2 | F5:2 D5:2 B4:2 | C5:6', 'C G G C', 'E5:6 B4:6 D5:6 E5:6'),
};
const oomPah = (names) => ({
  bass: join(...names.map((n) => Object.assign([{ midi: HARMONY[n][0], at: 0, len: 2 }], { beats: 6 }))),
  pah: join(...names.map((n) => chords([[[], 2], [HARMONY[n][1], 2], [HARMONY[n][1], 2]], 0.55))),
});
const oneTwoThree = (() => {
  const { bass, pah } = oomPah(['Am', 'Dm', 'E7', 'Am', 'Am', 'Dm', 'E7', 'Am']);
  return { pulse: 0.19, parts: [{ instrument: 'balPizz', notes: bass, vel: 1 }, { instrument: 'orgue', notes: pah, vel: 0.36 }, { instrument: 'os', notes: loop(tune('-:2 E5:2 E5:2'), 48), vel: 0.35 }] };
})();
const COLORS = { flamme: '#d99022', os: '#8f86b8', orgue: '#c9617a', suspense: '#5f9a55', porte: '#6f7fd0', bal: '#8a63c9' };
const BALL_LAYERS = [['contrebasse', 'Contrebasse', '#c9763a'], ['orgue', 'Orgue', '#c9617a'], ['os', 'Os', '#8f86b8'], ['spectre', 'Fantôme', '#6f7fd0'], ['glas', 'Cloche', '#d99022']];
const COMPOSE = {
  type: 'compose', slots: 3, shape: [0, 1, 0, 2, 0], pulse: 0.18, tonic: LA, preview: 'os',
  start: 'Choisis d’abord le refrain : il reviendra trois fois !',
  slotNames: [['Refrain', 'il revient'], ['Couplet 1', 'on frissonne'], ['Couplet 2', 'on rêve']],
  ask: 'Choisis un refrain, puis deux couplets. Le refrain revient tout seul, comme des danseurs qui tournent !',
  hint: 'L’horloge hésite… Le refrain doit finir par une carte 🏠, sur La. Touche la case Refrain pour la vider, et choisis-en une autre.',
  praise: 'DONG ! Minuit sonne ! Tu as entendu le tout dernier accord ? Il est en majeur, pour rassurer tout le monde.',
  cookLabel: '🕛 Faire sonner minuit', doneLabel: 'C’est ma valse ! ✨',
  layers: BALL_LAYERS.map(([id, name, color]) => ({ id, name, color })),
  cards: [
    { id: 'lustre', name: 'Lustre', color: '#f0b429', home: true, notes: WALTZ.lustre },
    { id: 'cape', name: 'Cape', color: '#e8628a', home: true, notes: WALTZ.cape },
    { id: 'ronde', name: 'Ronde', color: '#4fb39a', home: true, notes: WALTZ.ronde },
    { id: 'frisson', name: 'Frisson', color: '#7d86d8', notes: WALTZ.frisson },
    { id: 'brume', name: 'Brume', color: '#a48fe0', notes: WALTZ.brume },
    { id: 'lune', name: 'Lune', color: '#5cbdf0', notes: WALTZ.lune },
  ],
  // Le bal grandit à chaque tour, et finit par une « tierce picarde » : un accord majeur au bout d'une danse en mineur.
  arrange(phrases, layers) {
    const force = [0.62, 0.72, 0.8, 0.86, 1];
    const grow = (make) => join(...phrases.map((p, i) => { const part = make(p, i); return part.length ? swell(part, force[i] ?? 1, force[i] ?? 1) : part; }));
    const has = (id) => layers.has(id);
    const low = grow((p) => oomPah(p.chords).bass);
    const last = phrases.length - 1;
    const parts = [];
    const add = (instrument, notes, vel) => parts.push({ instrument, notes, vel });
    if (has('contrebasse')) add('balPizz', join(low, tune('A2:6 A2:6')), 1);
    if (has('orgue')) add('orgue', join(grow((p) => oomPah(p.chords).pah), chords([[[57, 61, 64], 12]])), 0.4);
    if (has('spectre')) add('spectre', join(grow((p, i) => (i === last && last ? up(p.voice, 12) : p.voice)), tune('C5~C#5:12')), has('os') ? 0.42 : 0.5);
    if (has('os')) add('os', join(grow((p) => p), tune('A4 C#5 E5 A5 C#6 E6 A6:6')), 0.95);
    else add('harpe', join(grow((p) => p), tune('A4 C#5 E5 A5:9')), 0.8);
    if (has('glas')) add('glas', join(...phrases.map((p, i) => (i % 2 ? rest(p.beats) : Object.assign([{ midi: 57, at: 0, len: 12 }], { beats: p.beats }))), tune('A3:12')), 0.5);
    return { pulse: 0.18, parts };
  },
};
const FULL_BALL = COMPOSE.arrange([WALTZ.lustre, WALTZ.frisson, WALTZ.lustre, WALTZ.lune, WALTZ.lustre], new Set(BALL_LAYERS.map(([id]) => id)));
const solo = (p) => {
  const { bass, pah } = oomPah(p.chords);
  return { pulse: 0.19, parts: [{ instrument: 'os', notes: p, vel: 0.95 }, { instrument: 'balPizz', notes: bass, vel: 0.9 }, { instrument: 'orgue', notes: pah, vel: 0.32 }] };
};

export default {
  id: 'squelettes',
  title: 'Le bal des squelettes',
  subtitle: 'Un vieux donjon, des habitants timides et une valse qui donne des frissons',
  color: '#7a63b8',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M24 4C12 4 5 12 5 22Q5 30 11 33V39Q24 47 37 39V33Q43 30 43 22C43 12 36 4 24 4ZM16 16.500A5.500 6.500 0 1 0 16.010 16.500ZM32 16.500A5.500 6.500 0 1 0 32.010 16.500ZM24 28L20.500 33H27.500Z"/></svg>',
  intro: 'Sous le vieux donjon, le Grand Bal commence à minuit. Mais cette nuit, l’horloge boude : elle s’est arrêtée à minuit moins une ! Elle attend la musique du bal, celle qui fait frissonner… et qui rassure juste après. Les habitants l’ont oubliée. {ami} et toi, vous descendez les aider !',
  outro: 'DONG ! Minuit a sonné, et tout le donjon danse ! On a frissonné, puis on s’est rassuré : c’est ça, le secret du bal. Tu peux rejouer chaque étape, et composer une nouvelle valse quand tu veux.',
  // Une petite valse de minuit, tout bas, jouée sur des os.
  music: {
    level: 0.8, mode: 'balMineur', tonic: 69, bar: 6, pulse: 0.42, leads: [['os', 0.4], ['balPizz', 0.4], ['spectre', 0.14]], kinds: ['berce', 'seul', 'duo', 'calme'],
    pad: { kind: 'orgue', chords: [[1, 5], [4, 8], [5, 7], [1, 5]], octave: -24, vel: 0.7 },
    ostinato: [{ instrument: 'contrebasse', vel: 0.13, octave: -24, cell: '1:3 5:3' }, { instrument: 'balPizz', vel: 0.11, octave: -12, cell: '- 3 5 - 3 5' }],
    cells: ['1 3 5 8:3 | 7 6 5 4:3', '5:2 6 5:3 | 4 3 2 3:3', '3 2 1 0:3 | 1:6', '8:2 7 8 5:2 | 6 5 4 3:3', '5 4 3 2:3 | 2 0 1:4', '1 3 5 4:3 | 3 2 3 1:3', '3:2 4 5:3 | 6:2 4 5:3', '8 7 8 6:3 | 5 4 5 3:3', '5:3 3:3 | 2 3 0 1:3'],
    steps: {
      crypte: { mode: 'balNaturel', pulse: 0.5, rest: [8, 15], leads: [['os', 0.4, -12], ['spectre', 0.14]], kinds: ['echo', 'calme', 'seul'], pad: { kind: 'voix', chords: [[1, 5], [6, 8]], octave: -24, vel: 0.7 }, cells: ['1 3 5 4:3 | 3:6', '5:2 6 5:3 | 4 3 2 1:3', '8:3 7:3 | 5:6', '3 2 1 0:3 | 1:6', '5 4 3 4 3 2 | 1:6', '1:2 2 3:3 | 5:6'] },
      orgue: { leads: [['orgue', 0.12], ['balPizz', 0.38]], kinds: ['berce', 'canon', 'calme'], ostinato: [{ instrument: 'contrebasse', vel: 0.15, octave: -24, cell: '8:3 7:3 6:3 5:3 | 4:3 3:3 2:3 5:3' }], pad: null },
      potager: { leads: [['balPizz', 0.42], ['os', 0.4]], kinds: ['duo', 'trois', 'calme', 'seul'], rest: [8, 16] },
      porte: { pulse: 0.5, leads: [['spectre', 0.14], ['os', 0.4]], kinds: ['calme', 'echo', 'seul'], pad: { kind: 'orgue', chords: [[5, 8], [5, 7], [1, 3], [1, 5]], octave: -24, vel: 0.7 } },
      bal: { pulse: 0.36, kinds: ['berce', 'berce', 'duo', 'canon'] },
    },
  },
  bag: 'Dans le coffre du bal',
  replayLabel: '🎶 Écouter ma valse',
  reward: { accessory: 'hautdeforme', name: 'Haut-de-forme de bal', text: 'Au Grand Bal, tout le monde met son plus beau chapeau, même les fantômes. Celui de {ami} brille dans le noir !' },

  // Le donjon en coupe. .map-before : lumières éteintes, horloge à minuit moins une ; .map-after : le bal bat son plein.
  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="680" height="340" fill="#5b5cab"/>
    ${moon(606, 50, 24)}${stars([[24, 30], [130, 24, 1.4], [226, 40], [268, 18, 1.4], [330, 52], [386, 22, 2], [452, 40, 1.4], [506, 20], [552, 74, 1.4], [654, 100], [300, 86, 1.4]])}
    ${smallBat(292, 56, 0.9)}${smallBat(520, 58, 0.7)}
    <path d="M0 112Q120 96 260 112T520 108T680 114V340H0Z" fill="#5f8a63"/><path d="M0 126Q160 114 320 126T680 124V340H0Z" fill="#8a6f86"/>
    <path d="M0 126Q160 114 320 126T680 124V136Q520 134 320 138T0 138Z" fill="#6f5670"/>
    <g fill="none" stroke="#a98ca2" stroke-width="3" stroke-linecap="round"><path d="M256 176q8 -10 16 0t-8 8M8 232q6 -8 12 0"/><path d="M668 214q-8 -4 -8 6t8 6"/></g>
    ${bone(24, 168, 14, 4, -24, '#e9dfc6')}${bone(446, 166, 14, 4, 30, '#e9dfc6')}${bone(296, 154, 12, 4, 12, '#e9dfc6')}
    <g stroke="#4a4066" stroke-width="2.500" stroke-linejoin="round"><path d="M44 126V50H104V126Z" fill="#9b90b8"/><path d="M38 52V38H50V46H62V38H86V46H98V38H110V52Z" fill="#b1a7cc"/><path d="M104 126V76H232V126Z" fill="#8d82ab"/><path d="M150 126V30H198V126Z" fill="#9b90b8"/><path d="M142 34L174 13L206 34Z" fill="#c9617a"/><path d="M204 76H236V66H226V72H218V66H208V72H204ZM104 76V66H114V72H122V66H132V72H150V76Z" fill="#b1a7cc"/></g>
    <path d="M60 62h12M80 84h14M52 100h12M112 90h14M210 96h14M158 104h12M178 92h12" stroke="#6f6490" stroke-width="2.500" stroke-linecap="round"/>
    <path d="M174 14V3" stroke="#4a4066" stroke-width="2.500"/><path d="M174 2L189 7L174 12Z" fill="#ffd84d"/>
    <g class="map-before">${clock(174, 52, 16, false)}</g>
    <g class="map-after">${glow(174, 52, 34, '#ffe9a3', 0.4)}${clock(174, 52, 16, true)}<g stroke="#ffe9a3" stroke-width="3.500" stroke-linecap="round" fill="none"><path d="M138 40Q132 52 138 64M128 34Q119 52 128 70M210 40Q216 52 210 64M220 34Q229 52 220 70"/></g></g>
    <path d="M66 74Q66 64 74 64T82 74V90H66ZM118 106Q118 98 125 98T132 106V120H118ZM206 106Q206 98 213 98T220 106V120H206ZM166 92Q166 82 174 82T182 92V106H166Z" fill="#4a4478"/>
    <path class="map-after" d="M66 74Q66 64 74 64T82 74V90H66ZM118 106Q118 98 125 98T132 106V120H118ZM206 106Q206 98 213 98T220 106V120H206ZM166 92Q166 82 174 82T182 92V106H166Z" fill="#ffe08a"/>

    <g stroke="#544873" stroke-width="5" stroke-linejoin="round"><path d="M44 126H122V208H44Z" fill="#b3a8cc"/><path d="M28 212H232V322H28Z" fill="#a99ec6"/><path d="M250 190H420V322H250Z" fill="#bfa9c9"/><path d="M490 136H664V202H490Z" fill="#aab0d6"/><path d="M438 218H664V322H438Z" fill="#c9a8d0"/><path d="M390 190V126H424V190Z" fill="#b3a8cc"/></g>
    <g fill="#8d82ab"><path d="M96 138H122V150H110V162H98V174H86V186H74V198H62V210H96Z"/></g><path d="M108 206H120V220H108Z" fill="#b3a8cc"/>
    <path d="M44 206H64V220H44Z" fill="#a99ec6"/>
    <path d="M28 306H232V322H28ZM250 306H420V322H250ZM490 190H664V202H490Z" fill="#7d7199"/>
    <path d="M226 262H258V306H226Z" fill="#a99ec6"/><path d="M228 262H256" stroke="#544873" stroke-width="5"/>
    <path d="M394 306V296H420V284H394ZM394 190H420V180H394ZM402 176H424V166H402ZM394 160H418V150H394ZM402 146H424V136H402Z" fill="#8d82ab" opacity=".8"/>
    <path d="M418 128H494V146H424V130Z" fill="#b3a8cc"/>
    ${arch(58, 262, 34, 40, '#7d7199', '#6b5f8c')}${skull(58, 258, 0.72)}
    ${[[52, 34], [64, 30], [76, 26], [88, 22], [100, 18]].map(([x, l]) => bone(x, 288, l - 8, 3.4, 90)).join('')}<path d="M44 278L108 283M44 300L108 294" stroke="#8a5a34" stroke-width="3" stroke-linecap="round"/>
    ${web(32, 216, 0.5)}${skull(212, 300, 0.6)}
    ${organ(302, 306, 0.6)}${web(416, 194, 0.5, -1)}
    ${pumpkin(300, 124, 0.62)}${turnip(334, 124, 0.55)}${turnip(356, 122, 0.5)}${turnip(378, 122, 0.55)}${pumpkin(478, 122, 0.5, false)}
    <path d="M500 122V104M516 121V103M532 121V103M494 110H540" stroke="#c9a06a" stroke-width="4" stroke-linecap="round"/>
    <g><path d="M618 190V164Q618 146 634 146T650 164V190Z" fill="#a8703f" stroke="#6d4322" stroke-width="3"/><path d="M634 146V190" stroke="#6d4322" stroke-width="2"/><circle cx="627" cy="168" r="2.500" fill="#ffd84d"/><circle cx="641" cy="168" r="2.500" fill="#ffd84d"/><path d="M628 178Q634 182 640 178" fill="none" stroke="#6d4322" stroke-width="2" stroke-linecap="round"/></g>
    <path d="M618 198H652V224H618Z" fill="#aab0d6"/><path d="M438 304L664 304V322H438Z" fill="#8a63a8"/><path d="M438 304H470V322H438ZM502 304H534V322H502ZM566 304H598V322H566ZM630 304H662V322H630Z" fill="#b58ccc"/>
    <path d="M441 221H470Q466 250 441 268ZM661 221H650Q654 250 661 262Z" fill="#c9617a"/>
    <g class="map-before"><path d="M560 221V262M528 240Q560 268 592 240" fill="none" stroke="#a48fb8" stroke-width="3.500" stroke-linecap="round"/><path d="M525 240V230H531V240ZM557 240V230H563V240ZM589 240V230H595V240Z" fill="#efe6f5"/></g>
    <g class="map-after">${chandelier(560, 226, 0.62)}${boneDancer(556, 306, 0.72)}${ghostDancer(586, 304, 0.8)}${boneDancer(618, 306, 0.72, -1)}${ghostDancer(644, 304, 0.64, '#ffe3ee')}${glow(58, 250, 20, '#ffd98a', 0.4)}${glow(302, 250, 46, '#ffe08a', 0.22)}${glow(300, 116, 22, '#ffd98a', 0.4)}<g fill="none" stroke="#fff3c4" stroke-width="2"><path d="M232 74Q300 112 392 84"/></g>${[[250, 82, '#ff8fab'], [276, 91, '#ffd166'], [304, 95.5, '#8ce99a'], [332, 95, '#74c0fc'], [360, 91.5, '#b197fc'], [384, 86, '#ff8fab']].map(([x, y, c]) => `<path d="M${x - 6} ${y}H${x + 6}L${x} ${y + 12}Z" fill="${c}"/>`).join('')}</g>
    <rect class="map-before" width="680" height="340" fill="#9d98dc" style="mix-blend-mode:multiply"/>
    <g class="map-before">${[[210, 236], [410, 214], [650, 276], [596, 284], [470, 154]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#ffe9a3"/><circle cx="${x + 9}" cy="${y}" r="3" fill="#ffe9a3"/><circle cx="${x + 0.6}" cy="${y}" r="1.300" fill="#3b3355"/><circle cx="${x + 9.6}" cy="${y}" r="1.300" fill="#3b3355"/>`).join('')}${candle(64, 150, 0.4)}</g>
    <g fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"><path d="M84 166Q58 196 74 230Q96 262 136 270"/><path d="M190 274Q236 296 332 278"/><path d="M386 256Q412 226 408 146"/><path d="M462 116Q500 116 520 144"/><path d="M582 176Q640 190 638 232Q628 286 522 284"/></g></svg>`,

  steps: [
    {
      id: 'escalier', name: 'L’escalier qui craque', learn: 'majeur et mineur', pos: [12.4, 40], ambience: 'balEscalier', color: COLORS.flamme,
      scene: room('#7c70a4', '#5d5282', `${arch(340, 104, 74, 92, '#3f4590')}${moon(352, 52, 17)}${stars([[318, 44, 1.6], [326, 74, 1.3], [366, 86, 1.6]])}<path d="M340 14V104M303 66H377" stroke="#7a6d9c" stroke-width="5"/><g fill="#a094c4" stroke="#6a5e92" stroke-width="2.500" stroke-linejoin="round"><path d="M680 70H604V96H556V122H508V148H460V174H412V200H364V224H680Z"/></g><path d="M604 70V96H556M556 96V122H508M508 122V148H460M460 148V174H412M412 174V200H364" fill="none" stroke="#cfc6e8" stroke-width="4" opacity=".6"/>${candle(434, 176, 0.8)}${candle(644, 72, 0.9, true)}${candle(272, 208, 0.95, true)}${candle(60, 128, 0.9)}${candle(258, 104, 0.8)}<path d="M40 130H80M240 106H276" stroke="#5d5282" stroke-width="7" stroke-linecap="round"/>${web(0, 0, 1.3)}${web(680, 0, 0.9, -1)}<path d="M300 226Q340 214 380 226" fill="none" stroke="#c9617a" stroke-width="10" opacity=".7" stroke-linecap="round"/>`),
      who: { creature: meche, role: 'la bougie qui a peur du noir' },
      story: [
        'Qui est là ? Oh, de la visite ! Moi, c’est Mèche. Je suis une bougie… et j’ai peur du noir. Je sais, c’est très gênant.',
        'Ma flamme écoute la musique. Un air clair ? Elle devient dorée. Un air sombre ? Elle devient toute bleue !',
        'Pour le bal, il nous faut les deux couleurs. Tu m’aides à les reconnaître ? Et… tu restes près de moi, d’accord ?',
      ],
      discover: {
        title: 'Majeur et mineur',
        text: 'Prends un air en Do, et baisse trois notes d’un tout petit pas : Mi, La et Si deviennent Mi♭, La♭ et Si♭. C’est le même air, mais il a changé de couleur ! En majeur, il sonne plutôt clair. En mineur, plutôt sombre et mystérieux.',
        demos: [
          { label: '« Au clair de la lune », en majeur', score: clair(MAJOR) },
          { label: 'Le même air, en mineur', score: clair(MINOR) },
          { label: 'Un accord majeur, un accord mineur', score: { pulse: 0.22, parts: [{ instrument: 'harpe', notes: join(spread([60, 64, 67]), spread([60, 63, 67])), vel: 0.9 }] } },
        ],
        pads: { instrument: 'harpe', midis: [60, 63, 64, 67, 72], flats: true, text: 'Joue Do, Mi, Sol : c’est l’accord majeur. Maintenant, remplace Mi par Mi♭… et la flamme devient bleue !' },
        truth: 'En 1860, l’inventeur Édouard-Léon Scott de Martinville a dessiné le son d’« Au clair de la lune » sur un papier noirci à la fumée. En 2008, des chercheurs ont réussi à faire chanter ce dessin : c’est l’un des plus vieux enregistrements du monde !',
        legend: 'Autrefois, on racontait que la flamme d’une bougie devenait bleue quand un fantôme passait tout près.',
      },
      challenge: {
        type: 'quiz', skill: 'chords', icon: ICON.flamme, goal: 4,
        ask: 'De quelle couleur est la flamme ?',
        hint: 'Chante la fin dans ta tête : est-ce qu’elle sonne claire comme le matin, ou sombre comme la nuit ?',
        choices: (level) => [
          { id: 'majeur', label: 'Dorée', sub: 'en majeur', color: '#f0a92a' },
          { id: 'mineur', label: 'Bleue', sub: 'en mineur', color: '#5b9be0' },
          ...(level > 1 ? [
            { id: 'tombe', label: 'Dorée, puis bleue', sub: 'majeur, puis mineur', color: '#8a7fd6' },
            { id: 'leve', label: 'Bleue, puis dorée', sub: 'mineur, puis majeur', color: '#4fb39a' },
          ] : []),
        ],
        compare: () => [
          { label: '☀️ Exemple majeur', score: colored(COLOR_AIRS[0], COLOR_WAYS.majeur) },
          { label: '🌙 Exemple mineur', score: colored(COLOR_AIRS[0], COLOR_WAYS.mineur) },
        ],
        question(level) {
          const answer = oneOf(['majeur', 'mineur', 'tombe', 'leve'].slice(0, level > 1 ? 4 : 2));
          const opts = level ? { tonic: oneOf([60, 62, 57, 55]), instrument: oneOf(['harpe', 'orgue', 'os']) } : {};
          return { answer, score: colored(oneOf(level ? COLOR_AIRS : COLOR_AIRS.slice(0, 3)), COLOR_WAYS[answer], opts) };
        },
      },
      win: 'Dorée, bleue, dorée, bleue… Merci ! Je n’ai presque plus peur du noir. Presque.',
      souvenir: { id: 'flamme', listen: 1, name: 'La flamme aux deux couleurs', icon: ICON.flamme, text: 'Dorée en majeur, bleue en mineur, et jamais éteinte.' },
    },
    {
      id: 'crypte', name: 'La crypte aux mille os', learn: 'la gamme chromatique', pos: [24.4, 79], ambience: 'balCrypte', color: COLORS.os,
      scene: room('#6f7ba6', '#525c86', `${[[214, 0.95], [298, 1], [382, 1], [466, 0.95]].map(([x, s]) => arch(x, 92, 62, 72, '#4a527c', '#8c97c0') + skull(x, 82, 1.15 * s)).join('')}<path d="M176 95H504" stroke="#8c97c0" stroke-width="8" stroke-linecap="round"/>${web(0, 0, 1.2)}${web(680, 0, 1.2, -1)}<path d="M268 220L286 150M412 220L394 150" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/><path d="M270 152L410 162M270 206L410 190" stroke="#b57a46" stroke-width="7" stroke-linecap="round"/>${Array.from({ length: 8 }, (_, i) => bone(279 + i * 17.4, 178, 60 - i * 4.8, 5.6, 90)).join('')}${candle(62, 132, 1)}${candle(618, 132, 1)}<path d="M40 134H84M596 134H640" stroke="#4a527c" stroke-width="8" stroke-linecap="round"/>${bone(66, 222, 26, 7, 18)}${bone(622, 224, 24, 7, -22)}`),
      who: { creature: rotule, role: 'le squelette danseur' },
      story: [
        'Clic, clac ! Bonsoir, bonsoir ! Je suis Rotule, danseur étoile. Attention où tu marches : je cherche mon tibia depuis mardi.',
        'Quand je danse, je m’éparpille ! Alors je range mes os du plus long au plus court… et regarde : ça fait un xylophone !',
        'Le plus long est grave, le plus court est aigu. Et d’un os à son voisin, il n’y a qu’un tout petit pas. Tu joues avec moi ?',
      ],
      discover: {
        title: 'La gamme chromatique',
        text: 'La gamme de Do mélange des grands pas et des petits pas. La gamme chromatique, elle, ne fait que les plus petits : des demi-tons. Elle passe par toutes les notes, sans en oublier une seule. On dirait quelqu’un qui avance sur la pointe des pieds…',
        demos: [
          { label: 'La gamme de Do', score: { pulse: 0.3, parts: [{ instrument: 'os', notes: tune('C5 D5 E5 F5 G5 A5 B5 C6:3') }] } },
          { label: 'La gamme chromatique', score: { pulse: 0.22, parts: [{ instrument: 'os', notes: CHROMA }] } },
          { label: 'Rotule s’éparpille', score: { pulse: 0.17, parts: [{ instrument: 'os', notes: up(STUMBLE), vel: 0.9 }, { instrument: 'balPizz', notes: STUMBLE_BASS, vel: 0.9 }] } },
          { label: 'La « Danse macabre » de Saint-Saëns', score: { pulse: 0.32, parts: [{ instrument: 'os', notes: up(MACABRE), vel: 1 }, { instrument: 'spectre', notes: MACABRE, vel: 0.4 }, { instrument: 'balPizz', notes: MACABRE_BASS, vel: 0.85 }, { instrument: 'harpe', notes: MACABRE_POM, vel: 0.4 }] } },
        ],
        pads: { instrument: 'os', midis: [60, 61, 62, 63, 64, 65, 66, 67], text: 'Huit os bien rangés, et pas un trou entre eux. Monte et descends tout doucement : tu marches dans l’escalier du donjon !' },
        truth: 'En 1874, Camille Saint-Saëns a écrit la « Danse macabre ». Pour faire claquer les os des squelettes, il a choisi le xylophone, un instrument de village qu’on n’entendait presque jamais dans un grand orchestre. Écoute : son air descend par petits pas !',
        legend: 'On raconte qu’une nuit par an, à minuit, un violon réveille les squelettes. Ils dansent tous ensemble jusqu’au chant du coq. Et hop, au lit !',
      },
      challenge: {
        type: 'echo', skill: 'listening', instrument: 'os',
        start: 'Écoute bien Rotule, puis tape sur les mêmes os !',
        hint: 'Presque ! Est-ce que ça monte ou ça descend ? D’un petit pas, ou de deux ?',
        pads: [[60, 61, 62], [60, 61, 62, 63, 64], [60, 61, 62, 63, 64, 65, 66, 67]],
        lengths: [[2, 2, 3], [3, 3, 4, 4], [4, 4, 5, 5]],
      },
      win: 'Clac, clac, clac, bravo ! Et devine quoi : j’ai retrouvé mon tibia. Il était… au bout de mon genou.',
      souvenir: { id: 'os', listen: 2, name: 'Le xylophone d’os', icon: ICON.os, text: 'Du plus long au plus court, il connaît toutes les notes.' },
    },
    {
      id: 'orgue', name: 'La tribune de l’orgue', learn: 'la basse obstinée', pos: [53, 79], ambience: 'balTribune', color: COLORS.orgue,
      scene: room('#8a6488', '#694a6c', `${glow(340, 96, 120, '#ffd9a0', 0.16)}${organ(340, 204, 1.18)}${web(0, 0, 1.5)}${web(680, 0, 1.5, -1)}${web(0, 180, 0.7, 1, -1)}<path d="M180 0V60M500 0V44" stroke="#fff" stroke-width="1.600" opacity=".5"/>${at(180, 66, 0.5, '<circle r="11" fill="#6b2f49"/><path d="M-9 -4L-20 -10M-9 4L-20 9M9 -4L20 -10M9 4L20 9" stroke="#6b2f49" stroke-width="3"/><circle cx="-3" cy="2" r="2.500" fill="#fff"/><circle cx="4" cy="2" r="2.500" fill="#fff"/>')}${candle(214, 182, 0.9)}${candle(466, 182, 0.9)}<path d="M0 0H680V10H0Z" fill="#5a3d5c"/><path d="M0 10Q60 52 120 10M560 10Q620 52 680 10" fill="#c9617a"/>`),
      who: { creature: octavie, role: 'l’araignée organiste' },
      story: [
        'Chut, je m’accorde… Voilà ! Huit pattes, huit touches : je n’en laisse aucune se reposer. Je suis Octavie, et je tisse des airs comme des toiles.',
        'Ma mélodie change tout le temps. Mais tout en bas, la basse répète toujours, toujours, toujours la même chose. Une vraie tête de mule !',
        'C’est elle qui donne le frisson : elle avance, elle avance, et rien ne l’arrête. Tu l’entends, sous la mélodie ?',
      ],
      discover: {
        title: 'La basse obstinée',
        text: 'La basse est la voix la plus grave. « Obstinée » veut dire têtue : elle rejoue toujours le même petit motif, pendant que la mélodie, au-dessus, invente sans arrêt. En italien, on dit « ostinato ».',
        demos: [
          { label: 'La basse toute seule', score: { pulse: 0.25, parts: lowAndMid(loop(GROUND.descend.bass, 32)) } },
          { label: 'Avec la mélodie d’Octavie', score: passacaille(['descend', 'descend', 'descend'], [0, 1, 2], { end: [45, 57, 61, 64, 69] }) },
          { label: 'Le « Dies irae » en basse obstinée', score: DIES_SCORE },
        ],
        pads: { instrument: 'orgue', midis: [57, 59, 60, 62, 64, 65, 68, 69], text: 'Huit tuyaux : c’est la gamme de minuit ! Joue La, Fa, Ré, Mi… puis recommence, encore et encore : voilà ta basse obstinée.' },
        truth: 'Dans le « Canon » de Pachelbel, qui a plus de 300 ans, la basse rejoue le même motif 28 fois, sans rien changer ! Et le chant de notre exemple, le « Dies irae », date du XIIIe siècle : beaucoup de compositeurs l’ont repris pour donner des frissons.',
        legend: 'Dans le sud de l’Italie, on racontait qu’après une piqûre d’araignée, il fallait danser très, très vite pour guérir. L’araignée n’y était pour rien, mais la danse est restée : c’est la tarentelle.',
      },
      challenge: {
        type: 'quiz', skill: 'intervals', icon: ICON.orgue, goal: 4,
        ask: 'Tout en bas, que fait la basse obstinée ?',
        hint: 'Oublie la mélodie : descends tout en bas, vers la voix la plus grave, et suis-la avec ton doigt.',
        choices: (level) => [
          { id: 'descend', label: 'Elle descend ↘', color: '#5b9be0' },
          { id: 'monte', label: 'Elle monte ↗', color: '#f0a92a' },
          ...(level > 0 ? [{ id: 'saute', label: 'Elle saute ⤴', sub: 'et retombe', color: '#4fb39a' }] : []),
          ...(level > 1 ? [{ id: 'change', label: 'Elle change', sub: 'pas têtue du tout !', color: '#c9617a' }] : []),
        ],
        compare: (level) => [['descend', '↘ Basse qui descend'], ['monte', '↗ Basse qui monte'], ['saute', '⤴ Basse qui saute']].slice(0, 2 + Math.min(level, 1))
          .map(([id, label]) => ({ label, score: { pulse: 0.22, parts: lowAndMid(GROUND[id].bass) } })),
        question(level) {
          const answer = oneOf(['descend', 'monte', 'saute', 'change'].slice(0, [2, 3, 4][level]));
          const ways = GROUND_WAYS[answer] || oneOf([['descend', 'monte', 'saute'], ['monte', 'saute', 'descend'], ['saute', 'descend', 'monte']]);
          return { answer, score: passacaille(ways, oneOf(level ? [[0, 1, 2], [1, 0, 2], [1, 2, 0], [2, 1, 0]] : [[0, 0, 1], [0, 1, 0]]), { pulse: [0.22, 0.21, 0.19][level] }) };
        },
      },
      win: 'Tu as l’oreille fine comme un fil de soie ! La basse te dit bravo… et bravo… et bravo… et bravo…',
      souvenir: { id: 'orgue', listen: 1, name: 'Le petit orgue', icon: ICON.orgue, text: 'Des tuyaux, du souffle, et une basse très, très têtue.' },
    },
    {
      id: 'potager', name: 'Le potager de minuit', learn: 'le suspense et le silence', pos: [64, 34], ambience: 'balPotager', color: COLORS.suspense,
      scene: `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="#54589f"/>${stars([[40, 34], [120, 60, 1.4], [196, 28], [256, 70, 1.4], [430, 30, 2], [486, 64, 1.4], [560, 30], [640, 58, 1.4]])}${moon(372, 56, 34)}<path d="M0 140Q120 96 250 134T470 122T680 134V240H0Z" fill="#4a6f78"/><g transform="translate(150 6)"><path d="M96 134V84H104V76H114V84H124V76H134V84H144V134Z" fill="#6a6398"/><path d="M144 134V104H186V134Z" fill="#5f598c"/><path d="M114 114V106Q114 100 120 100T126 106V114ZM160 124V118Q160 114 164 114T168 118V124Z" fill="#ffe08a"/></g><path d="M0 178Q170 150 350 176T680 168V240H0Z" fill="#6f9a64"/><path d="M200 196Q340 180 480 196L520 240H160Z" fill="#8a6650"/><path d="M212 206Q340 192 468 206M196 224Q340 210 484 224" fill="none" stroke="#6b4c3a" stroke-width="4" opacity=".7"/><g stroke="#c9a06a" stroke-width="7" stroke-linecap="round"><path d="M20 190V150M56 188V148M92 186V146M10 164H104M576 184V146M612 186V148M648 188V150M566 162H664"/></g>${turnip(270, 200, 0.95)}${turnip(318, 196, 0.95)}${turnip(366, 196, 0.95)}${turnip(412, 200, 0.95)}${pumpkin(300, 230, 1.05)}${pumpkin(376, 232, 0.8, false)}${pumpkin(536, 196, 1)}${pumpkin(142, 202, 0.9)}${smallBat(268, 40, 1.1)}${smallBat(452, 78, 0.9)}${glow(300, 214, 40, '#ffd98a', 0.18)}</svg>`,
      who: { creature: navet, role: 'le petit zombie jardinier' },
      story: [
        'Poum… poum… poum… N’aie pas peur, c’est seulement moi ! Je m’appelle Navet. Je jardine la nuit : mes courges attrapent des coups de soleil.',
        'Tu n’aurais pas vu mon gant ? Et mon arrosoir ? Et ma… euh… Zut. J’ai oublié ce que j’ai oublié.',
        'Il paraît que ma façon de marcher donne la chair de poule. Un pas… rien. Un pas… rien du tout. Tu veux connaître le truc ?',
      ],
      discover: {
        title: 'Les secrets du suspense',
        text: 'Pour faire frissonner, la musique a quatre secrets : des notes très graves ; un trémolo, la même note répétée si vite qu’elle tremble ; des pas qui accélèrent ; et le silence. C’est le plus fort de tous : on attend… et on imagine !',
        demos: [
          { label: 'Très grave', score: { pulse: 0.26, parts: [{ instrument: 'contrebasse', notes: tune('E2:6 F2:2 E2:6 -:2 | A2:3 G#2:3 F2:2 E2:8'), vel: 0.95 }] } },
          { label: 'Le trémolo', score: { pulse: 0.24, parts: [{ instrument: 'balTremolo', notes: swell(tune('A4:6 A#4:6 B4:4 C5:4 C#5:4 D5:4'), 0.25, 1), vel: 0.85 }, { instrument: 'contrebasse', notes: tune('E2:28'), vel: 0.6 }] } },
          { label: 'Ça accélère', score: { pulse: 0.23, parts: [{ instrument: 'balPizz', notes: STEPS_FASTER, vel: 1 }] } },
          { label: 'Tout ensemble… et le silence', score: NAVET_WALK },
        ],
        pads: { instrument: 'balPizz', midis: [40, 41, 44, 45, 52], text: 'Joue Mi, Fa, Mi, Fa… tout doucement, puis de plus en plus vite. Et là… stop ! Écoute le silence.' },
        truth: 'Le trémolo a 400 ans ! En 1624, à Venise, Claudio Monteverdi a demandé aux cordes de répéter la même note à toute vitesse, pour montrer une grande agitation. C’est l’un des tout premiers que l’on connaisse.',
        legend: 'En Irlande, on raconte que Jack, un sacré farceur, se promène la nuit avec une lanterne taillée dans un navet. Là-bas, avant les citrouilles, on creusait vraiment des navets !',
      },
      challenge: {
        type: 'rhythm', skill: 'reading', instrument: 'balPizz', icon: ICON.botte, bar: 8, group: 2,
        start: 'Marche comme Navet… et surtout, respecte les silences !',
        hint: 'Presque ! Quand le rond est vide, on ne bouge plus du tout… même si ça démange.',
        pulse: [0.31, 0.28, 0.24],
        patterns: [
          [{ name: 'Un pas… rien… un pas…', hits: 'X---X---' }, { name: 'Un pas, puis deux', hits: 'X---X-X-' }, { name: 'Trois pas… chut !', hits: 'X-X-X---' }],
          [{ name: 'Trois pas… chut !', hits: 'X-X-X---' }, { name: 'Il attend… il attend…', hits: 'X-----X-' }, { name: 'Petit pas pressé', hits: 'XxX---X-' }],
          [{ name: 'Petit pas pressé', hits: 'XxX---X-' }, { name: 'À cloche-pied', hits: 'X--X--X-' }, { name: 'Il attend… vite !', hits: 'X-----xx' }],
        ],
      },
      win: 'Quels beaux silences ! J’en ai la chair de poule, et je suis un zombie. Oh ! Mon gant ! Il était… sur ma main.',
      souvenir: { id: 'contrebasse', listen: 3, name: 'La contrebasse de Navet', icon: ICON.contrebasse, text: 'Quatre grosses cordes, pour marcher à pas de géant.' },
    },
    {
      id: 'porte', name: 'La porte qui grince', learn: 'la dissonance qui se pose', pos: [80, 47], ambience: 'balPorte', color: COLORS.porte,
      scene: room('#6a72ac', '#4d5488', `<path d="M256 182V104Q256 14 340 14T424 104V182Z" fill="#9aa2d0" stroke="#545c94" stroke-width="4"/><path d="M272 182V108Q272 30 340 30T408 108V182Z" fill="#ffe9a3"/><path d="M272 182V108Q272 30 335 30V182Z" fill="#a8703f" stroke="#6d4322" stroke-width="3"/><path d="M408 182V108Q408 30 345 30V182Z" fill="#b57a46" stroke="#6d4322" stroke-width="3"/><path d="M294 52V182M315 34V182M365 34V182M386 52V182" stroke="#6d4322" stroke-width="2" opacity=".5"/><path d="M274 154H328M406 154H352M276 74H328M404 74H352" stroke="#5a5078" stroke-width="7" stroke-linecap="round"/><g fill="#fff6e4" stroke="#6d4322" stroke-width="3"><circle cx="314" cy="100" r="11"/><circle cx="366" cy="100" r="11"/></g><circle cx="317" cy="101" r="5" fill="#3b3355"/><circle cx="363" cy="101" r="5" fill="#3b3355"/><path d="M302 86L321 90M378 86L359 90" stroke="#6d4322" stroke-width="5" stroke-linecap="round"/><path d="M312 128L319 121L326 128L333 121L340 128L347 121L354 128L361 121L368 128" fill="none" stroke="#3b3355" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M340 184L300 240H380Z" fill="#ffe9a3" opacity=".25"/>${candle(214, 132, 0.95, true)}${candle(466, 132, 0.95, true)}<path d="M194 134H234M446 134H486" stroke="#4d5488" stroke-width="8" stroke-linecap="round"/>${web(0, 0, 1.3)}${web(680, 0, 1.3, -1)}<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M246 60q-10 6 -4 16M236 52q-16 10 -8 30M434 60q10 6 4 16M444 52q16 10 8 30"/></g>`),
      who: { creature: soupir, role: 'le fantôme qui chante' },
      story: [
        'Houuu… Pardon ! Je voulais faire peur, et c’est sorti tout doux. Je m’appelle Soupir, comme le signe de silence qu’on voit sur les partitions.',
        'Derrière cette porte, il y a la salle de bal. Mais elle grince tellement que je n’ose pas la pousser… Écoute : ses notes se frottent !',
        'Un accord qui grince a envie d’aller se poser quelque part. Trouve la bonne clé, et la porte s’ouvrira. Moi, je chante avec toi. De loin.',
      ],
      discover: {
        title: 'La dissonance… et le repos',
        text: 'Certaines notes frottent quand on les joue ensemble : c’est une dissonance. Elle n’est pas fausse, elle est tendue, comme un élastique. On attend qu’elle se pose sur un accord calme. Si monte sur Do, Fa descend sur Mi… et on respire !',
        demos: [
          { label: 'Fa et Si : ça grince', score: { pulse: 0.26, parts: [{ instrument: 'orgue', notes: GRINDS, vel: 0.6 }] } },
          { label: 'Ça grince… et ça se pose', score: { pulse: 0.28, parts: [{ instrument: 'orgue', notes: RESTS, vel: 0.55 }, { instrument: 'spectre', notes: tune('B4:6 C5:8'), vel: 0.5 }] } },
          { label: 'La chanson de Soupir', score: SIGHS },
        ],
        pads: { instrument: 'spectre', midis: [59, 60, 64, 65], text: 'Joue Si… puis Do. Joue Fa… puis Mi. Tu sens la note qui se pose, comme un oiseau sur sa branche ?' },
        truth: 'L’écart entre Fa et Si s’appelle le triton. On l’a surnommé « le diable en musique », et on lit partout qu’il était interdit au Moyen Âge. C’est faux ! On l’évitait surtout parce qu’il est très difficile à chanter juste.',
        legend: 'Au Japon, on raconte que les fantômes, les « yūrei », flottent sans jamais toucher le sol. Sur les peintures, on les reconnaît vite : ils n’ont pas de pieds ! Au XVIIIe siècle, Maruyama Ōkyo en a peint de très célèbres.',
      },
      challenge: {
        type: 'balApaiser', skill: 'chords', rounds: 4,
        start: 'La porte grince… Cherchons la clé qui la calme !',
        ask: 'L’accord grince ! Essaie chaque clé, et écoute où elle l’emmène.',
        next: 'Un autre verrou ! Essaie les clés…',
        listen: 'Est-ce que l’accord se pose, ou est-ce qu’il grince encore ?',
        rested: 'et on respire !',
        turnLabel: '🗝️ Tourner cette clé', replayLabel: '🔁 L’accord qui grince',
        hints: {
          ailleurs: 'Avec cette clé, l’accord a bougé, mais il grince toujours autant. Écoute les autres !',
          cogne: 'Aïe, il y a encore deux notes qui se cognent ! Cherche l’accord où tout est calme.',
          presque: 'Presque ! Une note est restée en l’air. Cherche l’accord où plus rien ne bouge.',
        },
        help: 'Je t’aide : essaie la clé qui brille, et écoute l’accord se poser.',
      },
      win: 'Ouf… Elle s’ouvre sans un bruit ! Tu as vu ? Je n’ai même pas sursauté. Enfin, si. Mais tout doucement.',
      souvenir: { id: 'cle', listen: 2, name: 'La clé qui apaise', icon: ICON.cle, text: 'Elle pose les accords qui grincent. Tout doucement.' },
    },
    {
      id: 'bal', name: 'La salle de bal', learn: 'la valse à trois temps', pos: [72, 79], ambience: 'balSalle', color: COLORS.bal,
      scene: room('#9a78b4', '#7a5a96', `<path d="M0 180H680V240H0Z" fill="#8a63a8"/><path d="M0 180H68L40 210H0ZM136 180H204L190 210H116ZM272 180H340V210H266ZM408 180H476L490 210H416ZM544 180H612L640 210H566ZM40 210H116L92 240H0ZM190 210H266L258 240H168ZM340 210H416L426 240H340ZM490 210H566L590 240H508ZM640 210H680V240H672Z" fill="#b08cc9" opacity=".75"/>${[238, 442].map((x) => arch(x, 160, 58, 128, '#4a4f98', '#d9b8e6') + stars([[x - 10, 70, 1.6], [x + 12, 92, 1.4], [x - 6, 118, 1.6], [x + 8, 60, 1.3]])).join('')}<path d="M0 0H130Q120 90 0 130ZM680 0H550Q560 90 680 130Z" fill="#c9617a"/><path d="M0 0H86Q80 66 0 92ZM680 0H594Q600 66 680 92Z" fill="#de8096"/><path d="M130 14Q236 62 340 22T550 14" fill="none" stroke="#ffe08a" stroke-width="3"/>${[[160, 24, '#8ce99a'], [196, 34, '#ffd166'], [408, 26, '#74c0fc'], [470, 34, '#ffd166'], [514, 28, '#8ce99a']].map(([x, y, c]) => `<path d="M${x - 9} ${y}H${x + 9}L${x} ${y + 18}Z" fill="${c}"/>`).join('')}${chandelier(340, 30, 1.25)}${boneDancer(316, 206, 1.05)}${ghostDancer(362, 204, 1.15, '#ffe3ee')}${ghostDancer(268, 188, 0.8)}${boneDancer(414, 190, 0.78, -1)}${boneDancer(152, 188, 0.75)}${ghostDancer(540, 188, 0.8)}`),
      who: { creature: froufrou, role: 'la maîtresse du bal' },
      story: [
        'Bienvenue au Grand Bal ! Je suis Froufrou, la maîtresse de maison. D’habitude, je danse au plafond : en bas, on me marche sur les ailes.',
        'Tout est prêt ! Les deux couleurs, les os, l’orgue, les silences, les accords qui grincent et qui se posent… Il ne manque que la valse.',
        'L’horloge attend ta musique pour sonner minuit. Fais-nous frissonner dans les couplets, et ramène-nous toujours au refrain !',
      ],
      discover: {
        title: 'La valse à trois temps',
        text: 'Une valse compte jusqu’à trois : UN, deux, trois, UN, deux, trois. Le premier temps est lourd, les deux autres sont légers : poum, tchic, tchic ! Et comme un danseur qui tourne, le refrain revient toujours : refrain, couplet, refrain, couplet, refrain.',
        demos: [
          { label: 'UN, deux, trois', score: oneTwoThree },
          { label: 'Un refrain', score: solo(WALTZ.lustre) },
          { label: 'Un couplet', score: solo(WALTZ.frisson) },
          { label: 'La valse du Grand Bal', score: FULL_BALL },
        ],
        truth: 'Le mot « valse » vient de l’allemand « walzen », qui veut dire tourner. Au bal, les danseurs tournent sur eux-mêmes et, en même temps, tout autour de la salle !',
        legendTitle: '🎨 Peint sur un mur',
        legend: 'Il y a 600 ans, à Paris, on a peint une immense « danse macabre » : des squelettes y invitent tout le monde à danser, riches ou pauvres, petits ou grands. Dans la ronde, on est tous pareils !',
      },
      challenge: COMPOSE,
      win: 'Dong, dong, dong… Minuit ! Que le bal commence ! Et la première danse est pour toi.',
      souvenir: { id: 'chapeau', listen: 3, name: 'Le haut-de-forme de bal', icon: ICON.chapeau, text: 'Un chapeau pour saluer, tourner, et frissonner avec élégance.' },
    },
  ],
};
